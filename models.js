const mongoose = require('mongoose');

// User Schema
const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'faculty', 'student'], required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  className: String,
  rollNo: String,
  department: {
    type: String,
    enum: ['TAMIL', 'ENGLISH', 'MATHS', 'COMPUTER SCIENCE', 'INFORMATION TECHNOLOGY', 'BCA', 'CHEMISTRY', 'PHYSICAL EDUCATION', 'HISTORY', 'BCOM', 'BECOM CA']
  },
  joinYear: String
}, { timestamps: true });

// Subject Schema
const subjectSchema = new mongoose.Schema({
  department: {
    type: String,
    enum: ['TAMIL', 'ENGLISH', 'MATHS', 'COMPUTER SCIENCE', 'INFORMATION TECHNOLOGY', 'BCA', 'CHEMISTRY', 'PHYSICAL EDUCATION', 'HISTORY', 'BCOM', 'BECOM CA'],
    required: true
  },
  joinYear: { type: String, required: true },
  subjectName: { type: String, required: true }
}, { timestamps: true });

subjectSchema.index({ department: 1, joinYear: 1, subjectName: 1 }, { unique: true });

// Attendance Schema
const attendanceSchema = new mongoose.Schema({
  studentId: { type: String, required: true, ref: 'User' },
  subjectName: { type: String, required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent'], required: true },
  facultyId: { type: String, required: true, ref: 'User' }
}, { timestamps: true });

attendanceSchema.index({ studentId: 1, subjectName: 1, date: 1 }, { unique: true });

// Marks Schema
const marksSchema = new mongoose.Schema({
  studentId: { type: String, required: true, ref: 'User' },
  subjectName: { type: String, required: true },
  examType: { type: String, enum: ['internal1', 'internal2', 'semester'], required: true },
  marks: { type: Number, required: true },
  facultyId: { type: String, required: true, ref: 'User' }
}, { timestamps: true });

marksSchema.index({ studentId: 1, subjectName: 1, examType: 1 }, { unique: true });

// Timetable Schema
const timetableSchema = new mongoose.Schema({
  department: {
    type: String,
    enum: ['TAMIL', 'ENGLISH', 'MATHS', 'COMPUTER SCIENCE', 'INFORMATION TECHNOLOGY', 'BCA', 'CHEMISTRY', 'PHYSICAL EDUCATION', 'HISTORY', 'BCOM', 'BECOM CA'],
    required: true
  },
  joinYear: { type: String, required: true },
  dayOfWeek: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], required: true },
  timeSlot: { type: String, enum: ['9-10', '10-11', '11-12', '12-1', '2-3', '3-4', '4-5'], required: true },
  subjectName: { type: String, required: true },
  facultyId: { type: String, ref: 'User' }
}, { timestamps: true });

timetableSchema.index({ department: 1, joinYear: 1, dayOfWeek: 1, timeSlot: 1 }, { unique: true });

module.exports = {
  User: mongoose.model('User', userSchema),
  Subject: mongoose.model('Subject', subjectSchema),
  Attendance: mongoose.model('Attendance', attendanceSchema),
  Marks: mongoose.model('Marks', marksSchema),
  Timetable: mongoose.model('Timetable', timetableSchema)
};