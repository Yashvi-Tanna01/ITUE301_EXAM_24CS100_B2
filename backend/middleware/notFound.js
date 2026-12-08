// Handle unknown routes with 404 JSON response
function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Route not found' });
}

module.exports = notFound;
