/**
 * Sends a standardized JSON success payload.
 */
export function sendSuccess(res, data, message = 'OK', statusCode = 200, meta = undefined) {
  const payload = {
    success: true,
    message,
    data,
  };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

export function sendCreated(res, data, message = 'Created') {
  return sendSuccess(res, data, message, 201);
}
