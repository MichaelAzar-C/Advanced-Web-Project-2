const express = require('express');
const router = express.Router();
const controller = require('../controllers/department.controller');
const { requireAuth, authorize } = require('../middleware/auth');

// every department page needs a logged in user
router.use(requireAuth);

// admin only
router.get('/new', authorize('admin'), controller.newDepartmentForm);
router.post('/new', authorize('admin'), controller.createDepartment);
router.get('/edit/:id', authorize('admin'), controller.editDepartmentForm);
router.post('/edit/:id', authorize('admin'), controller.updateDepartment);
router.get('/delete/:id', authorize('admin'), controller.deleteDepartmentForm);
router.post('/delete/:id', authorize('admin'), controller.deleteDepartment);

// admin and student
router.get('/', controller.getDepartments);
router.get('/:id', controller.getDepartment);

module.exports = router;
