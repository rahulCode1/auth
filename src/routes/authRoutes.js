const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
router.post('/google', authController.googleLogin);
router.get('/me', authMiddleware, authController.getMe);
module.exports = router;
