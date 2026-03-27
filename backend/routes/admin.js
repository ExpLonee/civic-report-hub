const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

const router = express.Router();

router.use(auth, role('superadmin'));

router.get('/reports', (req, res) => {
    try {
        const { category, status } = req.query;
        let query = "SELECT * FROM reports WHERE 1=1";
        const params = [];

        if (category) {
            query += " AND category = ?";
            params.push(category);
        }
        if (status) {
            query += " AND status = ?";
            params.push(status);
        }

        query += " ORDER BY created_at DESC";
        const reports = db.prepare(query).all(...params);
        res.json(reports);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch reports" });
    }
});

router.get('/users', (req, res) => {
    try {
        const users = db.prepare("SELECT id, name, email, role, department, created_at FROM users ORDER BY created_at DESC").all();
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

router.post('/users/create-authority', (req, res) => {
    try {
        const { name, email, password, department } = req.body;
        if (!name || !email || !password || !department) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const validDepartments = ['roads', 'water', 'electricity', 'sanitation', 'other'];
        if (!validDepartments.includes(department)) {
            return res.status(400).json({ error: "Invalid department" });
        }

        const check = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
        if (check) return res.status(400).json({ error: "Email already exists" });

        const hash = bcrypt.hashSync(password, 12);
        const st = db.prepare("INSERT INTO users (name, email, password, role, department) VALUES (?, ?, ?, 'authority', ?)");
        const info = st.run(name, email, hash, department);

        res.json({ success: true, user: { id: info.lastInsertRowid, name, email, role: 'authority', department } });
    } catch (err) {
        res.status(500).json({ error: "Failed to create authority" });
    }
});

router.patch('/reports/:id/category', (req, res) => {
    try {
        const { category } = req.body;
        const validCategories = ['roads', 'water', 'electricity', 'sanitation', 'other'];
        if (!validCategories.includes(category)) return res.status(400).json({ error: "Invalid category" });

        db.prepare("UPDATE reports SET category = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(category, req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Failed to override category" });
    }
});

module.exports = router;
