const Department = require('../models/department.model');
const Course = require('../models/course.model');
const Student = require('../models/student.model');

exports.showDashboard = async (req, res) => {
  if (req.user.role === 'admin') {
    const departments = await Department.countDocuments();
    const courses = await Course.countDocuments();
    const students = await Student.countDocuments();
    return res.render('dashboard', {
      title: 'Dashboard',
      counts: { departments, courses, students },
    });
  }

  const student = await Student.findById(req.user.student).populate('courses', 'title code credits');
  res.render('dashboard', { title: 'Dashboard', student });
};
