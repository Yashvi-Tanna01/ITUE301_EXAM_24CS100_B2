const mongoose = require('mongoose');

// Define Appointment schema with slot, visitType, fee, and status
const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required'],
      unique: true
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient ID is required']
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor ID is required']
    },
    date: {
      type: Date,
      required: [true, 'Date is required']
    },
    timeSlot: {
      type: String,
      enum: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'],
      required: [true, 'Time slot is required']
    },
    visitType: {
      type: String,
      enum: ['in-person', 'video'],
      default: 'in-person'
    },
    fee: {
      type: Number,
      min: [0, 'Fee cannot be negative']
    },
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
      default: 'booked'
    }
  },
  { timestamps: true }
);

// Add indexes for slot lookup and patient appointment history
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema, 'Appointment');
