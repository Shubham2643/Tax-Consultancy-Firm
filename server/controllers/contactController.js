const { validationResult } = require('express-validator');
const ContactInquiry = require('../models/ContactInquiry');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const User = require('../models/User');
const notificationService = require('../services/notificationService');

// @desc    Submit a contact inquiry
// @route   POST /api/contact
// @access  Public
const createInquiry = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const { name, email, phone, message, service, serviceInterest, subject } = req.body;
    const resolvedService = (service || serviceInterest || subject || '').trim();

    const inquiry = await ContactInquiry.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : '',
      message: message.trim(),
      service: resolvedService || undefined,
    });

    // Trigger Notification Integrations
    // 1. Email alerts (Admin and Client confirmation)
    let emailStatus = { adminSent: false, clientSent: false, simulated: false, mode: 'failed' };
    try {
      emailStatus = await notificationService.sendEmails(inquiry);
    } catch (emailErr) {
      console.error('Email dispatch error in createInquiry:', emailErr.message);
      emailStatus.adminError = emailErr.message;
      emailStatus.clientError = emailErr.message;
    }

    // 2. SMS alert
    const smsMessage = `Hello ${inquiry.name}, thank you for contacting Shree Chamunda Associates regarding: ${inquiry.service || 'Tax Services'}. We will review your request and get back to you shortly.`;
    notificationService.sendSMS(inquiry.phone, smsMessage);

    // 3. Browser Push Notification (admins only — never broadcast PII to public visitors)
    notificationService.sendPushNotification(
      'New Inquiry Received!',
      `Client "${inquiry.name}" is interested in: ${inquiry.service || 'General Consulting'}`,
      { filter: { role: 'admin' }, data: { url: '/admin' } }
    );

    // 4. Real-time Socket.io message (admin room + matching client portal room)
    notificationService.sendRealTimeMessage(req.io, 'inquiry_received', {
      message: `Inquiry received from ${inquiry.name} for ${inquiry.service || 'General Consultation'}`,
      inquiry
    }, 'admin');

    const clientUser = await User.findOne({ email: inquiry.email }).select('_id');
    if (clientUser) {
      notificationService.sendRealTimeMessage(req.io, 'inquiry_received', {
        message: `Your inquiry for ${inquiry.service || 'Consultation'} is live in your Client Portal.`,
        inquiry
      }, `user:${clientUser._id}`);
    }

    res.status(201).json({
      success: true,
      message: emailStatus.clientSent
        ? 'You have successfully sent your inquiry to Shree Chamunda Associates. A confirmation email has been sent to your inbox.'
        : 'Your inquiry has been submitted to Shree Chamunda Associates!',
      data: inquiry,
      emailStatus: {
        adminSent: Boolean(emailStatus.adminSent),
        clientSent: Boolean(emailStatus.clientSent),
        simulated: Boolean(emailStatus.simulated),
        mode: emailStatus.mode || 'unknown',
      },
    });
  } catch (error) {
    next(error);
  }
};
// @desc    Get all contact inquiries
// @route   GET /api/contact
// @access  Admin
const getInquiries = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    const total = await ContactInquiry.countDocuments(query);
    const inquiries = await ContactInquiry.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: inquiries.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: inquiries,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single contact inquiry
// @route   GET /api/contact/:id
// @access  Admin
const getInquiry = async (req, res, next) => {
  try {
    const inquiry = await ContactInquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found',
      });
    }

    res.status(200).json({
      success: true,
      data: inquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update inquiry status
// @route   PUT /api/contact/:id
// @access  Admin
const updateInquiryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const inquiry = await ContactInquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found',
      });
    }

    const clientUser = await User.findOne({ email: inquiry.email }).select('_id');

    // Trigger update notifications (admin room + owning client only)
    notificationService.sendRealTimeMessage(req.io, 'inquiry_updated', {
      message: `Inquiry status updated to ${status}`,
      inquiry
    }, 'admin');

    if (clientUser) {
      notificationService.sendRealTimeMessage(req.io, 'inquiry_status_changed', inquiry, `user:${clientUser._id}`);
    }

    const clientFilter = clientUser
      ? { $or: [{ userId: clientUser._id }, { userEmail: inquiry.email.toLowerCase() }] }
      : { userEmail: inquiry.email.toLowerCase() };

    notificationService.sendPushNotification(
      'Inquiry Status Updated',
      `Your inquiry for "${inquiry.service || 'Consultation'}" status is now: ${status}`,
      { filter: clientFilter, data: { url: '/portal' } }
    );

    res.status(200).json({
      success: true,
      data: inquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete inquiry
// @route   DELETE /api/contact/:id
// @access  Admin
const deleteInquiry = async (req, res, next) => {
  try {
    const inquiry = await ContactInquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found',
      });
    }

    if (req.io) {
      req.io.to('admin').emit('inquiry_deleted', { inquiryId: inquiry._id });
      const clientUser = await User.findOne({ email: inquiry.email }).select('_id');
      if (clientUser) {
        req.io.to(`user:${clientUser._id}`).emit('inquiry_deleted', { inquiryId: inquiry._id });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Inquiry deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Subscribe email to weekly statutory newsletter dispatch
// @route   POST /api/contact/newsletter
// @access  Public
const subscribeNewsletter = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const email = req.body.email.trim().toLowerCase();
    const subscriber = await NewsletterSubscriber.findOneAndUpdate(
      { email },
      { email, isActive: true },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(201).json({
      success: true,
      message: 'Subscribed to weekly statutory dispatch.',
      data: { email: subscriber.email },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createInquiry,
  getInquiries,
  getInquiry,
  updateInquiryStatus,
  deleteInquiry,
  subscribeNewsletter,
};
