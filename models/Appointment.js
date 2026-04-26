const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  appointmentTime: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'appointment_time'
  },
  status: {
    type: DataTypes.ENUM('new', 'confirmed', 'cancelled', 'completed'),
    defaultValue: 'new'
  },
  note: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'appointments',
  underscored: true
});

module.exports = Appointment;
