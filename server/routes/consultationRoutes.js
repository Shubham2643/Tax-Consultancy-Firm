const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Consultation = require('../models/Consultation');
const { authenticate } = require('../middleware/auth');
const Session = require('../models/Session');
const User = require('../models/User');
const notificationService = require('../services/notificationService');

const consultationValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email').trim().isEmail().withMessage('Please provide a valid email address'),
  body('phone').optional({ checkFalsy: true }).trim().matches(/^[+]?[\d\s-]{10,15}$/).withMessage('Please provide a valid phone number'),
  body('date').notEmpty().isISO8601().withMessage('Please select a valid consultation date'),
  body('timeSlot').trim().isLength({ min: 2, max: 60 }).withMessage('Time slot is required'),
  body('serviceType').trim().isLength({ min: 2, max: 150 }).withMessage('Service type is required'),
  body('notes').optional({ checkFalsy: true }).trim().isLength({ max: 1500 }).withMessage('Notes are too long'),
];

// Helper to optionally get user from header session token
const getOptionalUser = async (req) => {
  try {
    const authHeader = req.headers.authorization;
    let token = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
    if (token) {
      const session = await Session.findOne({ token, expiresAt: { $gt: new Date() } });
      return session ? session.userId : null;
    }
  } catch (e) {
    // Ignore session lookup errors
  }
  return null;
};

// POST /api/consultations/book
router.post('/book', consultationValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
    }

    const { name, email, phone, date, timeSlot, serviceType, notes } = req.body;

    const clientId = await getOptionalUser(req);

    const booking = await Consultation.create({
      client: clientId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : '',
      date,
      timeSlot: timeSlot.trim(),
      serviceType: serviceType.trim(),
      notes: notes ? notes.trim() : '',
      status: 'pending',
    });

    // Dispatch admin alert + client consultation confirmation emails
    let emailStatus = { adminSent: false, clientSent: false, simulated: false, mode: 'failed' };
    try {
      emailStatus = await notificationService.sendConsultationEmails(booking);
    } catch (emailErr) {
      console.error('Email dispatch error in consultation booking:', emailErr.message);
    }

    // Browser push alert to admins
    notificationService.sendPushNotification(
      'New Consultation Slot Requested!',
      `${booking.name} requested "${booking.serviceType}" (${booking.timeSlot})`,
      { filter: { role: 'admin' }, data: { url: '/admin' } }
    );

    // Emit to admin room and matching client user room
    if (req.io) {
      req.io.to('admin').emit('consultation_booked', booking);
      let targetUserId = clientId ? clientId.toString() : null;
      if (!targetUserId && booking.email) {
        const matchedUser = await User.findOne({ email: booking.email }).select('_id');
        if (matchedUser) targetUserId = matchedUser._id.toString();
      }
      if (targetUserId) {
        req.io.to(`user:${targetUserId}`).emit('consultation_booked', booking);
      }
    }

    res.status(201).json({
      success: true,
      message: emailStatus.clientSent
        ? 'You have successfully sent your consultation request to Shree Chamunda Associates. Confirmation email sent to your inbox.'
        : 'Consultation request submitted to Shree Chamunda Associates!',
      data: booking,
      emailStatus: {
        adminSent: Boolean(emailStatus.adminSent),
        clientSent: Boolean(emailStatus.clientSent),
        simulated: Boolean(emailStatus.simulated),
        mode: emailStatus.mode || 'unknown',
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/consultations/client
router.get('/client', authenticate, async (req, res, next) => {
  try {
    const bookings = await Consultation.find({
      $or: [
        { client: req.user._id },
        { email: req.user.email },
      ],
    }).sort({ date: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
});

// GET /api/consultations/admin
router.get('/admin', authenticate, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const bookings = await Consultation.find({}).sort({ date: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
});

// PUT /api/consultations/admin/:id
router.put('/admin/:id', authenticate, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const { status, date, timeSlot } = req.body;
    if (status && !['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid consultation status' });
    }
    const updateObj = {};
    if (status) updateObj.status = status;
    if (date) updateObj.date = date;
    if (timeSlot) updateObj.timeSlot = timeSlot;

    const booking = await Consultation.findByIdAndUpdate(
      req.params.id,
      updateObj,
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Emit to admin room and matching client user room
    if (req.io) {
      req.io.to('admin').emit('consultation_updated', booking);
      req.io.to('admin').emit('consultation_status_changed', booking);
      let targetUserId = booking.client ? booking.client.toString() : null;
      if (!targetUserId && booking.email) {
        const matchedUser = await User.findOne({ email: booking.email }).select('_id');
        if (matchedUser) targetUserId = matchedUser._id.toString();
      }
      if (targetUserId) {
        req.io.to(`user:${targetUserId}`).emit('consultation_updated', booking);
        req.io.to(`user:${targetUserId}`).emit('consultation_status_changed', booking);
      }
    }

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
