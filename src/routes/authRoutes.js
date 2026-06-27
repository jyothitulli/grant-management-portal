const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);

// OAuth2 flow (provider name kept generic via env, default "google")
router.get('/google', authController.redirectToProvider);
router.get('/google/callback', authController.oauthCallback);

module.exports = router;
