const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const adminController = require('../controllers/adminController');

router.get('/users', authMiddleware, roleMiddleware('admin'), adminController.getAllUsers);

module.exports = router;
