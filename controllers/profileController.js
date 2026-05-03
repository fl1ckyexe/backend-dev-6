const bcrypt = require('bcryptjs');
const { User } = require('../models');

async function getProfile(req, res) {
  res.json({ user: req.user });
}

async function updateProfile(req, res, next) {
  try {
    const { fullName, email } = req.body;
    const user = await User.findByPk(req.userId);

    if (email && email !== user.email) {
      const exists = await User.findOne({ where: { email } });
      if (exists) {
        return res.status(400).json({ message: 'Email вже використовується іншим користувачем' });
      }
      user.email = email;
      user.isEmailVerified = false;
    }

    if (fullName) {
      user.fullName = fullName;
    }

    await user.save();
    res.json({ message: 'Профіль оновлено', user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } });
  } catch (error) {
    next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findByPk(req.userId);
    const isMatch = await bcrypt.compare(oldPassword, user.passwordHash || '');

    if (!isMatch) {
      return res.status(400).json({ message: 'Старий пароль введено неправильно' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: 'Пароль успішно змінено' });
  } catch (error) {
    next(error);
  }
}

async function deleteProfile(req, res, next) {
  try {
    await User.destroy({ where: { id: req.userId } });
    res.json({ message: 'Обліковий запис видалено' });
  } catch (error) {
    next(error);
  }
}

module.exports = { getProfile, updateProfile, changePassword, deleteProfile };
