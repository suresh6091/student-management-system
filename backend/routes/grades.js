const express = require('express');
const router = express.Router();
const Grade = require('../models/Grade');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const { student, course, semester, academicYear } = req.query;
    const query = {};
    if (student) query.student = student;
    if (course) query.course = course;
    if (semester) query.semester = semester;
    if (academicYear) query.academicYear = academicYear;

    const grades = await Grade.find(query)
      .populate('student', 'firstName lastName studentId')
      .populate('course', 'courseName courseCode credits');
    res.json({ success: true, data: grades });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    req.body.evaluatedBy = req.user._id;
    const existing = await Grade.findOne({ student: req.body.student, course: req.body.course, semester: req.body.semester });
    if (existing) {
      const grade = await Grade.findByIdAndUpdate(existing._id, req.body, { new: true, runValidators: true });
      return res.json({ success: true, data: grade, message: 'Grade updated successfully' });
    }
    const grade = await Grade.create(req.body);
    await grade.populate('student', 'firstName lastName studentId');
    await grade.populate('course', 'courseName courseCode credits');
    res.status(201).json({ success: true, data: grade, message: 'Grade added successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const grade = await Grade.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('student', 'firstName lastName studentId')
      .populate('course', 'courseName courseCode credits');
    if (!grade) return res.status(404).json({ success: false, message: 'Grade not found' });
    res.json({ success: true, data: grade, message: 'Grade updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Grade.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Grade deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
