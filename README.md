# Smart Hospital Management System

A full-stack web-based hospital management application designed to simplify hospital operations and improve communication between administrators, doctors, and patients.

## Project Overview

The Smart Hospital Management System provides separate dashboards and functionalities for administrators, doctors, and patients. It helps manage hospital activities digitally and improves communication between users.

**Project Status:** Core Features Implemented — Final Review in Progress.

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js
- JSON Web Token (JWT)
- bcryptjs

### Database
- MongoDB
- Mongoose

### Development Tools
- Visual Studio Code
- Postman
- Git and GitHub

## Main Features

### Authentication and Authorization
- User registration and login
- Password hashing
- JWT-based authentication
- Role-based access control

### Admin Module
- Manage doctors and patients
- Manage appointments and medical records
- View dashboard statistics
- Manage notifications

### Doctor Module
- View and manage appointments
- Approve and complete appointments
- Create and manage medical records
- View patient information
- Receive notifications

### Patient Module
- Manage personal profile
- Book appointments
- View appointment status
- View medical records
- Receive notifications
- Change password

## Project Structure

```text
Smart-Hospital-Management-System/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
├── frontend/
│   ├── css/
│   ├── js/
│   └── HTML pages
├── backup/
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/husniyamahamadamin2-dev/Smart-Hospital-Management-System.git
```

### 2. Navigate to the Backend Folder

```bash
cd Smart-Hospital-Management-System/backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` folder and add the following configuration:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_strong_private_secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5500
```

Replace the example JWT secret with a strong private secret. Never upload your `.env` file to GitHub.

### 5. Start the Backend Server

```bash
npm start
```

The backend server runs at:

`http://localhost:5000`

### 6. Open the Frontend

Open the `frontend` folder in Visual Studio Code and run the application using the Live Server extension.

## Database

MongoDB is used to store and manage:
- Users
- Doctors
- Patients
- Appointments
- Medical Records
- Notifications

Make sure MongoDB is installed and running before starting the backend server.

## Developer

**GitHub:** [husniyamahamadamin2-dev](https://github.com/husniyamahamadamin2-dev)

**Repository:** [Smart Hospital Management System](https://github.com/husniyamahamadamin2-dev/Smart-Hospital-Management-System)

---

Developed using HTML, CSS, JavaScript, Node.js, Express.js, and MongoDB.