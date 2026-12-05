const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Invoice = require('../models/Invoice');
const { authenticate } = require('../middleware/auth');

// POST /api/portal/payments/create-order — Initialize a Razorpay Order
router.post('/create-order', authenticate, async (req, res, next) => {
  try {
    const { invoiceId } = req.body;
    if (!invoiceId) {
      return res.status(400).json({ success: false, message: 'Invoice ID is required' });
    }

    // Find the invoice and verify ownership
    const invoice = await Invoice.findOne({ _id: invoiceId, client: req.user._id });
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found or unauthorized' });
    }

    if (invoice.status === 'paid') {
      return res.status(400).json({ success: false, message: 'Invoice is already paid' });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({ success: false, message: 'Razorpay API credentials are missing from environment configurations' });
    }

    // Initialize Razorpay SDK instance
    const razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    // Create Razorpay Order (Amount is in Paise, 1 INR = 100 Paise)
    const options = {
      amount: Math.round(invoice.amount * 100),
      currency: 'INR',
      receipt: invoice.invoiceNumber,
      notes: {
        invoiceId: invoice._id.toString(),
        userId: req.user._id.toString()
      }
    };

    const order = await razorpayInstance.orders.create(options);

    invoice.razorpayOrderId = order.id;
    await invoice.save();

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/portal/payments/verify-signature — Validate Razorpay Signature and clear invoice
router.post('/verify-signature', authenticate, async (req, res, next) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, invoiceId } = req.body;
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature || !invoiceId) {
      return res.status(400).json({ success: false, message: 'Payment verification parameters and Invoice ID are required' });
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({ success: false, message: 'Razorpay API credentials are missing from environment configurations' });
    }

    // Find the invoice and verify ownership
    const invoice = await Invoice.findOne({ _id: invoiceId, client: req.user._id });
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found or unauthorized' });
    }

    if (invoice.status === 'paid') {
      return res.status(400).json({ success: false, message: 'Invoice is already paid' });
    }

    // Verify order id binds to this invoice
    if (invoice.razorpayOrderId && invoice.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'Razorpay order ID does not match this invoice' });
    }

    // Replay attack check: ensure this payment ID was not already used
    const existingPayment = await Invoice.findOne({ razorpayPaymentId: razorpay_payment_id });
    if (existingPayment) {
      return res.status(400).json({ success: false, message: 'This payment has already been credited to an invoice' });
    }

    // Verify Razorpay signature: SHA256 HMAC of (order_id + "|" + payment_id) using secret key
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const actualBuffer = Buffer.from(razorpay_signature, 'utf8');

    if (
      expectedBuffer.length !== actualBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, actualBuffer)
    ) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature verification failed' });
    }

    // Update invoice status in database
    invoice.status = 'paid';
    invoice.paidAt = new Date();
    invoice.razorpayOrderId = razorpay_order_id;
    invoice.razorpayPaymentId = razorpay_payment_id;
    await invoice.save();

    // Dispatch live websocket update to user and admin rooms
    if (req.io) {
      await invoice.populate('client', 'name email phone');
      req.io.to(`user:${req.user._id}`).emit('invoice_paid', invoice);
      req.io.to('admin').emit('invoice_paid', invoice);
    }

    res.json({
      success: true,
      message: 'Payment verified and invoice cleared successfully',
      data: invoice,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/portal/payments/webhook — Asynchronous Razorpay Webhook Handler
router.post('/webhook', async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    if (!webhookSecret) {
      console.warn('⚠️ Razorpay webhook secret is not configured');
      return res.status(200).json({ received: true });
    }

    if (!signature) {
      return res.status(400).json({ success: false, message: 'Missing Razorpay signature header' });
    }

    const payload = req.rawBody || (typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(payload)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const actualBuffer = Buffer.from(signature, 'utf8');

    const isValid = expectedBuffer.length === actualBuffer.length && crypto.timingSafeEqual(expectedBuffer, actualBuffer);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const event = req.body?.event;
    const paymentEntity = req.body?.payload?.payment?.entity;
    const orderEntity = req.body?.payload?.order?.entity;

    if (event === 'payment.captured' || event === 'order.paid') {
      const orderId = paymentEntity?.order_id || orderEntity?.id;
      const paymentId = paymentEntity?.id;
      const invoiceId = paymentEntity?.notes?.invoiceId || orderEntity?.notes?.invoiceId;

      let invoice = null;
      if (invoiceId) {
        invoice = await Invoice.findById(invoiceId);
      } else if (orderId) {
        invoice = await Invoice.findOne({ razorpayOrderId: orderId });
      }

      if (invoice && invoice.status !== 'paid') {
        const expectedPaise = Math.round(invoice.amount * 100);
        const capturedAmount = paymentEntity?.amount ?? orderEntity?.amount_paid;
        const capturedCurrency = paymentEntity?.currency || orderEntity?.currency || 'INR';

        if (capturedCurrency !== 'INR' || (typeof capturedAmount === 'number' && capturedAmount < expectedPaise)) {
          console.warn(`⚠️ Webhook payment mismatch for invoice ${invoice.invoiceNumber}: got ${capturedAmount} ${capturedCurrency}, expected ${expectedPaise} INR.`);
          return res.status(200).json({ status: 'ignored', received: true });
        }

        if (paymentId) {
          const duplicate = await Invoice.findOne({ razorpayPaymentId: paymentId, _id: { $ne: invoice._id } });
          if (duplicate) {
            return res.status(200).json({ status: 'duplicate_payment_ignored', received: true });
          }
        }

        invoice.status = 'paid';
        invoice.paidAt = invoice.paidAt || new Date();
        if (orderId) invoice.razorpayOrderId = orderId;
        if (paymentId) invoice.razorpayPaymentId = paymentId;
        await invoice.save();

        if (req.io) {
          const clientId = invoice.client.toString();
          await invoice.populate('client', 'name email phone');
          req.io.to(`user:${clientId}`).emit('invoice_paid', invoice);
          req.io.to('admin').emit('invoice_paid', invoice);
        }
        console.log(`✅ Webhook updated invoice ${invoice.invoiceNumber} to paid.`);
      }
    }

    res.status(200).json({ status: 'ok', received: true });
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(500).json({ success: false, message: 'Webhook processing error' });
  }
});

module.exports = router;
