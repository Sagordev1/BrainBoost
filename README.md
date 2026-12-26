# 🧠 BrainBoost

### Learn. Practice. Improve. 🚀

**An Online Quiz Management System**

BrainBoost is a full-stack web application designed to make learning interactive and effective through online quizzes. Users can explore topics, participate in timed MCQ tests, track their performance, and review previous attempts. The platform also provides administrative and teacher-side functionality for managing quiz content.

<p align="center">

**Live Demo:** https://brain-boost-nu.vercel.app

**GitHub:** https://github.com/Sagordev1/BrainBoost

</p>

---

## ✨ Key Features

- 🔐 **Authentication System** — Secure user registration and login.
- 🧠 **Interactive Quizzes** — Practice different programming and academic topics.
- ⏱️ **Timed Assessments** — Complete quizzes within a specified time.
- 📊 **Performance Tracking** — View scores and previous quiz attempts.
- 📝 **Quiz Review** — Review submitted answers and results.
- 🛡️ **Protected Routes** — Restrict access to authenticated users.
- 👨‍🏫 **Teacher Management** — Manage quiz topics and questions.
- ⚙️ **Admin Dashboard** — Manage application content and settings.
- 🔒 **Server-side Grading** — Correct answers are evaluated on the backend rather than exposed to the quiz client.
- 📱 **Responsive UI** — Designed for different screen sizes.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 18 | Frontend UI |
| Vite 5 | Frontend development and build |
| React Router | Client-side routing |
| Axios | API communication |
| CSS | Styling and responsive design |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Jest & Supertest | Backend testing |
| Vitest | Frontend testing |
| React Testing Library | UI component testing |
| Git & GitHub | Version control |

## 📂 Project Structure

```text
BrainBoost/
│
├── backend/
│   ├── config/             # Database configuration
│   ├── middleware/         # Authentication middleware
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── scripts/            # Utility scripts
│   ├── routes/tests/       # Backend API tests
│   ├── app.js              # Express application
│   ├── server.js           # Backend entry point
│   ├── jest.config.js      # Jest configuration
│   └── package.json
│
├── frontend/
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # Authentication context
│   │   ├── pages/          # Application pages
│   │   ├── test/           # Test setup
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

Follow these instructions to run BrainBoost locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm
- [MongoDB Atlas](https://www.mongodb.com/atlas) account or a local MongoDB installation
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sagordev1/BrainBoost.git
cd BrainBoost
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create your environment file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Open `backend/.env` and configure your own environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret
ADMIN_JWT_SECRET=your_admin_jwt_secret
ADMIN_PASSWORD_HASH=your_admin_password_hash
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Replace the placeholder values with your actual configuration. Never commit your `.env` file or share database credentials.

Start the backend:

```bash
npm run dev
```

Backend API:

`http://localhost:5000`

### 3. Frontend Setup

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend application:

`http://localhost:5173`

The frontend communicates with the backend API running on port 5000.

## 🧪 Automated Testing

BrainBoost includes automated tests for both backend APIs and frontend components.

### Backend Tests

From the `backend` directory:

```bash
npm test
```

Testing tools:
- Jest
- Supertest
- MongoDB Memory Server

Backend tests cover authentication, protected routes, quiz security, server-side grading, duplicate submissions, and quiz attempt access control.

### Frontend Tests

From the `frontend` directory:

```bash
npm test
```

Testing tools:
- Vitest
- React Testing Library
- Jest DOM
- User Event

Frontend tests cover authentication context, protected routes, quiz flow, and quiz runner components.

### Current Test Results

| Test Suite | Passed |
|---|---:|
| Backend | 7 |
| Frontend | 17 |
| **Total** | **24** |

All 24 automated tests passed in the latest local verification.

## 🏗️ Production Build

To generate the frontend production build:

```bash
cd frontend
npm run build
```

To preview the production build:

```bash
npm run preview
```

The production files are generated inside the `frontend/dist` directory.

## 🔒 Security

Security is an important part of BrainBoost.

- Passwords are hashed using bcryptjs.
- Authentication uses JWT-based cookies.
- Protected endpoints require authentication.
- Quiz answers are graded on the server.
- Correct answers are not exposed through student-facing quiz and review responses.
- Duplicate quiz submissions are restricted.
- Environment variables are excluded from version control.

## 🔮 Future Improvements

- More quiz categories and question types.
- Advanced performance analytics.
- Leaderboards and ranking system.
- Improved quiz discovery and filtering.
- Additional automated and integration tests.
- Enhanced deployment and monitoring.

## 👨‍💻 Contributors

- **Sagor Dev**
- **Anto Deb Shuvo**

## 🎓 Academic Project

Developed as an academic project for the Department of Computer Science & Engineering, Metropolitan University, Sylhet, Bangladesh.

---

<p align="center">

### 🧠 BrainBoost

**Learn Better. Think Smarter. Achieve More.**

⭐ If you find this project interesting, consider giving it a star on GitHub!

</p>