module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};
  const weight = typeof weightKg === 'number' ? weightKg : Number.NaN;
  const valid = typeof destinationCity === 'string'
    && destinationCity.trim().length > 0
    && Number.isFinite(weight)
    && weight >= 0.1
    && weight <= 30
    && (serviceType === undefined || ['standard', 'express'].includes(serviceType));

  if (!valid) {
    return res.status(400).json({
      success: false,
      message: 'Provide a destinationCity, weightKg between 0.1 and 30, and a valid serviceType',
    });
  }
  return next();
};
