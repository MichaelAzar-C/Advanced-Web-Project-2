const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], unique: true, trim: true },
    code: {
      type: String,
      required: [true, 'Code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [10, 'Code must be at most 10 characters'],
    },
    building: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema);
