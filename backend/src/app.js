const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const apiRouter = require('./routes');

const app = express();

app.use(requestLogger);
app.use(cors({
  origin: [
    process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ],
}));
app.use(express.json());
app.use('/api/v1', apiRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return res.status(409).json({ success: false, message: `${field} already exists` });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier' });
  }

  console.error('Unhandled API error:', error.message);
  return res.status(error.status || 500).json({
    success: false,
    message: error.status ? error.message : 'Internal server error',
  });
});

module.exports = app;
