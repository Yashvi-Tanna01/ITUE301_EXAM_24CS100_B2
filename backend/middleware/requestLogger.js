// Log method, URL, status code, and response time when response finishes
function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${duration} ms]`);
  });
  next();
}

module.exports = requestLogger;
