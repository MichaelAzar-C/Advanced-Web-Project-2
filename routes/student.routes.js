const express = require('express');
const router = express.Router();
const controller = require('../controllers/student.controller');
const { requireAuth, authorize } = require('../middleware/auth');

router.use(requireAuth);

// admin only
router.get('/', authorize('admin'), controller.getStudents);
router.get('/new', authorize('admin'), controller.newStudentForm);
router.post('/new', authorize('admin'), controller.createStudent);
router.get('/edit/:id', authorize('admin'), controller.editStudentForm);
router.post('/edit/:id', authorize('admin'), controller.updateStudent);
router.get('/delete/:id', authorize('admin'), controller.deleteStudentForm);
router.post('/delete/:id', authorize('admin'), controller.deleteStudent);

// enrollment (many-to-many), admin only
router.get('/:id/courses', authorize('admin'), controller.manageCourses);
router.post('/:id/courses', authorize('admin'), controller.enroll);
router.post('/:id/courses/:courseId/remove', authorize('admin'), controller.unenroll);

// admin, or the student who owns the profile (checked in the controller)
router.get('/:id', controller.getStudent);

module.exports = router;
