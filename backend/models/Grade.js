const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  marks: {
    internal: { type: Number, min: 0, max: 40, default: 0 },
    external: { type: Number, min: 0, max: 60, default: 0 },
    total: { type: Number, default: 0 }
  },
  grade: {
    type: String,
    enum: ['O', 'A+', 'A', 'B+', 'B', 'C', 'D', 'F', 'Ab'],
    default: 'F'
  },
  gradePoints: {
    type: Number,
    default: 0
  },
  semester: {
    type: Number
  },
  academicYear: {
    type: String
  },
  remarks: String,
  evaluatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Calculate total and grade before save
gradeSchema.pre('save', function(next) {
  this.marks.total = (this.marks.internal || 0) + (this.marks.external || 0);
  const total = this.marks.total;

  if (total >= 90) { this.grade = 'O'; this.gradePoints = 10; }
  else if (total >= 85) { this.grade = 'A+'; this.gradePoints = 9; }
  else if (total >= 75) { this.grade = 'A'; this.gradePoints = 8; }
  else if (total >= 65) { this.grade = 'B+'; this.gradePoints = 7; }
  else if (total >= 55) { this.grade = 'B'; this.gradePoints = 6; }
  else if (total >= 50) { this.grade = 'C'; this.gradePoints = 5; }
  else if (total >= 40) { this.grade = 'D'; this.gradePoints = 4; }
  else { this.grade = 'F'; this.gradePoints = 0; }

  next();
});

module.exports = mongoose.model('Grade', gradeSchema);
