const { body, validationResult } = require('express-validator');

function validateRequest(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Помилка валідації даних',
      errors: errors.array()
    });
  }

  next();
}

const registerRules = [
  body('fullName').trim().notEmpty().withMessage('ПІБ є обов’язковим'),
  body('email').isEmail().withMessage('Некоректний email'),
  body('password').isLength({ min: 8 }).withMessage('Пароль має містити мінімум 8 символів'),
  body('confirmPassword').custom((value, { req }) => value === req.body.password)
    .withMessage('Підтвердження пароля не збігається'),
  body('role').optional().isIn(['user', 'admin']).withMessage('Роль має бути user або admin')
];

const loginRules = [
  body('email').isEmail().withMessage('Некоректний email'),
  body('password').notEmpty().withMessage('Пароль є обов’язковим')
];

const updateProfileRules = [
  body('fullName').optional().trim().isLength({ min: 2 }).withMessage('ПІБ занадто короткий'),
  body('email').optional().isEmail().withMessage('Некоректний email')
];

const changePasswordRules = [
  body('oldPassword').notEmpty().withMessage('Старий пароль є обов’язковим'),
  body('newPassword').isLength({ min: 8 }).withMessage('Новий пароль має містити мінімум 8 символів'),
  body('confirmPassword').custom((value, { req }) => value === req.body.newPassword)
    .withMessage('Підтвердження нового пароля не збігається')
];

const resetPasswordRules = [
  body('token').notEmpty().withMessage('Токен відновлення є обов’язковим'),
  body('newPassword').isLength({ min: 8 }).withMessage('Новий пароль має містити мінімум 8 символів'),
  body('confirmPassword').custom((value, { req }) => value === req.body.newPassword)
    .withMessage('Підтвердження нового пароля не збігається')
];

module.exports = {
  validateRequest,
  registerRules,
  loginRules,
  updateProfileRules,
  changePasswordRules,
  resetPasswordRules
};
