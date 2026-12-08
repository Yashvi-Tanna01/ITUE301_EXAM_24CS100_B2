const appointmentEvents = require('../events/appointmentEvents');

// Helper function to wait for a given number of milliseconds
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Listen for appointment-booked events and log a simulated reminder
appointmentEvents.on('appointment-booked', async (data) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()}`, data.appointmentNo, data.timeSlot);
    await delay(2000);
    console.log(`[REMINDER] done ${new Date().toISOString()}`, data.appointmentNo, data.timeSlot);
  } catch (err) {
    console.error('[REMINDER] error:', err.message);
  }
});
