# Smart Hospital Management System

A web-based hospital management application designed to simplify hospital operations and improve communication between administrators, doctors, and patients.

## Project Overview

The Smart Hospital Management System is a full-stack web application developed to manage hospital activities digitally. It provides separate functionalities for administrators, doctors, and patients, helping to improve hospital management and patient services.

**Project Status:** In Progress 🚧

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- Mongoose

### Tools
- Visual Studio Code
- Postman
- Git and GitHub

## Main Features

### Authentication and Authorization
- User registration and login
- Password encryption
- JWT-based authentication
- Role-based access control

### Admin Module
- Manage doctors
- Manage patients
- Manage appointments
- Manage medical records
- View dashboard statistics

### Doctor Module
- View appointments
- Manage appointments
- Create and manage medical records
- View patient-related information
- Receive notifications

### Patient Module
- Manage personal profile
- Book appointments
- View appointments
- View medical records
- Receive notifications
- Change password

## Project Structure

```text
Smart-Hospital-Management-System/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── frontend/
│   │   └── js/
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── admin-notifications.html
│   ├── appointments.html
│   ├── doctor-dashboard.html
│   ├── doctor-appointments.html
│   ├── doctor-medical-records.html
│   ├── doctor-notifications.html
│   ├── patient-dashboard.html
│   ├── patient-appointments.html
│   ├── patient-medical-records.html
│   ├── patient-profile.html
│   ├── patient-notifications.html
│   ├── patient-change-password.html
│   ├── doctors.html
│   ├── patients.html
│   ├── medical-records.html
│   ├── reports.html
│   ├── login.html
│   └── index.html
│
├── package.json
├── package-lock.json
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

Create a `.env` file inside the `backend` folder and add the following environment variables:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5500
```

**Note:**
- Replace `your_secret_key` with a strong, private secret key.
- Never upload your `.env` file or secret credentials to GitHub.
- Configure the environment variables before starting the backend server.

### 5. Start the Backend Server

```bash
node server.js
```

The backend server runs on:

```text
http://localhost:5000
```

### 6. Open the Frontend

Open the frontend using a local development server, such as the VS Code Live Server extension.

## Database

MongoDB is used to store application data, including:

- Users
- Doctors
- Patients
- Appointments
- Medical Records
- Notifications

## Developer

**GitHub:** [husniyamahamadamin2-dev](https://github.com/husniyamahamadamin2-dev)

**Repository:** [Smart Hospital Management System](https://github.com/husniyamahamadamin2-dev/Smart-Hospital-Management-System)

## Project Status

This project is currently under development. Additional improvements, features, and testing will be added as development continues.