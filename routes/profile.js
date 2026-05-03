const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const profileController = require('../controllers/profileController');
const {
  validateRequest,
  updateProfileRules,
  changePasswordRules
} = require('../middlewares/validation');

router.get('/', authMiddleware, profileController.getProfile);
router.put('/', authMiddleware, updateProfileRules, validateRequest, profileController.updateProfile);
router.put('/password', authMiddleware, changePasswordRules, validateRequest, profileController.changePassword);
router.delete('/', authMiddleware, profileController.deleteProfile);

module.exports = router;
