const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { standardRateLimiter } = require('../middleware/rateLimiter');
const { requireAuth } = require('../middleware/auth.middleware');

router.use(standardRateLimiter);

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.patch('/profile', requireAuth, authController.updateProfile);

module.exports = router;
