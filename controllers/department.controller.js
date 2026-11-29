const Department = require('../models/department.model');
const Course = require('../models/course.model');
const { formatError } = require('../utils/errors');

const notFound = (res) =>
  res.status(404).render('error', { title: 'Not Found', message: 'Department not found.' });

exports.getDepartments = async (req, res) => {
  const departments = await Department.find().sort('name');
  res.render('departments/index', { title: 'Departments', departments });
};

exports.getDepartment = async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) return notFound(res);

  // one-to-many: all courses that reference this department
  const courses = await Course.find({ department: department._id }).sort('code');
  res.render('departments/show', { title: department.name, department, courses });
};

exports.newDepartmentForm = (req, res) => {
  res.render('departments/new', { title: 'New Department', department: {} });
};

exports.createDepartment = async (req, res) => {
  const { name, code, building } = req.body;
  try {
    const department = await Department.create({ name, code, building });
    res.redirect(`/departments/${department._id}`);
  } catch (err) {
    res.status(400).render('departments/new', {
      title: 'New Department',
      department: req.body,
      error: formatError(err),
    });
  }
};

exports.editDepartmentForm = async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) return notFound(res);
  res.render('departments/edit', { title: 'Edit Department', department });
};

exports.updateDepartment = async (req, res) => {
  const { name, code, building } = req.body;
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { name, code, building },
      { new: true, runValidators: true }
    );
    if (!department) return notFound(res);
    res.redirect(`/departments/${department._id}`);
  } catch (err) {
    if (err.name === 'CastError' && err.path === '_id') return notFound(res);
    res.status(400).render('departments/edit', {
      title: 'Edit Department',
      department: { ...req.body, _id: req.params.id },
      error: formatError(err),
    });
  }
};

exports.deleteDepartmentForm = async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) return notFound(res);
  const courseCount = await Course.countDocuments({ department: department._id });
  res.render('departments/delete', { title: 'Delete Department', department, courseCount });
};

exports.deleteDepartment = async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) return notFound(res);

  // a course can't exist without its department
  const courseCount = await Course.countDocuments({ department: department._id });
  if (courseCount > 0) {
    return res.status(400).render('departments/delete', {
      title: 'Delete Department',
      department,
      courseCount,
    });
  }

  await Department.findByIdAndDelete(department._id);
  res.redirect('/departments');
};
