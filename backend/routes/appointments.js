const express = require('express');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

const STATUS_TRANSITIONS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed'
};

// Book a new appointment for the logged-in patient
router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor is not available' });
    }

    const appointmentDate = new Date(date + 'T00:00:00.000Z');

    // Check for an existing non-cancelled appointment in the same slot
    const existing = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: 'cancelled' }
    });
    if (existing) {
      return res.status(409).json({ success: false, message: 'This time slot is already booked' });
    }

    // Compute fee on the server (20% discount for video visits)
    let fee = doctor.consultationFee;
    if (visitType === 'video') {
      fee = Math.round(fee * 0.8);
    }

    const randomDigits = Math.floor(100 + Math.random() * 900);
    const appointmentNo = 'MS' + Date.now() + randomDigits;

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee
    });

    appointmentEvents.emit('appointment-booked', {
      appointmentNo,
      doctorName: doctor.name,
      date: appointmentDate,
      timeSlot
    });

    res.status(201).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
});

// Get all appointments for the logged-in patient
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');

    res.json({ success: true, data: appointments });
  } catch (err) {
    next(err);
  }
});

// Cancel a booked appointment owned by the logged-in patient
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this appointment' });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name');

    res.json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
});

// Advance appointment status one step forward (doctor only)
router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const expectedNext = STATUS_TRANSITIONS[appointment.status];
    if (!expectedNext || status !== expectedNext) {
      return res.status(400).json({ success: false, message: 'Invalid status transition' });
    }

    appointment.status = status;
    await appointment.save();
    await appointment.populate('doctorId', 'name');

    res.json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
