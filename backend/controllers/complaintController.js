const Complaint = require('../models/Complaint');
const fs = require('fs');
const path = require('path');

exports.getComplaints = async (req, res) => {
  try {
    let complaints;
    if (req.user.role === 'admin') {
      const filters = {};
      if (req.query.waste_type) filters.waste_type = req.query.waste_type;
      if (req.query.status) filters.status = req.query.status;
      complaints = await Complaint.findAll(filters);
    } else {
      complaints = await Complaint.findByUserId(req.user.id);
    }
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createComplaint = async (req, res) => {
  try {
    const { name, location, waste_type, description } = req.body;
    const image_path = req.file ? req.file.filename : null;
    const complaintId = await Complaint.create({
      user_id: req.user.id,
      name,
      location,
      waste_type,
      description,
      image_path
    });
    res.status(201).json({ message: 'Complaint submitted successfully', id: complaintId });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    if (req.user.role !== 'admin' && complaint.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    if (req.user.role !== 'admin' && complaint.status !== 'pending') {
      return res.status(400).json({ message: 'Cannot edit non-pending complaints' });
    }
    const updateData = req.body;
    if (req.file) {
      updateData.image_path = req.file.filename;
      // Delete old image if exists
      if (complaint.image_path) {
        fs.unlink(path.join(__dirname, '../uploads', complaint.image_path), (err) => {});
      }
    }
    await Complaint.update(id, updateData);
    res.json({ message: 'Complaint updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    if (req.user.role !== 'admin' && complaint.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    // Delete image
    if (complaint.image_path) {
      fs.unlink(path.join(__dirname, '../uploads', complaint.image_path), (err) => {});
    }
    await Complaint.delete(id);
    res.json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};