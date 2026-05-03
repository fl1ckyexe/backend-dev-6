const express = require('express');
const router = express.Router();
const { passport, googleCallback } = require('../config/passport');
const authController = require('../controllers/authController');
const loginLimiter = require('../middlewares/loginLimiter');
const {
  validateRequest,
  registerRules,
  loginRules,
  resetPasswordRules
} = require('../middlewares/validation');

router.post('/register', registerRules, validateRequest, authController.register);
router.post('/login', loginLimiter, loginRules, validateRequest, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/verify-email', authController.verifyEmail);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', resetPasswordRules, validateRequest, authController.resetPassword);

router.get('/google', (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(501).json({
      message: 'Google OAuth не налаштовано. Заповніть GOOGLE_CLIENT_ID та GOOGLE_CLIENT_SECRET у .env'
    });
  }

  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback', passport.authenticate('google', { session: false }), googleCallback);

module.exports = router;
