import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbLocalPath = process.env.NODE_ENV === 'test' ? ':memory:' : path.join(__dirname, 'reports.db');
const db = new Database(dbLocalPath);

// Create tables
db.exec(`
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'citizen',
    department TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    ai_confidence REAL,
    ai_reasoning TEXT,
    status TEXT DEFAULT 'pending',
    location_text TEXT NOT NULL,
    image_url TEXT,
    assigned_to INTEGER REFERENCES users(id),
    authority_note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

// Seed superadmin if not exists
const adminCheck = db.prepare("SELECT * FROM users WHERE email = ?").get('admin@civic.gov');
if (!adminCheck) {
    const defaultPassword = bcrypt.hashSync('Admin@123', 12);
    db.prepare(`
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, ?)
    `).run('Super Admin', 'admin@civic.gov', defaultPassword, 'superadmin');
}

export default db;
