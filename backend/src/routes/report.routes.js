
const express = require('express');
const router = express.Router();

const controller = require('../controllers/report.controller');
const upload = require('../middlewares/upload.middleware');

const { requireAuth } = require('../middlewares/auth.middleware');
const { checkRole } = require('../middlewares/role.middleware');

// Public map
router.get('/', controller.listPublic);

// Admin detailed map
// Must remain before the generic /:id route
router.get(
  '/admin-map',
  requireAuth,
  checkRole(['admin']),
  controller.listAdminMap
);

// Citizen and Staff routes
router.get(
  '/mine',
  requireAuth,
  checkRole(['citizen']),
  controller.listMine
);

router.get(
  '/assigned',
  requireAuth,
  checkRole(['staff']),
  controller.listAssigned
);

// Single report
router.get('/:id', controller.getOne);

// Create report
router.post(
  '/',
  requireAuth,
  checkRole(['citizen']),
  upload.single('photo'),
  controller.create
);

// Vote
router.post(
  '/:id/vote',
  requireAuth,
  controller.vote
);

// Feedback
router.post(
  '/:id/feedback',
  requireAuth,
  checkRole(['citizen']),
  controller.feedback
);

// Update report status
router.patch(
  '/:id/status',
  requireAuth,
  checkRole(['staff', 'admin']),
  controller.updateStatus
);

// Assign report
router.patch(
  '/:id/assign',
  requireAuth,
  checkRole(['admin']),
  controller.assign
);

module.exports = router;
