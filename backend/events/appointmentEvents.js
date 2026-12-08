const EventEmitter = require('events');

// Create a single shared EventEmitter instance for appointment events
class AppointmentEvents extends EventEmitter {}

module.exports = new AppointmentEvents();
