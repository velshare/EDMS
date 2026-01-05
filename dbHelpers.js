const { ObjectId } = require('mongodb');

// Helper functions for database operations
const dbHelpers = {
  // Users
  async findUser(db, query) {
    return await db.collection('users').findOne(query);
  },

  async createUser(db, userData) {
    userData.createdAt = new Date();
    userData.updatedAt = new Date();
    return await db.collection('users').insertOne(userData);
  },

  async findUsers(db, query = {}) {
    return await db.collection('users').find(query).toArray();
  },

  async deleteUser(db, query) {
    return await db.collection('users').deleteOne(query);
  },

  // Subjects
  async createSubject(db, subjectData) {
    subjectData.createdAt = new Date();
    subjectData.updatedAt = new Date();
    return await db.collection('subjects').insertOne(subjectData);
  },

  async findSubjects(db, query = {}) {
    return await db.collection('subjects').find(query).toArray();
  },

  async deleteSubject(db, id) {
    return await db.collection('subjects').deleteOne({ _id: new ObjectId(id) });
  },

  // Attendance
  async upsertAttendance(db, attendanceData) {
    const { studentId, subjectName, date } = attendanceData;
    attendanceData.updatedAt = new Date();
    
    return await db.collection('attendance').updateOne(
      { studentId, subjectName, date },
      { $set: attendanceData, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
  },

  async findAttendance(db, query = {}) {
    return await db.collection('attendance').find(query).sort({ date: -1 }).toArray();
  },

  async deleteAttendance(db, id) {
    return await db.collection('attendance').deleteOne({ _id: new ObjectId(id) });
  },

  async clearAllAttendance(db) {
    return await db.collection('attendance').deleteMany({});
  },

  // Marks
  async upsertMarks(db, marksData) {
    const { studentId, subjectName, examType } = marksData;
    marksData.updatedAt = new Date();
    
    return await db.collection('marks').updateOne(
      { studentId, subjectName, examType },
      { $set: marksData, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
  },

  async findMarks(db, query = {}) {
    return await db.collection('marks').find(query).sort({ createdAt: -1 }).toArray();
  },

  async deleteMarks(db, id) {
    return await db.collection('marks').deleteOne({ _id: new ObjectId(id) });
  },

  async clearAllMarks(db) {
    return await db.collection('marks').deleteMany({});
  },

  // Timetable
  async upsertTimetable(db, timetableData) {
    const { department, joinYear, dayOfWeek, timeSlot } = timetableData;
    timetableData.updatedAt = new Date();
    
    return await db.collection('timetable').updateOne(
      { department, joinYear, dayOfWeek, timeSlot },
      { $set: timetableData, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
  },

  async findTimetable(db, query = {}) {
    return await db.collection('timetable').find(query).toArray();
  },

  async clearAllTimetable(db) {
    return await db.collection('timetable').deleteMany({});
  },

  // Utility functions
  async getDistinct(db, collection, field, query = {}) {
    return await db.collection(collection).distinct(field, query);
  }
};

module.exports = dbHelpers;