const buildEnvelope = (success, data, error = null) => ({
  success,
  data,
  error
});

export const errorHandler = (err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] Error:`, err.message);

  if (err.name === 'ValidationError') {
    return res.status(400).json(buildEnvelope(false, null, {
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.details || err.message
    }));
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json(buildEnvelope(false, null, {
      message: err.message,
      code: err.code || 'ERROR',
      details: err.details
    }));
  }

  if (err.name === 'SyntaxError' && err.status === 400 && 'body' in err) {
    return res.status(400).json(buildEnvelope(false, null, {
      message: 'Invalid JSON payload',
      code: 'INVALID_JSON'
    }));
  }

  return res.status(500).json(buildEnvelope(false, null, {
    message: 'Internal server error',
    code: 'INTERNAL_ERROR'
  }));
};

export const notFoundHandler = (req, res) => {
  res.status(404).json(buildEnvelope(false, null, {
    message: `Route ${req.method} ${req.path} not found`,
    code: 'NOT_FOUND'
  }));
};