require('dotenv').config();
const express = require('express');
const bcrypt = require('bcryptjs');
const { connectDB, getDB } = require('./database');
const dbHelpers = require('./dbHelpers');

const app = express();

app.use(express.json());
app.use(express.static('.'));

// In-memory fallback storage
const fallbackUsers = {
    admin: [{ id: 'admin', password: 'admin123', name: 'Administrator', email: 'admin@studenthub.edu' }],
    faculty: [],
    student: []
};
const fallbackAttendance = [];
const fallbackMarks = [];

let useDatabase = false;
let db;

// Initialize database
async function startServer() {
    useDatabase = await connectDB();
    if (useDatabase) {
        db = getDB();
    } else {
        console.log('📝 Running with in-memory storage');
    }
}

// Simple session storage for demo
const sessions = {};

// Login endpoint
app.post('/login', async (req, res) => {
    const { id, password, role } = req.body;
    console.log('Login attempt:', { id, role });

    try {
        if (useDatabase) {
            const user = await dbHelpers.findUser(db, { id, role });
            
            if (user) {
                const isValidPassword = await bcrypt.compare(password, user.password);
                
                if (isValidPassword) {
                    if (role === 'faculty') {
                        sessions[id] = { id: user.id, name: user.name, role };
                    }
                    
                    console.log('✅ Database login successful for:', id);
                    return res.json({
                        success: true,
                        role,
                        user: { id: user.id, name: user.name, className: user.className, rollNo: user.rollNo },
                        redirect: `/${role}.html`
                    });
                }
            }
        } else {
            const user = fallbackUsers[role].find(u => u.id === id && u.password === password);
            if (user) {
                if (role === 'faculty') {
                    sessions[id] = { id: user.id, name: user.name, role };
                }
                
                console.log('✅ In-memory login successful for:', id);
                return res.json({
                    success: true,
                    role,
                    user: { id: user.id, name: user.name, className: user.className, rollNo: user.rollNo },
                    redirect: `/${role}.html`
                });
            }
        }

        console.log('❌ Login failed for:', id);
        res.json({ success: false, message: 'Invalid credentials' });
    } catch (error) {
        console.error('Login error:', error);
        res.json({ success: false, message: 'Server error' });
    }
});

// Admin endpoints
app.post('/admin/bulk-create-students', async (req, res) => {
    const { students } = req.body;
    let created = 0;
    let failed = 0;
    const errors = [];
    
    for (const student of students) {
        try {
            const { id, password, name, email, className, rollNo, department, startYear } = student;
            
            let joinYear = null;
            if (startYear) {
                const endYear = parseInt(startYear) + 3;
                joinYear = `${startYear}-${endYear}`;
            }
            
            if (useDatabase) {
                const existing = await dbHelpers.findUser(db, { id });
                if (existing) {
                    errors.push(`${id}: User already exists`);
                    failed++;
                    continue;
                }
                
                const hashedPassword = await bcrypt.hash(password, 10);
                await dbHelpers.createUser(db, {
                    id, password: hashedPassword, role: 'student', name, email,
                    className, rollNo, department, joinYear
                });
            } else {
                if (fallbackUsers.student.find(u => u.id === id)) {
                    errors.push(`${id}: User already exists`);
                    failed++;
                    continue;
                }
                
                fallbackUsers.student.push({
                    id, password, name, email, className, rollNo, department, joinYear
                });
            }
            
            created++;
        } catch (error) {
            errors.push(`${student.id}: ${error.message}`);
            failed++;
        }
    }
    
    res.json({
        success: true,
        message: `Bulk upload completed`,
        created,
        failed,
        errors: errors.slice(0, 10)
    });
});

app.post('/admin/create-user', async (req, res) => {
    const { role, id, password, name, email, className, rollNo, department, startYear } = req.body;
    
    let joinYear = null;
    if (role === 'student' && startYear) {
        const endYear = parseInt(startYear) + 3;
        joinYear = `${startYear}-${endYear}`;
    }

    try {
        if (useDatabase) {
            const existing = await dbHelpers.findUser(db, { id });
            if (existing) {
                return res.json({ success: false, message: 'User ID already exists' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            await dbHelpers.createUser(db, {
                id, password: hashedPassword, role, name, email,
                className, rollNo, department, joinYear
            });
        } else {
            if (fallbackUsers[role].find(u => u.id === id)) {
                return res.json({ success: false, message: 'User ID already exists' });
            }

            const newUser = { id, password, name, email };
            if (role === 'student') {
                newUser.className = className;
                newUser.rollNo = rollNo;
                newUser.department = department;
                newUser.joinYear = joinYear;
            }
            fallbackUsers[role].push(newUser);
        }

        res.json({ success: true, message: `${role} created successfully` });
    } catch (error) {
        console.error('Create user error:', error);
        res.json({ success: false, message: 'Error creating user' });
    }
});

app.get('/admin/users/:role', async (req, res) => {
    try {
        if (useDatabase) {
            const users = await dbHelpers.findUsers(db, { role: req.params.role });
            // Remove password field
            const safeUsers = users.map(({ password, ...user }) => user);
            res.json(safeUsers);
        } else {
            res.json(fallbackUsers[req.params.role] || []);
        }
    } catch (error) {
        console.error('Get users error:', error);
        res.json([]);
    }
});

app.get('/admin/department-years/:department', async (req, res) => {
    try {
        const department = req.params.department;
        console.log('Getting years for department:', department);
        
        if (useDatabase) {
            // First check if any students exist for this department
            const students = await dbHelpers.findUsers(db, { 
                department: department, 
                role: 'student' 
            });
            console.log('Students found:', students.length);
            
            if (students.length === 0) {
                console.log('No students found for department:', department);
                return res.json([]);
            }
            
            // Get unique years
            const years = [...new Set(students
                .filter(s => s.joinYear && s.joinYear !== null)
                .map(s => s.joinYear)
            )];
            
            console.log('Years found:', years);
            res.json(years);
        } else {
            const years = [...new Set(fallbackUsers.student
                .filter(s => s.department === department && s.joinYear)
                .map(s => s.joinYear)
            )];
            console.log('Fallback years:', years);
            res.json(years);
        }
    } catch (error) {
        console.error('Error getting department years:', error);
        res.json([]);
    }
});

app.post('/admin/add-subject', async (req, res) => {
    const { department, joinYear, subjectName } = req.body;
    try {
        if (useDatabase) {
            await dbHelpers.createSubject(db, { department, joinYear, subjectName });
        }
        res.json({ success: true, message: 'Subject added successfully' });
    } catch (error) {
        res.json({ success: false, message: 'Subject already exists or error occurred' });
    }
});

app.get('/admin/subjects/:department/:year', async (req, res) => {
    try {
        if (useDatabase) {
            const subjects = await dbHelpers.findSubjects(db, { 
                department: req.params.department, 
                joinYear: req.params.year 
            });
            res.json(subjects);
        } else {
            res.json([]);
        }
    } catch (error) {
        res.json([]);
    }
});

app.post('/admin/add-timetable', async (req, res) => {
    const { department, joinYear, dayOfWeek, timeSlot, subjectName, facultyId } = req.body;
    try {
        if (useDatabase) {
            await dbHelpers.upsertTimetable(db, {
                department, joinYear, dayOfWeek, timeSlot, subjectName, facultyId
            });
        }
        res.json({ success: true, message: 'Timetable updated successfully' });
    } catch (error) {
        res.json({ success: false, message: 'Error updating timetable' });
    }
});

// Faculty endpoints
app.get('/faculty/assigned-subjects', async (req, res) => {
    try {
        let facultyId = req.query.facultyId;
        
        console.log('Getting assigned subjects for faculty:', facultyId);
        
        if (!facultyId) {
            console.log('No facultyId provided');
            return res.json([]);
        }
        
        if (useDatabase) {
            const timetableData = await dbHelpers.findTimetable(db, { facultyId });
            console.log('Timetable data found:', timetableData.length, 'entries');
            
            // Get unique subjects with department and year info
            const uniqueSubjects = [];
            const seen = new Set();
            
            for (const entry of timetableData) {
                const key = `${entry.subjectName}-${entry.department}-${entry.joinYear}`;
                if (!seen.has(key)) {
                    seen.add(key);
                    uniqueSubjects.push({
                        subjectName: entry.subjectName,
                        department: entry.department,
                        joinYear: entry.joinYear
                    });
                }
            }
            
            console.log('Unique subjects:', uniqueSubjects);
            res.json(uniqueSubjects);
        } else {
            res.json([]);
        }
    } catch (error) {
        console.error('Get assigned subjects error:', error);
        res.json([]);
    }
});

app.get('/faculty/students', async (req, res) => {
    try {
        if (useDatabase) {
            const students = await dbHelpers.findUsers(db, { role: 'student' });
            const safeStudents = students.map(({ password, ...student }) => student);
            res.json(safeStudents);
        } else {
            res.json(fallbackUsers.student);
        }
    } catch (error) {
        console.error('Get students error:', error);
        res.json([]);
    }
});

app.get('/faculty/students/:department/:year', async (req, res) => {
    try {
        if (useDatabase) {
            const students = await dbHelpers.findUsers(db, {
                role: 'student',
                department: req.params.department,
                joinYear: req.params.year
            });
            const safeStudents = students.map(({ password, ...student }) => student);
            res.json(safeStudents);
        } else {
            const students = fallbackUsers.student.filter(s => 
                s.department === req.params.department && s.joinYear === req.params.year
            );
            res.json(students);
        }
    } catch (error) {
        res.json([]);
    }
});

app.post('/faculty/attendance', async (req, res) => {
    const { studentId, subjectName, date, status } = req.body;
    const facultyId = req.query.facultyId || req.headers['faculty-id'] || 'FAC001';

    try {
        if (useDatabase) {
            await dbHelpers.upsertAttendance(db, {
                studentId, subjectName, date, status, facultyId
            });
        } else {
            const existingIndex = fallbackAttendance.findIndex(a => 
                a.studentId === studentId && a.subjectName === subjectName && a.date === date
            );
            if (existingIndex !== -1) {
                fallbackAttendance[existingIndex].status = status;
            } else {
                fallbackAttendance.push({ studentId, subjectName, date, status, facultyId, timestamp: new Date() });
            }
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Attendance error:', error);
        res.json({ success: false, message: 'Error marking attendance' });
    }
});

app.post('/faculty/marks', async (req, res) => {
    const { studentId, subjectName, examType, marks } = req.body;
    const facultyId = req.query.facultyId || req.headers['faculty-id'] || 'FAC001';

    try {
        if (useDatabase) {
            await dbHelpers.upsertMarks(db, {
                studentId, subjectName, examType, marks, facultyId
            });
        } else {
            const existingIndex = fallbackMarks.findIndex(m => 
                m.studentId === studentId && m.subjectName === subjectName && m.examType === examType
            );
            if (existingIndex !== -1) {
                fallbackMarks[existingIndex].marks = marks;
            } else {
                fallbackMarks.push({ studentId, subjectName, examType, marks, facultyId, date: new Date() });
            }
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Marks error:', error);
        res.json({ success: false, message: 'Error adding marks' });
    }
});

app.get('/faculty/attendance-records', async (req, res) => {
    try {
        const facultyId = req.query.facultyId;
        if (!facultyId) return res.json([]);
        
        if (useDatabase) {
            const attendance = await dbHelpers.findAttendance(db, { facultyId });
            
            // Get student names
            const enrichedRecords = [];
            for (const record of attendance) {
                const student = await dbHelpers.findUser(db, { id: record.studentId, role: 'student' });
                enrichedRecords.push({
                    ...record,
                    id: record._id,
                    studentName: student ? student.name : 'Unknown Student'
                });
            }
            
            res.json(enrichedRecords);
        } else {
            res.json([]);
        }
    } catch (error) {
        console.error('Get attendance records error:', error);
        res.json([]);
    }
});

app.get('/faculty/marks-records', async (req, res) => {
    try {
        const facultyId = req.query.facultyId;
        if (!facultyId) return res.json([]);
        
        if (useDatabase) {
            const marks = await dbHelpers.findMarks(db, { facultyId });
            
            // Get student names
            const enrichedRecords = [];
            for (const record of marks) {
                const student = await dbHelpers.findUser(db, { id: record.studentId, role: 'student' });
                enrichedRecords.push({
                    ...record,
                    id: record._id,
                    studentName: student ? student.name : 'Unknown Student'
                });
            }
            
            res.json(enrichedRecords);
        } else {
            res.json([]);
        }
    } catch (error) {
        console.error('Get marks records error:', error);
        res.json([]);
    }
});

app.delete('/faculty/delete-attendance/:id', async (req, res) => {
    try {
        if (useDatabase) {
            await dbHelpers.deleteAttendance(db, req.params.id);
        }
        res.json({ success: true, message: 'Attendance record deleted successfully' });
    } catch (error) {
        res.json({ success: false, message: 'Error deleting attendance record' });
    }
});

app.delete('/faculty/delete-marks/:id', async (req, res) => {
    try {
        if (useDatabase) {
            await dbHelpers.deleteMarks(db, req.params.id);
        }
        res.json({ success: true, message: 'Marks record deleted successfully' });
    } catch (error) {
        res.json({ success: false, message: 'Error deleting marks record' });
    }
});

app.get('/faculty/check-attendance', async (req, res) => {
    try {
        const { studentId, subjectName, date } = req.query;
        
        if (useDatabase) {
            const attendance = await dbHelpers.findAttendance(db, { studentId, subjectName, date });
            res.json({ hasAttendance: attendance.length > 0 });
        } else {
            const exists = fallbackAttendance.some(a => 
                a.studentId === studentId && a.subjectName === subjectName && a.date === date
            );
            res.json({ hasAttendance: exists });
        }
    } catch (error) {
        console.error('Check attendance error:', error);
        res.json({ hasAttendance: false });
    }
});

// Student endpoints
app.get('/student/:id/attendance', async (req, res) => {
    try {
        let studentAttendance = [];

        if (useDatabase) {
            studentAttendance = await dbHelpers.findAttendance(db, { studentId: req.params.id });
        } else {
            studentAttendance = fallbackAttendance.filter(a => a.studentId === req.params.id);
        }

        const subjectWise = {};
        studentAttendance.forEach(record => {
            const subject = record.subjectName;
            if (!subjectWise[subject]) {
                subjectWise[subject] = { total: 0, present: 0, records: [] };
            }
            subjectWise[subject].total++;
            if (record.status === 'present') {
                subjectWise[subject].present++;
            }
            subjectWise[subject].records.push(record);
        });

        Object.keys(subjectWise).forEach(subject => {
            const data = subjectWise[subject];
            data.percentage = data.total > 0 ? ((data.present / data.total) * 100).toFixed(2) : 0;
        });

        const totalClasses = studentAttendance.length;
        const presentClasses = studentAttendance.filter(a => a.status === 'present').length;
        const overallPercentage = totalClasses > 0 ? (presentClasses / totalClasses * 100).toFixed(2) : 0;

        res.json({ 
            attendance: studentAttendance, 
            subjectWise,
            totalClasses, 
            presentClasses, 
            percentage: overallPercentage 
        });
    } catch (error) {
        console.error('Get attendance error:', error);
        res.json({ attendance: [], subjectWise: {}, totalClasses: 0, presentClasses: 0, percentage: 0 });
    }
});

app.get('/student/:id/marks', async (req, res) => {
    try {
        if (useDatabase) {
            const marks = await dbHelpers.findMarks(db, { studentId: req.params.id });
            res.json(marks);
        } else {
            const studentMarks = fallbackMarks.filter(m => m.studentId === req.params.id);
            res.json(studentMarks);
        }
    } catch (error) {
        console.error('Get marks error:', error);
        res.json([]);
    }
});

// Delete endpoints
app.delete('/admin/delete-subject/:id', async (req, res) => {
    try {
        if (useDatabase) {
            await dbHelpers.deleteSubject(db, req.params.id);
        }
        res.json({ success: true, message: 'Subject deleted successfully' });
    } catch (error) {
        res.json({ success: false, message: 'Error deleting subject' });
    }
});

app.delete('/admin/delete-user/:id', async (req, res) => {
    try {
        if (useDatabase) {
            await dbHelpers.deleteUser(db, { id: req.params.id, role: { $ne: 'admin' } });
        } else {
            Object.keys(fallbackUsers).forEach(role => {
                if (role !== 'admin') {
                    fallbackUsers[role] = fallbackUsers[role].filter(u => u.id !== req.params.id);
                }
            });
        }
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        res.json({ success: false, message: 'Error deleting user' });
    }
});

app.delete('/admin/clear-attendance', async (req, res) => {
    try {
        if (useDatabase) {
            await dbHelpers.clearAllAttendance(db);
        } else {
            fallbackAttendance.length = 0;
        }
        res.json({ success: true, message: 'All attendance records cleared' });
    } catch (error) {
        res.json({ success: false, message: 'Error clearing attendance' });
    }
});

app.delete('/admin/clear-marks', async (req, res) => {
    try {
        if (useDatabase) {
            await dbHelpers.clearAllMarks(db);
        } else {
            fallbackMarks.length = 0;
        }
        res.json({ success: true, message: 'All marks cleared' });
    } catch (error) {
        res.json({ success: false, message: 'Error clearing marks' });
    }
});

app.delete('/admin/clear-timetable', async (req, res) => {
    try {
        if (useDatabase) {
            await dbHelpers.clearAllTimetable(db);
        }
        res.json({ success: true, message: 'All timetable entries cleared' });
    } catch (error) {
        res.json({ success: false, message: 'Error clearing timetable' });
    }
});

// Student timetable endpoint
app.get('/student/:id/timetable', async (req, res) => {
    try {
        if (useDatabase) {
            const student = await dbHelpers.findUser(db, { id: req.params.id, role: 'student' });
            
            if (!student) return res.json([]);
            
            const timetable = await dbHelpers.findTimetable(db, {
                department: student.department,
                joinYear: student.joinYear
            });
            
            // Get faculty names
            const timetableWithFaculty = [];
            for (const entry of timetable) {
                const faculty = await dbHelpers.findUser(db, { id: entry.facultyId, role: 'faculty' });
                timetableWithFaculty.push({
                    dayOfWeek: entry.dayOfWeek,
                    timeSlot: entry.timeSlot,
                    subjectName: entry.subjectName,
                    facultyName: faculty ? faculty.name : 'TBA',
                    facultyId: entry.facultyId
                });
            }
            
            res.json(timetableWithFaculty);
        } else {
            res.json([]);
        }
    } catch (error) {
        console.error('Get student timetable error:', error);
        res.json([]);
    }
});

// Start server
startServer().then(() => {
    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log('👤 Admin login: ID=admin, Password=admin123');
        if (useDatabase) {
            console.log('💾 Using MongoDB native driver');
        } else {
            console.log('💾 Using in-memory storage');
        }
    });
});