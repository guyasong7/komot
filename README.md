# KOMOT — Student Resource Platform

**Make university life easier.**

A comprehensive digital platform for CUIB (Catholic University Institute of Buea) students to access past examination questions, academic resources, student guides, and academic information.

---

## 🎯 Features

### For Students
- 📚 **Past Question Bank** - Browse, search, preview and download examination papers
- 📖 **Digital Library** - Access reference materials and projects
- 📝 **Student Guides** - Step-by-step tutorials for university platforms
- 📢 **Academic Updates** - Announcements, timetables, and important notices
- ✅ **Matricule-Based Authentication** - Login with your CUIB matricule number
- 🔍 **Smart Search** - Find papers by course code, school, year, semester
- 👁️ **PDF Preview** - Preview papers before downloading
- 📤 **Paper Upload** - Submit papers with duplicate checking

### For Administrators
- ✅ **Document Approval System** - Review and approve submitted papers
- 📊 **Dashboard Statistics** - Track uploads, downloads, and activity
- 🏫 **Academic Structure Management** - Manage schools, departments, programmes
- 📄 **Bulk Upload** - Upload multiple papers with metadata
- 🔐 **Student Verification** - Import and verify student matricules
- 📋 **Content Management** - Manage announcements, guides, and resources

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **React Icons**
- **Sonner** (Notifications)

### Backend
- **Django 5.0**
- **Django REST Framework**
- **PostgreSQL**
- **Celery** (Background tasks)
- **Redis** (Caching & queue)

### Infrastructure
- **AWS S3** (Document storage)
- **AWS EC2** (Backend hosting)
- **Vercel** (Frontend deployment)
- **Nginx** (Reverse proxy)
- **Gunicorn** (WSGI server)

---

## 📋 Prerequisites

- **Python 3.12+**
- **Node.js 20+**
- **PostgreSQL 14+**
- **Redis**
- **AWS Account** (for S3)

---

## 🚀 Installation

### 1. Clone Repository

```bash
git clone https://github.com/guyasong7/komot.git
cd komot
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env
# Edit .env with your database credentials and AWS keys

# Run migrations
python manage.py migrate

# Create schools and academic structure
python manage.py seed_schools
python manage.py seed_departments_programmes

# Create admin user
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local
# Edit .env.local with your backend API URL

# Run development server
npm run dev
```

---

## 🗄️ Database Setup

### PostgreSQL

```bash
# Create database
createdb komot_db

# Create user
psql -c "CREATE USER komot_user WITH PASSWORD 'your_password';"
psql -c "GRANT ALL PRIVILEGES ON DATABASE komot_db TO komot_user;"
```

### Redis

```bash
# Install Redis
sudo apt install redis-server

# Start Redis
redis-server
```

---

## 📦 Academic Structure

KOMOT supports the 8 official CUIB schools:

1. School of Agriculture and Natural Resources
2. School of Business
3. School of Engineering
4. School of Information Technology
5. School of Health Sciences
6. School of Arts and Education
7. School of Journalism and Communication
8. School of Law

Each with configurable:
- Departments
- Programmes
- Qualifications (HND, BSc, BTech, MSc, MBA, LLB)
- Academic Levels

---

## 🔐 Authentication

Students authenticate using their **CUIB Matricule Number** and password.

Example matricule format: `24SI-001010`

Registration captures:
- Matricule Number
- Password
- School
- Programme
- Qualification
- Academic Level

---

## 📄 Paper Upload System

### Manual Upload (Students)
1. Click "Upload Paper" button
2. Enter course code (e.g., CS101)
3. System checks for duplicates
4. Upload PDF if no duplicates found
5. Awaits admin approval

### Bulk Upload (Admins)
```bash
python manage.py process_question_papers --path=/path/to/papers
```

Automatically:
- Extracts course codes from filenames
- Detects school from folder structure
- Uploads to S3
- Creates database records
- Sets approval status

---

## 🎨 Design System

### Colors
- **Primary Green:** `#166534`
- **Secondary Green:** `#16A34A`
- **Background:** `#F8FAFC`
- **Text:** `#1E293B`
- **Muted:** `#64748B`

### Typography
- **Font:** Inter
- Clean, modern, minimal design
- Mobile-responsive layouts

---

## 📡 API Endpoints

### Authentication
```
POST /api/accounts/register/      - Register new student
POST /api/accounts/login/         - Login with matricule
POST /api/accounts/logout/        - Logout
POST /api/accounts/password-reset/ - Reset password
```

### Question Bank
```
GET  /api/question-bank/                     - List papers
POST /api/question-bank/submit/              - Submit paper
GET  /api/question-bank/<id>/download/       - Download paper
POST /api/question-bank/check-exists/        - Check duplicates
GET  /api/question-bank/dashboard/stats/     - Dashboard data
```

### Admin
```
GET  /api/question-bank/admin/papers/         - Pending papers
POST /api/question-bank/admin/papers/<id>/approve/ - Approve
POST /api/question-bank/admin/papers/<id>/reject/  - Reject
```

---

## 🚢 Deployment

### Backend (AWS EC2)

```bash
# Install system dependencies
sudo apt update
sudo apt install python3-pip python3-venv postgresql redis-server nginx

# Clone and setup
git clone https://github.com/guyasong7/komot.git
cd komot/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with production values

# Run migrations
python manage.py migrate
python manage.py collectstatic

# Setup Gunicorn service
sudo nano /etc/systemd/system/komot-gunicorn.service

# Setup Nginx
sudo nano /etc/nginx/sites-available/komot

# Start services
sudo systemctl enable komot-gunicorn
sudo systemctl start komot-gunicorn
sudo systemctl restart nginx
```

### Frontend (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel --prod
```

---

## 🔧 Configuration

### Django Settings

Located in `backend/config/settings/`:
- `base.py` - Common settings
- `development.py` - Local development
- `production.py` - Production server

### Environment Variables

See `.env.example` files in both `backend/` and `frontend/` directories.

---

## 📊 Database Models

### Core Models
- `User` - Custom user model (matricule-based)
- `StudentProfile` - Student academic info
- `School` - University schools
- `Department` - School departments
- `Programme` - Academic programmes
- `QuestionPaper` - Examination papers
- `Course` - Course information
- `Announcement` - Academic notices

---

## 🧪 Testing

```bash
# Backend tests
cd backend
python manage.py test

# Frontend tests
cd frontend
npm run test
```

---

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 🐛 Known Issues

- Papers must be uploaded from production server (AWS credentials required)
- Dashboard requires authentication to load
- S3 presigned URLs expire after 1 hour

---

## 📜 License

This project is developed for the Catholic University Institute of Buea (CUIB).

---

## 👥 Team

**CUIB IT Club**  
Catholic University Institute of Buea, Cameroon

---

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Contact CUIB IT Club

---

## 🎓 About CUIB

Catholic University Institute of Buea (CUIB) is a private Catholic university in Buea, Cameroon, offering quality education across multiple disciplines.

**Official Website:** https://cuib-cameroon.org/

---

## ⚡ Quick Start Commands

```bash
# Backend
cd backend && source venv/bin/activate && python manage.py runserver

# Frontend
cd frontend && npm run dev

# Access
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# Admin: http://localhost:8000/admin
```

---

**Made with ❤️ by CUIB IT Club**
