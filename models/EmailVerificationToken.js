const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmailVerificationToken = sequelize.define('EmailVerificationToken', {
  token: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'expires_at'
  },
  used: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  tableName: 'email_verification_tokens'
});

module.exports = EmailVerificationToken;
