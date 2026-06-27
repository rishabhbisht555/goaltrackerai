const sendSuccess = (res, statusCode = 200, data = {}, meta = {}) => {
  return res.status(statusCode).json({ success: true, data, ...meta });
};

const sendError = (res, statusCode = 500, message = 'Something went wrong', errors = null) => {
  return res.status(statusCode).json({ success: false, message, errors });
};

module.exports = { sendSuccess, sendError };
