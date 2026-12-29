const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', authenticateToken, complaintController.getComplaints);
router.post('/', authenticateToken, upload.single('image'), complaintController.createComplaint);
router.put('/:id', authenticateToken, upload.single('image'), complaintController.updateComplaint);
router.delete('/:id', authenticateToken, complaintController.deleteComplaint);

module.exports = router;