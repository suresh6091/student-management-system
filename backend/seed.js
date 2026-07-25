const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Grade = require('./models/Grade');
const Attendance = require('./models/Attendance');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing
    await Promise.all([User.deleteMany(), Student.deleteMany(), Course.deleteMany(), Grade.deleteMany(), Attendance.deleteMany()]);
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@eduportal.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('👤 Admin created:', admin.email);

    // Create courses
    const courseData = [
      { courseCode: 'CS101', courseName: 'Data Structures & Algorithms', credits: 4, department: 'Computer Science', instructor: 'Dr. Priya Sharma', semester: 3, maxStudents: 60, status: 'Active', description: 'Fundamental data structures and algorithm design' },
      { courseCode: 'CS201', courseName: 'Database Management Systems', credits: 3, department: 'Computer Science', instructor: 'Dr. Rajesh Kumar', semester: 4, maxStudents: 60, status: 'Active', description: 'Relational databases, SQL, and NoSQL' },
      { courseCode: 'CS301', courseName: 'Operating Systems', credits: 4, department: 'Computer Science', instructor: 'Prof. Anita Patel', semester: 5, maxStudents: 55, status: 'Active', description: 'Process management, memory, file systems' },
      { courseCode: 'IT101', courseName: 'Web Technologies', credits: 3, department: 'Information Technology', instructor: 'Dr. Vikram Singh', semester: 3, maxStudents: 60, status: 'Active', description: 'HTML, CSS, JavaScript, React' },
      { courseCode: 'MA101', courseName: 'Engineering Mathematics', credits: 4, department: 'Mathematics', instructor: 'Prof. Sunita Reddy', semester: 1, maxStudents: 80, status: 'Active', description: 'Calculus, Linear Algebra, Differential Equations' },
      { courseCode: 'CS401', courseName: 'Machine Learning', credits: 4, department: 'Computer Science', instructor: 'Dr. Amit Gupta', semester: 6, maxStudents: 45, status: 'Active', description: 'Supervised, unsupervised learning, neural networks' },
    ];

    const courses = await Course.insertMany(courseData.map(c => ({ ...c, createdBy: admin._id })));
    console.log(`📚 Created ${courses.length} courses`);

    // Create students
    const students_data = [
      { firstName: 'Arjun', lastName: 'Mehta', email: 'arjun.mehta@student.edu', phone: '9876543210', department: 'Computer Science', program: 'B.Tech', semester: 5, year: 3, status: 'Active', gpa: 8.7, gender: 'Male', bloodGroup: 'B+', guardianName: 'Ramesh Mehta', dateOfBirth: '2002-03-15', address: { city: 'Mumbai', state: 'Maharashtra', country: 'India' } },
      { firstName: 'Priya', lastName: 'Nair', email: 'priya.nair@student.edu', phone: '9876543211', department: 'Computer Science', program: 'B.Tech', semester: 5, year: 3, status: 'Active', gpa: 9.1, gender: 'Female', bloodGroup: 'A+', guardianName: 'Suresh Nair', dateOfBirth: '2002-07-22', address: { city: 'Kochi', state: 'Kerala', country: 'India' } },
      { firstName: 'Rahul', lastName: 'Sharma', email: 'rahul.sharma@student.edu', phone: '9876543212', department: 'Information Technology', program: 'B.Tech', semester: 3, year: 2, status: 'Active', gpa: 7.5, gender: 'Male', bloodGroup: 'O+', guardianName: 'Mohan Sharma', dateOfBirth: '2003-11-10', address: { city: 'Delhi', state: 'Delhi', country: 'India' } },
      { firstName: 'Sneha', lastName: 'Patel', email: 'sneha.patel@student.edu', phone: '9876543213', department: 'Computer Science', program: 'M.Tech', semester: 2, year: 1, status: 'Active', gpa: 8.2, gender: 'Female', bloodGroup: 'AB+', guardianName: 'Kiran Patel', dateOfBirth: '2000-05-18', address: { city: 'Ahmedabad', state: 'Gujarat', country: 'India' } },
      { firstName: 'Vikash', lastName: 'Singh', email: 'vikash.singh@student.edu', phone: '9876543214', department: 'Electronics', program: 'B.Tech', semester: 7, year: 4, status: 'Active', gpa: 6.8, gender: 'Male', bloodGroup: 'B-', guardianName: 'Prakash Singh', dateOfBirth: '2001-09-25', address: { city: 'Patna', state: 'Bihar', country: 'India' } },
      { firstName: 'Kavya', lastName: 'Reddy', email: 'kavya.reddy@student.edu', phone: '9876543215', department: 'Computer Science', program: 'BCA', semester: 4, year: 2, status: 'Active', gpa: 7.9, gender: 'Female', bloodGroup: 'O-', guardianName: 'Suresh Reddy', dateOfBirth: '2003-01-30', address: { city: 'Hyderabad', state: 'Telangana', country: 'India' } },
      { firstName: 'Rohan', lastName: 'Desai', email: 'rohan.desai@student.edu', phone: '9876543216', department: 'Mechanical', program: 'B.Tech', semester: 6, year: 3, status: 'Active', gpa: 7.2, gender: 'Male', bloodGroup: 'A-', guardianName: 'Vijay Desai', dateOfBirth: '2001-12-05', address: { city: 'Pune', state: 'Maharashtra', country: 'India' } },
      { firstName: 'Ananya', lastName: 'Krishnan', email: 'ananya.krishnan@student.edu', phone: '9876543217', department: 'Mathematics', program: 'M.Sc', semester: 3, year: 2, status: 'Active', gpa: 8.9, gender: 'Female', bloodGroup: 'B+', guardianName: 'Madhavan Krishnan', dateOfBirth: '2001-08-14', address: { city: 'Chennai', state: 'Tamil Nadu', country: 'India' } },
      { firstName: 'Dev', lastName: 'Malhotra', email: 'dev.malhotra@student.edu', phone: '9876543218', department: 'Computer Science', program: 'B.Tech', semester: 1, year: 1, status: 'Active', gpa: 0, gender: 'Male', bloodGroup: 'AB-', guardianName: 'Anil Malhotra', dateOfBirth: '2004-04-20', address: { city: 'Chandigarh', state: 'Punjab', country: 'India' } },
      { firstName: 'Meera', lastName: 'Joshi', email: 'meera.joshi@student.edu', phone: '9876543219', department: 'Business Administration', program: 'MBA', semester: 2, year: 1, status: 'Active', gpa: 7.6, gender: 'Female', bloodGroup: 'O+', guardianName: 'Ramesh Joshi', dateOfBirth: '1999-06-11', address: { city: 'Jaipur', state: 'Rajasthan', country: 'India' } },
      { firstName: 'Aditya', lastName: 'Kapoor', email: 'aditya.kapoor@student.edu', phone: '9876543220', department: 'Computer Science', program: 'B.Tech', semester: 8, year: 4, status: 'Graduated', gpa: 9.3, gender: 'Male', bloodGroup: 'A+', guardianName: 'Ravi Kapoor', dateOfBirth: '2000-02-28', address: { city: 'Lucknow', state: 'Uttar Pradesh', country: 'India' } },
      { firstName: 'Pooja', lastName: 'Iyer', email: 'pooja.iyer@student.edu', phone: '9876543221', department: 'Civil', program: 'B.Tech', semester: 5, year: 3, status: 'Active', gpa: 6.4, gender: 'Female', bloodGroup: 'B+', guardianName: 'Venkat Iyer', dateOfBirth: '2002-10-17', address: { city: 'Bangalore', state: 'Karnataka', country: 'India' } },
    ];

    const students = await Student.insertMany(students_data.map(s => ({ ...s, createdBy: admin._id })));
    console.log(`🎓 Created ${students.length} students`);

    // Add grades for first few students
    const gradeData = [];
    const cs_students = students.filter(s => s.department === 'Computer Science' && s.status === 'Active').slice(0, 4);

    for (const student of cs_students) {
      for (const course of courses.slice(0, 3)) {
        const internal = Math.floor(Math.random() * 15) + 25;
        const external = Math.floor(Math.random() * 20) + 35;
        gradeData.push({
          student: student._id, course: course._id,
          semester: student.semester, academicYear: '2024-25',
          marks: { internal, external }, evaluatedBy: admin._id
        });
      }
    }

    for (const gd of gradeData) {
      await Grade.create(gd);
    }
    console.log(`📊 Created ${gradeData.length} grade records`);

    // Add attendance
    const today = new Date();
    const attendanceData = [];
    const statusOptions = ['Present', 'Present', 'Present', 'Present', 'Absent', 'Late'];

    for (let d = 10; d >= 0; d--) {
      const date = new Date(today);
      date.setDate(date.getDate() - d);
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      for (const student of students.slice(0, 6)) {
        attendanceData.push({
          student: student._id,
          course: courses[0]._id,
          date,
          status: statusOptions[Math.floor(Math.random() * statusOptions.length)],
          markedBy: admin._id
        });
      }
    }

    for (const att of attendanceData) {
      try { await Attendance.create(att); } catch { /* skip dups */ }
    }
    console.log(`📅 Created ${attendanceData.length} attendance records`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Login credentials:');
    console.log('  Email:    admin@eduportal.com');
    console.log('  Password: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
