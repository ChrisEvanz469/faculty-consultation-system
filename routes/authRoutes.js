const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const passport = require('../config/passport');

router.get('/login', authController.showLogin);
router.post('/login', authController.login);
router.get('/register', authController.showRegister);
router.post('/register', authController.register);
router.get('/logout', authController.logout);

// Google OAuth Routes
router.get('/auth/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
  prompt: 'select_account'
}));

router.get('/auth/google/callback', (req, res, next) => {
  passport.authenticate('google', { session: false }, (err, user, info) => {
    if (err) {
      console.error('Google Auth Error:', err);
      return res.redirect('/login?error=' + encodeURIComponent('Google authentication failed.'));
    }
    if (!user) {
      const msg = (info && info.message) || 'Access denied. Please use your @my.cspc.edu.ph email.';
      return res.redirect('/login?error=' + encodeURIComponent(msg));
    }

    req.session.user = {
      id: user.id,
      id_number: user.id_number,
      username: user.username,
      full_name: user.full_name,
      role: user.role,
      department: user.department
    };

    res.redirect(user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
  })(req, res, next);
});

module.exports = router;