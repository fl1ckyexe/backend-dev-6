const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Doctor = sequelize.define('Doctor', {
  fullName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'full_name'
  },
  specialization: {
    type: DataTypes.STRING(80),
    allowNull: false
  },
  roomNumber: {
    type: DataTypes.STRING(10),
    allowNull: false,
    field: 'room_number'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'doctors',
  underscored: true,
  timestamps: false
});

module.exports = Doctor;
