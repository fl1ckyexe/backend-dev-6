const sequelize = require('../config/database');
const Patient = require('./Patient');
const Doctor = require('./Doctor');
const Service = require('./Service');
const Appointment = require('./Appointment');

Patient.hasMany(Appointment, { foreignKey: 'patient_id', as: 'appointments' });
Appointment.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient' });

Doctor.hasMany(Appointment, { foreignKey: 'doctor_id', as: 'appointments' });
Appointment.belongsTo(Doctor, { foreignKey: 'doctor_id', as: 'doctor' });

Service.hasMany(Appointment, { foreignKey: 'service_id', as: 'appointments' });
Appointment.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

module.exports = {
  sequelize,
  Patient,
  Doctor,
  Service,
  Appointment
};
