const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Patient = sequelize.define('Patient', {
  fullName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'full_name'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  email: {
    type: DataTypes.STRING(100),
    unique: true
  },
  birthDate: {
    type: DataTypes.DATEONLY,
    field: 'birth_date'
  }
}, {
  tableName: 'patients',
  underscored: true
});

module.exports = Patient;
