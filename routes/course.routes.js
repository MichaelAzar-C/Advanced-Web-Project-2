const express = require('express');
const router = express.Router();
const controller = require('../controllers/course.controller');
const { requireAuth, authorize } = require('../middleware/auth');

router.use(requireAuth);

// admin only
router.get('/new', authorize('admin'), controller.newCourseForm);
router.post('/new', authorize('admin'), controller.createCourse);
router.get('/edit/:id', authorize('admin'), controller.editCourseForm);
router.post('/edit/:id', authorize('admin'), controller.updateCourse);
router.get('/delete/:id', authorize('admin'), controller.deleteCourseForm);
router.post('/delete/:id', authorize('admin'), controller.deleteCourse);

// admin and student
router.get('/', controller.getCourses);
router.get('/:id', controller.getCourse);

module.exports = router;
