const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const router = express.Router();

router.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ error: "Name, email, and password are required" });
    }

    try {
        const check = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
        if (check) {
            return res.status(400).json({ error: "Email already exists" });
        }

        const hash = bcrypt.hashSync(password, 12);
        const st = db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'citizen')");
        const info = st.run(name, email, hash);

        const token = jwt.sign(
            { id: info.lastInsertRowid, role: 'citizen', email },
            process.env.JWT_SECRET || 'your_super_secret_key_change_this',
            { expiresIn: '1d' }
        );

        res.json({ token, user: { id: info.lastInsertRowid, name, email, role: 'citizen' } });
    } catch (err) {
        res.status(500).json({ error: "Failed to register" });
    }
});

router.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    try {
        const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const valid = bcrypt.compareSync(password, user.password);
        if (!valid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email, department: user.department },
            process.env.JWT_SECRET || 'your_super_secret_key_change_this',
            { expiresIn: '1d' }
        );

        const { password: _, ...userWithoutPass } = user;
        res.json({ token, user: userWithoutPass });
    } catch (err) {
        res.status(500).json({ error: "Failed to login" });
    }
});

module.exports = router;
