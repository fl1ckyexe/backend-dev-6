const express = require('express');
const { Appointment, Patient, Doctor, Service } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  const appointments = await Appointment.findAll({
    include: [
      { model: Patient, as: 'patient' },
      { model: Doctor, as: 'doctor' },
      { model: Service, as: 'service' }
    ],
    order: [['appointmentTime', 'ASC']]
  });
  res.json(appointments);
});

router.post('/', async (req, res) => {
  const appointment = await Appointment.create(req.body);
  res.status(201).json(appointment);
});

router.put('/:id/status', async (req, res) => {
  const appointment = await Appointment.findByPk(req.params.id);
  if (!appointment) return res.status(404).json({ message: 'Запис не знайдено' });

  await appointment.update({ status: req.body.status });
  res.json(appointment);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Appointment.destroy({ where: { id: req.params.id } });
  if (!deleted) return res.status(404).json({ message: 'Запис не знайдено' });

  res.json({ message: 'Запис видалено' });
});

module.exports = router;
