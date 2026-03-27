# Civic Report Hub

A complete MVP web application for reporting, automatically categorizing, and managing civic issues with Anthropic AI.

## Prerequisites
- Node.js 18+  (Ensure node and npm are installed in your PATH)
- Anthropic API Key (from console.anthropic.com)

## Setup Instructions

### 1. Start the Backend

Open a terminal, navigate to the `backend` folder, install dependencies, prepare your environment variables, and start the server:

```bash
cd backend
npm install
cp .env.example .env     # Then edit .env to add your ANTHROPIC_API_KEY
node server.js
```
The backend server will run on `http://localhost:3001`. A default SQLite database (`reports.db`) will be automatically created on startup with a seeded superadmin user.

### 2. Start the Frontend

Open another terminal, navigate to the `frontend` folder, install dependencies, and run the development server:

```bash
cd frontend
npm install
npm run dev
```
The frontend application will open at `http://localhost:5173`.

### 3. Usage & Access Details

**Super Admin Login:**
- Email: `admin@civic.gov`
- Password: `Admin@123`

Log in as the superadmin to view all reports and to create **Authority** accounts for the various departments (Roads, Water, Electricity, Sanitation, Other).

**Citizen Users:**
Go to the homepage and sign up for a new account to test submitting a civic issue report. The AI will classify it instantly!

## Architecture Highlights
- **Vite & React** with React Router for fast, client-side routing.
- **Tailwind CSS** for a responsive, modern UI.
- **Node/Express backend** using `better-sqlite3` for an easily portable, robust local database.
- **JWT token authentication** across citizens, authorities, and superadmins.
- **Anthropic AI (`claude-3-5-sonnet`) integration** for automated civic issue categorization, supporting optional base64 image parsing out-of-the-box.
