const express = require('express');
const { Patient } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  const patients = await Patient.findAll({ order: [['id', 'ASC']] });
  res.json(patients);
});

router.post('/', async (req, res) => {
  const patient = await Patient.create(req.body);
  res.status(201).json(patient);
});

router.put('/:id', async (req, res) => {
  const patient = await Patient.findByPk(req.params.id);
  if (!patient) return res.status(404).json({ message: 'Пацієнта не знайдено' });

  await patient.update(req.body);
  res.json(patient);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Patient.destroy({ where: { id: req.params.id } });
  if (!deleted) return res.status(404).json({ message: 'Пацієнта не знайдено' });

  res.json({ message: 'Пацієнта видалено' });
});

module.exports = router;
