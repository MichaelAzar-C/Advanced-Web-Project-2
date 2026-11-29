// Turns Mongoose errors into a short message to show on the form
exports.formatError = (err) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return `A record with this ${field} already exists`;
  }
  if (err.name === 'ValidationError') {
    return Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }
  return err.message;
};
