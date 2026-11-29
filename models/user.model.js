const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is not valid'],
    },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'student'], default: 'student' },

    // one-to-one: a student account is linked to exactly one student profile
    // (unique + sparse so admins, who have no profile, are allowed)
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      unique: true,
      sparse: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
