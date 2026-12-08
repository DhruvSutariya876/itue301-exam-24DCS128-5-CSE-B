module.exports = function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`[${req.method}] [${req.path}] [${res.statusCode}] [${elapsedMs.toFixed(2)} ms]`);
  });
  next();
};
