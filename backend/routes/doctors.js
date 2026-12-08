const express = require('express');
const mongoose = require('mongoose');
const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const DOCTORS_CACHE_KEY = 'doctors:all';

// Get all doctors with 60-second in-memory caching
router.get('/', async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, data: cachedDoctors });
    }

    const doctors = await Doctor.find();
    cache.set(DOCTORS_CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, data: doctors });
  } catch (err) {
    next(err);
  }
});

// Toggle doctor availability and clear the doctors cache
router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor ID' });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del(DOCTORS_CACHE_KEY);

    res.json({ success: true, data: doctor });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
