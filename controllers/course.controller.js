const mongoose = require('mongoose');
const Course = require('../models/course.model');
const Department = require('../models/department.model');
const Student = require('../models/student.model');
const { formatError } = require('../utils/errors');

const notFound = (res) =>
  res.status(404).render('error', { title: 'Not Found', message: 'Course not found.' });

const departmentExists = async (id) =>
  mongoose.isValidObjectId(id) && (await Department.exists({ _id: id }));

exports.getCourses = async (req, res) => {
  const courses = await Course.find().populate('department', 'name code').sort('code');
  res.render('courses/index', { title: 'Courses', courses });
};

exports.getCourse = async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate('department', 'name code')
    .populate('students', 'firstName lastName email');
  if (!course) return notFound(res);
  res.render('courses/show', { title: course.title, course });
};

exports.newCourseForm = async (req, res) => {
  const departments = await Department.find().sort('name');
  res.render('courses/new', { title: 'New Course', course: {}, departments });
};

exports.createCourse = async (req, res) => {
  const { title, code, credits, department } = req.body;
  try {
    if (!(await departmentExists(department))) {
      throw new Error('Please choose a department');
    }
    const course = await Course.create({ title, code, credits, department });
    res.redirect(`/courses/${course._id}`);
  } catch (err) {
    const departments = await Department.find().sort('name');
    res.status(400).render('courses/new', {
      title: 'New Course',
      course: req.body,
      departments,
      error: formatError(err),
    });
  }
};

exports.editCourseForm = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return notFound(res);
  const departments = await Department.find().sort('name');
  res.render('courses/edit', { title: 'Edit Course', course, departments });
};

exports.updateCourse = async (req, res) => {
  const { title, code, credits, department } = req.body;
  try {
    if (!(await departmentExists(department))) {
      throw new Error('Please choose a department');
    }
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { title, code, credits, department },
      { new: true, runValidators: true }
    );
    if (!course) return notFound(res);
    res.redirect(`/courses/${course._id}`);
  } catch (err) {
    if (err.name === 'CastError' && err.path === '_id') return notFound(res);
    const departments = await Department.find().sort('name');
    res.status(400).render('courses/edit', {
      title: 'Edit Course',
      course: { ...req.body, _id: req.params.id },
      departments,
      error: formatError(err),
    });
  }
};

exports.deleteCourseForm = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return notFound(res);
  res.render('courses/delete', { title: 'Delete Course', course });
};

exports.deleteCourse = async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return notFound(res);

  // many-to-many: remove the course from every student that had it
  await Student.updateMany({ courses: course._id }, { $pull: { courses: course._id } });
  res.redirect('/courses');
};
