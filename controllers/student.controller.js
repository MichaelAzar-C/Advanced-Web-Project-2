const mongoose = require('mongoose');
const Student = require('../models/student.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const { formatError } = require('../utils/errors');

const notFound = (res) =>
  res.status(404).render('error', { title: 'Not Found', message: 'Student not found.' });

exports.getStudents = async (req, res) => {
  const students = await Student.find().sort('lastName');
  res.render('students/index', { title: 'Students', students });
};

exports.getStudent = async (req, res) => {
  // ownership check: a student can only open their own profile
  if (req.user.role !== 'admin' && String(req.user.student) !== req.params.id) {
    return res.status(403).render('error', {
      title: 'Forbidden',
      message: 'You can only view your own profile.',
    });
  }

  const student = await Student.findById(req.params.id).populate('courses', 'title code credits');
  if (!student) return notFound(res);

  // one-to-one: the login account linked to this student (if any)
  const account = await User.findOne({ student: student._id }).select('email role');
  res.render('students/show', {
    title: `${student.firstName} ${student.lastName}`,
    student,
    account,
  });
};

exports.newStudentForm = (req, res) => {
  res.render('students/new', { title: 'New Student', student: {} });
};

exports.createStudent = async (req, res) => {
  const { firstName, lastName, email } = req.body;
  const year = req.body.year || undefined;
  try {
    const student = await Student.create({ firstName, lastName, email, year });
    res.redirect(`/students/${student._id}`);
  } catch (err) {
    res.status(400).render('students/new', {
      title: 'New Student',
      student: req.body,
      error: formatError(err),
    });
  }
};

exports.editStudentForm = async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return notFound(res);
  res.render('students/edit', { title: 'Edit Student', student });
};

exports.updateStudent = async (req, res) => {
  const { firstName, lastName, email } = req.body;
  const year = req.body.year || null;
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { firstName, lastName, email, year },
      { new: true, runValidators: true }
    );
    if (!student) return notFound(res);
    res.redirect(`/students/${student._id}`);
  } catch (err) {
    if (err.name === 'CastError' && err.path === '_id') return notFound(res);
    res.status(400).render('students/edit', {
      title: 'Edit Student',
      student: { ...req.body, _id: req.params.id },
      error: formatError(err),
    });
  }
};

exports.deleteStudentForm = async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return notFound(res);
  const account = await User.findOne({ student: student._id }).select('email');
  res.render('students/delete', { title: 'Delete Student', student, account });
};

exports.deleteStudent = async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) return notFound(res);

  // many-to-many: remove the student from every course
  await Course.updateMany({ students: student._id }, { $pull: { students: student._id } });
  // one-to-one: the login account can't exist without its profile
  await User.deleteOne({ student: student._id });
  res.redirect('/students');
};

// ----- many-to-many: manage a student's courses -----

exports.manageCourses = async (req, res) => {
  const student = await Student.findById(req.params.id).populate('courses', 'title code credits');
  if (!student) return notFound(res);

  const availableCourses = await Course.find({ _id: { $nin: student.courses } }).sort('code');
  res.render('students/courses', {
    title: 'Manage Courses',
    student,
    availableCourses,
  });
};

exports.enroll = async (req, res) => {
  const { id } = req.params;
  const { courseId } = req.body;

  const student = await Student.findById(id);
  if (!student) return notFound(res);
  if (!mongoose.isValidObjectId(courseId) || !(await Course.exists({ _id: courseId }))) {
    return res.redirect(`/students/${id}/courses`);
  }

  // update both sides; $addToSet never adds a duplicate
  await Student.updateOne({ _id: id }, { $addToSet: { courses: courseId } });
  await Course.updateOne({ _id: courseId }, { $addToSet: { students: id } });
  res.redirect(`/students/${id}/courses`);
};

exports.unenroll = async (req, res) => {
  const { id, courseId } = req.params;

  await Student.updateOne({ _id: id }, { $pull: { courses: courseId } });
  await Course.updateOne({ _id: courseId }, { $pull: { students: id } });
  res.redirect(`/students/${id}/courses`);
};
