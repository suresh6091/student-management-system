const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const { student, course, date, startDate, endDate } = req.query;
    const query = {};
    if (student) query.student = student;
    if (course) query.course = course;
    if (date) query.date = new Date(date);
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'firstName lastName studentId')
      .populate('course', 'courseName courseCode')
      .sort({ date: -1 });
    res.json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Bulk attendance
router.post('/bulk', protect, async (req, res) => {
  try {
    const { records } = req.body;
    const results = [];
    for (const record of records) {
      record.markedBy = req.user._id;
      const existing = await Attendance.findOne({
        student: record.student,
        course: record.course,
        date: new Date(record.date)
      });
      if (existing) {
        const updated = await Attendance.findByIdAndUpdate(existing._id, record, { new: true });
        results.push(updated);
      } else {
        const created = await Attendance.create(record);
        results.push(created);
      }
    }
    res.json({ success: true, data: results, message: `${results.length} attendance records saved` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    req.body.markedBy = req.user._id;
    const existing = await Attendance.findOne({
      student: req.body.student,
      course: req.body.course,
      date: new Date(req.body.date)
    });
    if (existing) {
      const updated = await Attendance.findByIdAndUpdate(existing._id, req.body, { new: true });
      return res.json({ success: true, data: updated, message: 'Attendance updated' });
    }
    const attendance = await Attendance.create(req.body);
    res.status(201).json({ success: true, data: attendance, message: 'Attendance marked' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get attendance summary for a student
router.get('/summary/:studentId', protect, async (req, res) => {
  try {
    const records = await Attendance.find({ student: req.params.studentId })
      .populate('course', 'courseName courseCode');

    const summary = {};
    records.forEach(r => {
      const key = r.course._id.toString();
      if (!summary[key]) {
        summary[key] = { course: r.course, total: 0, present: 0, absent: 0, late: 0 };
      }
      summary[key].total++;
      if (r.status === 'Present') summary[key].present++;
      else if (r.status === 'Absent') summary[key].absent++;
      else if (r.status === 'Late') summary[key].late++;
    });

    const result = Object.values(summary).map(s => ({
      ...s,
      percentage: s.total > 0 ? Math.round((s.present / s.total) * 100) : 0
    }));

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
