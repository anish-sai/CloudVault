# ☁️ CloudVault

### Your files. Your space. Your cloud.

CloudVault is a full-stack cloud storage web application built with the **MERN stack**. It allows users to securely upload, manage, and organize their images and videos using cloud-based storage.
It also provides a user-friendly dashboard to track storage usage and makes file management simple through an intuitive interface.

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-blue?logo=react" />
  <img src="https://img.shields.io/badge/Node.js-Backend-green?logo=node.js" />
  <img src="https://img.shields.io/badge/Express.js-API-black?logo=express" />
  <img src="https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb" />
  <img src="https://img.shields.io/badge/Cloudinary-Media%20Storage-blue" />
</p>

## 🌐 Live Demo

- **Live Website:** [CloudVault](https://cloud-vault-roan.vercel.app)
- **Source Code:** [GitHub Repository](https://github.com/anishsai59/CloudVault)

## 📸 Project Preview

<p align="center">
  <img src="screenshots/dashboard.png" alt="CloudVault Dashboard" width="850" />
</p>

## ✨ Features

- 🔐 User registration, login, and email OTP verification
- 🔒 JWT authentication with HTTP-only cookies
- 📤 Upload and store images and videos using Cloudinary
- 📁 Create folders and organize files
- 🔄 Move files between folders
- 🗑️ Delete uploaded media
- 📊 Track cloud storage usage
- 📱 Responsive user interface

## 🛠️ Tech Stack

| Frontend | Backend | Database & Services |
|---|---|---|
| React.js | Node.js | MongoDB |
| Vite | Express.js | Redis |
| Tailwind CSS | JWT | Cloudinary |
| Axios | REST API | SMTP Email |

## 📂 Project Structure

```text
CloudVault/
├── frontend/              # React application
├── backend/               # Express backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middlewares/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── utils/
├── screenshots/
│   └── dashboard.png
└── README.md
```

## ⚙️ Run Locally

### 1. Clone the Repository

```bash
git clone https://github.com/anishsai59/CloudVault.git
cd CloudVault
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure your MongoDB, Redis, JWT, Cloudinary, and SMTP credentials.

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Configure your backend API URL in `.env`, then start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite.

## 🎯 About the Project

CloudVault is a personal full-stack development project built to gain practical experience in developing real-world applications. It focuses on authentication, REST API development, cloud media storage, file management, and clean backend architecture.

## 👨‍💻 Developer

**Anish Sai**  
BCSIT Student | Full-Stack MERN Developer

- GitHub: [@anishsai59](https://github.com/anishsai59)
- LinkedIn: [anishsai59](https://linkedin.com/in/anishsai59)

---

<p align="center">
  <b>Built with ❤️ using the MERN Stack</b>
</p>