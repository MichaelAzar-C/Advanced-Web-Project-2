const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const Student = require('../models/student.model');
const { formatError } = require('../utils/errors');

const cookieOptions = {
  httpOnly: true, // not readable from browser JavaScript
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production', // https only on Render
  maxAge: 60 * 60 * 1000, // 1 hour, same as the token
};

const sendToken = (res, user) => {
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.cookie('token', token, cookieOptions);
};

exports.showRegister = (req, res) => {
  res.render('auth/register', { title: 'Register', form: {} });
};

exports.register = async (req, res) => {
  const { firstName, lastName, password } = req.body;
  const email = (req.body.email || '').trim().toLowerCase();
  const year = req.body.year || undefined;
  const form = { firstName, lastName, email, year };

  const fail = (error) => res.status(400).render('auth/register', { title: 'Register', form, error });

  if (!password || password.length < 6) {
    return fail('Password must be at least 6 characters');
  }
  if (await User.findOne({ email })) {
    return fail('An account with this email already exists');
  }

  // if the admin already created a profile with this email, link to it,
  // otherwise create a new student profile
  let student = await Student.findOne({ email });
  if (student && (await User.exists({ student: student._id }))) {
    return fail('This student profile already has an account');
  }
  let createdStudent = false;
  try {
    if (!student) {
      student = await Student.create({ firstName, lastName, email, year });
      createdStudent = true;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password: hashedPassword,
      role: 'student',
      student: student._id,
    });

    sendToken(res, user);
    res.redirect('/dashboard');
  } catch (err) {
    if (createdStudent) await Student.findByIdAndDelete(student._id);
    fail(formatError(err));
  }
};

exports.showLogin = (req, res) => {
  res.render('auth/login', { title: 'Login', email: '' });
};

exports.login = async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const { password } = req.body;

  const user = await User.findOne({ email });
  const isMatch = user && (await bcrypt.compare(password || '', user.password));
  if (!isMatch) {
    return res.status(400).render('auth/login', {
      title: 'Login',
      email,
      error: 'Invalid email or password',
    });
  }

  sendToken(res, user);
  res.redirect('/dashboard');
};

exports.logout = (req, res) => {
  res.clearCookie('token', cookieOptions);
  res.redirect('/login');
};
