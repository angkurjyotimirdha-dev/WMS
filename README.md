# Waste Management System

A full-stack web application for managing waste complaints with user authentication and admin panel.

## Features

- User registration and login
- Submit waste complaints with image uploads
- View and manage complaint status
- Admin dashboard for managing all complaints
- Responsive design

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JWT
- **File Upload:** Multer

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MySQL (via XAMPP or standalone)
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd wms
```

### 2. Setup MySQL Database

1. Start XAMPP and ensure MySQL is running.
2. Open phpMyAdmin (http://localhost/phpmyadmin).
3. Create a new database named `wms`.
4. Run the SQL script from `backend/database.sql` to create tables and insert sample data.

### 3. Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:

Update `.env` file with your database credentials if different.

4. Start the backend server:

```bash
npm run dev
```

The server will run on http://localhost:5000.

### 4. Frontend Setup

1. Open `frontend/index.html` in your browser or serve it with a local server.

For a simple local server, you can use Python:

```bash
cd frontend
python -m http.server 3000
```

Then open http://localhost:3000.

### 5. Usage

1. Register a new user or login with admin credentials (admin@wms.com / admin123).
2. Submit complaints from the dashboard.
3. Admins can view and manage all complaints.

## API Endpoints

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/complaints` - Get complaints (user or all for admin)
- `POST /api/complaints` - Create complaint
- `PUT /api/complaints/:id` - Update complaint
- `DELETE /api/complaints/:id` - Delete complaint

## Project Structure

```
wms/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── complaintController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── models/
│   │   ├── User.js
│   │   └── Complaint.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── complaints.js
│   ├── uploads/
│   ├── .env
│   ├── database.sql
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js
│   │   └── dashboard.js
│   ├── images/
│   ├── index.html
│   └── dashboard.html
├── .gitignore
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## License

This project is licensed under the MIT License.