# StudentHub - Student Management Portal

A comprehensive student management system built with Node.js, Express, and MongoDB.

## Features

- **Admin Panel**: Manage students, faculty, subjects, and timetables
- **Faculty Portal**: Mark attendance, assign marks, view assigned subjects
- **Student Portal**: View attendance, marks, and timetable
- **Bulk Operations**: Import multiple students at once
- **Real-time Data**: Live updates for attendance and marks

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Frontend**: HTML, CSS, JavaScript
- **Authentication**: bcryptjs for password hashing
- **Deployment**: Docker & Docker Compose

## Quick Start

### Local Development

1. **Install MongoDB** (if not using Docker):
   ```bash
   # On macOS
   brew install mongodb-community
   
   # On Ubuntu
   sudo apt install mongodb
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Set Environment Variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your MongoDB connection string
   ```

4. **Start the Application**:
   ```bash
   npm start
   ```

5. **Access the Application**:
   - Open http://localhost:3001
   - Admin login: ID=`admin`, Password=`admin123`

### Docker Deployment

1. **Using Docker Compose** (Recommended):
   ```bash
   docker-compose up -d
   ```

2. **Using Docker only**:
   ```bash
   # Build the image
   docker build -t studenthub .
   
   # Run with external MongoDB
   docker run -p 3001:3001 -e MONGODB_URI=mongodb://your-mongo-host:27017/studenthub studenthub
   ```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/studenthub` |
| `NODE_ENV` | Environment mode | `development` |
| `JWT_SECRET` | Secret key for JWT | `your-secret-key-here` |

## Default Credentials

- **Admin**: ID=`admin`, Password=`admin123`

## API Endpoints

### Authentication
- `POST /login` - User login

### Admin Routes
- `POST /admin/create-user` - Create new user
- `POST /admin/bulk-create-students` - Bulk create students
- `GET /admin/users/:role` - Get users by role
- `POST /admin/add-subject` - Add new subject
- `POST /admin/add-timetable` - Add/update timetable

### Faculty Routes
- `GET /faculty/assigned-subjects` - Get assigned subjects
- `POST /faculty/attendance` - Mark attendance
- `POST /faculty/marks` - Add/update marks

### Student Routes
- `GET /student/:id/attendance` - Get student attendance
- `GET /student/:id/marks` - Get student marks
- `GET /student/:id/timetable` - Get student timetable

## Deployment Options

### 1. Cloud Platforms (Heroku, Railway, Render)
- Set environment variables in platform dashboard
- Connect to MongoDB Atlas for database

### 2. VPS/Server Deployment
- Use Docker Compose for easy setup
- Configure reverse proxy (nginx) for production
- Set up SSL certificates

### 3. MongoDB Atlas Setup
```bash
# Replace local MongoDB URI with Atlas URI
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/studenthub
```

## Production Checklist

- [ ] Change default admin password
- [ ] Set strong JWT_SECRET
- [ ] Use MongoDB Atlas or secure MongoDB instance
- [ ] Configure HTTPS/SSL
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Set up environment-specific configurations

## License

MIT License