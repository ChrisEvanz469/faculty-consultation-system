const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.get('/admin/dashboard', requireAuth, requireRole('admin'), adminController.showDashboard);
router.post('/admin/users/:id/role', requireAuth, requireRole('admin'), adminController.updateUserRole);
router.post('/admin/users/:id/archive', requireAuth, requireRole('admin'), adminController.archiveUser);
router.post('/admin/users/:id/restore', requireAuth, requireRole('admin'), adminController.restoreUser);
router.post('/admin/consultations/:id/archive', requireAuth, requireRole('admin'), adminController.archiveConsultation);
router.post('/admin/consultations/:id/restore', requireAuth, requireRole('admin'), adminController.restoreConsultation);

module.exports = router;