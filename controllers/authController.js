const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const { Op } = require('sequelize');
const { User, RefreshToken, PasswordResetToken, EmailVerificationToken } = require('../models');

function signAccessToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'mediqueue_access_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
}

async function createRefreshToken(user) {
  const days = Number(process.env.REFRESH_TOKEN_DAYS || 7);
  const token = randomUUID();
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  await RefreshToken.create({ token, expiresAt, user_id: user.id });
  return token;
}

async function register(req, res, next) {
  try {
    const { fullName, email, password, role } = req.body;
    const exists = await User.findOne({ where: { email } });

    if (exists) {
      return res.status(400).json({ message: 'Користувач з таким email вже існує' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ fullName, email, passwordHash, role: role || 'user' });

    const verificationToken = randomUUID();
    await EmailVerificationToken.create({
      token: verificationToken,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      user_id: user.id
    });

    res.status(201).json({
      message: 'Користувача зареєстровано. Токен підтвердження email сформовано.',
      verificationToken,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(400).json({ message: 'Користувача не знайдено' });
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      return res.status(429).json({ message: 'Обліковий запис тимчасово заблоковано через невдалі спроби входу' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash || '');

    if (!isMatch) {
      const attempts = user.loginAttempts + 1;
      user.loginAttempts = attempts;

      if (attempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }

      await user.save();
      return res.status(400).json({ message: 'Невірний пароль' });
    }

    user.loginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    const accessToken = signAccessToken(user);
    const refreshToken = await createRefreshToken(user);

    res.json({
      message: 'Авторизацію виконано успішно',
      accessToken,
      refreshToken,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token є обов’язковим' });
    }

    const storedToken = await RefreshToken.findOne({
      where: {
        token: refreshToken,
        revoked: false,
        expiresAt: { [Op.gt]: new Date() }
      },
      include: User
    });

    if (!storedToken) {
      return res.status(401).json({ message: 'Refresh token недійсний або прострочений' });
    }

    storedToken.revoked = true;
    await storedToken.save();

    const newRefreshToken = await createRefreshToken(storedToken.User);
    const accessToken = signAccessToken(storedToken.User);

    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (error) {
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token є обов’язковим для logout' });
    }

    await RefreshToken.update({ revoked: true }, { where: { token: refreshToken } });
    res.json({ message: 'Вихід із системи виконано успішно' });
  } catch (error) {
    next(error);
  }
}

async function verifyEmail(req, res, next) {
  try {
    const { token } = req.body;
    const verification = await EmailVerificationToken.findOne({
      where: { token, used: false, expiresAt: { [Op.gt]: new Date() } },
      include: User
    });

    if (!verification) {
      return res.status(400).json({ message: 'Токен підтвердження недійсний або прострочений' });
    }

    verification.User.isEmailVerified = true;
    verification.used = true;
    await verification.User.save();
    await verification.save();

    res.json({ message: 'Email успішно підтверджено' });
  } catch (error) {
    next(error);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.json({ message: 'Якщо email існує, інструкцію з відновлення буде сформовано' });
    }

    const token = randomUUID();
    await PasswordResetToken.create({
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      user_id: user.id
    });

    res.json({
      message: 'Токен відновлення пароля сформовано. У реальному застосунку він надсилається на email.',
      resetToken: token
    });
  } catch (error) {
    next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    const resetToken = await PasswordResetToken.findOne({
      where: { token, used: false, expiresAt: { [Op.gt]: new Date() } },
      include: User
    });

    if (!resetToken) {
      return res.status(400).json({ message: 'Токен відновлення недійсний або прострочений' });
    }

    resetToken.User.passwordHash = await bcrypt.hash(newPassword, 10);
    resetToken.used = true;
    await resetToken.User.save();
    await resetToken.save();

    res.json({ message: 'Пароль успішно змінено через процедуру відновлення' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
  signAccessToken,
  createRefreshToken
};
