# 📚 EduPortal — MERN Student Information System

A full-stack Student Information Portal built with **MongoDB, Express, React, and Node.js**.

---

## ✨ Features

- **Dashboard** — Live stats, charts (department distribution, status, enrollments, grades)
- **Students** — Full CRUD, search & filter, pagination, detailed profile view
- **Courses** — Manage courses with schedule, credits, enrollment
- **Grades** — Internal/External marks with auto-calculated grade & GPA
- **Attendance** — Bulk attendance marking per course per day, attendance summary
- **Authentication** — JWT-based login, protected routes
- **Responsive UI** — Clean sidebar layout, badges, modals, tables

---

## 🗂️ Project Structure

```
student-portal/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Course.js
│   │   ├── Grade.js
│   │   └── Attendance.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── students.js
│   │   ├── courses.js
│   │   ├── grades.js
│   │   ├── attendance.js
│   │   └── dashboard.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── seed.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── context/
        │   └── AuthContext.js
        ├── utils/
        │   └── api.js
        ├── components/
        │   ├── Layout.js
        │   └── Sidebar.js
        ├── pages/
        │   ├── Login.js
        │   ├── Dashboard.js
        │   ├── Students.js
        │   ├── AddStudent.js
        │   ├── StudentDetail.js
        │   ├── Courses.js
        │   ├── Grades.js
        │   └── Attendance.js
        ├── App.js
        ├── App.css
        └── index.js
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 16+
- MongoDB (local or Atlas)
- npm or yarn

---

### 1. Clone / Extract the project

```bash
cd student-portal
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Edit `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student_portal
JWT_SECRET=your_super_secret_jwt_key_change_in_production_2024
JWT_EXPIRE=7d
NODE_ENV=development
```

> **MongoDB Atlas:** Replace `MONGODB_URI` with your Atlas connection string:
> `mongodb+srv://<user>:<password>@cluster.mongodb.net/student_portal`

### 3. Seed Demo Data (optional but recommended)

```bash
cd backend
node seed.js
```

This creates:
- 1 admin user (`admin@eduportal.com` / `admin123`)
- 12 students across various departments
- 6 courses
- Grade records
- Attendance records (last 10 days)

### 4. Start Backend

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Backend runs at: `http://localhost:5000`

### 5. Setup Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔐 Login

| Field    | Value                   |
|----------|-------------------------|
| Email    | admin@eduportal.com     |
| Password | admin123                |

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| POST   | /api/auth/register    | Register user       |
| POST   | /api/auth/login       | Login               |
| GET    | /api/auth/me          | Get current user    |

### Students
| Method | Endpoint                         | Description           |
|--------|----------------------------------|-----------------------|
| GET    | /api/students                    | List (search/filter)  |
| POST   | /api/students                    | Create student        |
| GET    | /api/students/:id                | Get student           |
| PUT    | /api/students/:id                | Update student        |
| DELETE | /api/students/:id                | Delete student        |
| GET    | /api/students/:id/grades         | Student grades        |
| GET    | /api/students/:id/attendance     | Student attendance    |

### Courses
| Method | Endpoint              | Description     |
|--------|-----------------------|-----------------|
| GET    | /api/courses          | List courses    |
| POST   | /api/courses          | Create course   |
| PUT    | /api/courses/:id      | Update course   |
| DELETE | /api/courses/:id      | Delete course   |
| POST   | /api/courses/:id/enroll | Enroll student |

### Grades
| Method | Endpoint          | Description  |
|--------|-------------------|--------------|
| GET    | /api/grades       | List grades  |
| POST   | /api/grades       | Add/update   |
| PUT    | /api/grades/:id   | Update grade |
| DELETE | /api/grades/:id   | Delete grade |

### Attendance
| Method | Endpoint                          | Description         |
|--------|-----------------------------------|---------------------|
| GET    | /api/attendance                   | List records        |
| POST   | /api/attendance                   | Mark single         |
| POST   | /api/attendance/bulk              | Bulk mark           |
| GET    | /api/attendance/summary/:studentId | Student summary    |

### Dashboard
| Method | Endpoint            | Description    |
|--------|---------------------|----------------|
| GET    | /api/dashboard/stats | All stats     |

---

## 🛠️ Tech Stack

| Layer     | Technology            |
|-----------|-----------------------|
| Frontend  | React 18, React Router v6 |
| Charts    | Chart.js, react-chartjs-2 |
| HTTP      | Axios                 |
| Toasts    | react-hot-toast       |
| Backend   | Node.js, Express.js   |
| Database  | MongoDB, Mongoose     |
| Auth      | JWT, bcryptjs         |

---

## 📄 License
MIT — free to use and modify.
