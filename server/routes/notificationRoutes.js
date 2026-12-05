const express = require('express');
const router = express.Router();
const PushSubscription = require('../models/PushSubscription');
const Session = require('../models/Session');
const User = require('../models/User');
const notificationService = require('../services/notificationService');
const { authenticate, authorize } = require('../middleware/auth');

const resolveSubscriberIdentity = async (req) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { userId: null, userEmail: null, role: 'guest' };
    }
    const token = authHeader.split(' ')[1];
    const session = await Session.findOne({ token, expiresAt: { $gt: new Date() } });
    if (!session) return { userId: null, userEmail: null, role: 'guest' };
    const user = await User.findById(session.userId).select('email role');
    if (!user) return { userId: null, userEmail: null, role: 'guest' };
    return {
      userId: user._id,
      userEmail: user.email,
      role: user.role === 'admin' ? 'admin' : 'client',
    };
  } catch {
    return { userId: null, userEmail: null, role: 'guest' };
  }
};

/**
 * @route   GET /api/notifications/vapid-key
 * @desc    Get VAPID public key for browser push registration
 * @access  Public
 */
router.get('/vapid-key', (req, res) => {
  const publicKey = notificationService.getVapidPublicKey();
  res.status(200).json({
    success: true,
    publicKey
  });
});

/**
 * @route   POST /api/notifications/subscribe
 * @desc    Save client push notification subscription
 * @access  Public
 */
router.post('/subscribe', async (req, res, next) => {
  try {
    const { endpoint, keys } = req.body;

    if (!endpoint || !keys || !keys.auth || !keys.p256dh) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription payload. Endpoint and keys (auth, p256dh) are required.'
      });
    }

    const identity = await resolveSubscriberIdentity(req);

    // Update existing subscription or insert new one with scoped owner metadata
    const subscription = await PushSubscription.findOneAndUpdate(
      { endpoint },
      {
        keys: { auth: keys.auth, p256dh: keys.p256dh },
        userId: identity.userId,
        userEmail: identity.userEmail,
        role: identity.role,
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json({
      success: true,
      message: 'Subscription successfully registered',
      data: subscription
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/notifications/send-test
 * @desc    Trigger a mock push notification to all subscribers
 * @access  Admin only
 */
router.post('/send-test', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { title, body } = req.body;

    await notificationService.sendPushNotification(
      title || 'Test Notification',
      body || 'This is a test notification from Shree Chamunda Associates!',
      { filter: { role: 'admin' } }
    );

    // Send a real-time event only to authenticated admin sockets
    notificationService.sendRealTimeMessage(req.io, 'inquiry_received', {
      message: 'This is a test real-time toast alert!'
    }, 'admin');

    res.status(200).json({
      success: true,
      message: 'Test notifications triggered successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
