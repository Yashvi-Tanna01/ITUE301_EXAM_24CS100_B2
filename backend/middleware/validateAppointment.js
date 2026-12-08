const mongoose = require('mongoose');

const ALLOWED_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

// Validate appointment POST body before any database call
function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'Valid doctorId is required' });
  }

  if (!date) {
    return res.status(400).json({ success: false, message: 'Date is required' });
  }

  const parsedDate = new Date(date + 'T00:00:00.000Z');
  if (isNaN(parsedDate.getTime())) {
    return res.status(400).json({ success: false, message: 'Invalid date format' });
  }

  // Compare against today's UTC midnight
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (parsedDate < todayUtc) {
    return res.status(400).json({ success: false, message: 'Date cannot be in the past' });
  }

  if (!timeSlot || !ALLOWED_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Invalid timeSlot' });
  }

  if (visitType && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Invalid visitType' });
  }

  next();
}

module.exports = validateAppointment;
