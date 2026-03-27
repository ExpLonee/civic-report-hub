const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

const router = express.Router();

router.use(auth, role('authority'));

router.get('/reports', (req, res) => {
    try {
        const department = req.user.department;
        const reports = db.prepare("SELECT * FROM reports WHERE category = ? ORDER BY created_at DESC").all(department);
        res.json(reports);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch reports" });
    }
});

router.patch('/reports/:id/status', (req, res) => {
    try {
        const { status, authority_note } = req.body;
        const department = req.user.department;

        const report = db.prepare("SELECT * FROM reports WHERE id = ?").get(req.params.id);
        if (!report) return res.status(404).json({ error: "Not found" });
        if (report.category !== department) return res.status(403).json({ error: "Not your department" });

        const validStatuses = ['pending', 'in_progress', 'resolved', 'rejected'];
        if (!validStatuses.includes(status)) return res.status(400).json({ error: "Invalid status" });

        db.prepare(`
            UPDATE reports SET status = ?, authority_note = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(status, authority_note, req.params.id);

        res.json({ success: true });
    } catch(err) {
        res.status(500).json({ error: "Failed to update status" });
    }
});

router.patch('/reports/:id/assign', (req, res) => {
    try {
        const { assigned_to } = req.body;
        const department = req.user.department;

        const report = db.prepare("SELECT * FROM reports WHERE id = ?").get(req.params.id);
        if (!report) return res.status(404).json({ error: "Not found" });
        if (report.category !== department) return res.status(403).json({ error: "Not your department" });

        db.prepare(`
            UPDATE reports SET assigned_to = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(assigned_to, req.params.id);

        res.json({ success: true });
    } catch(err) {
        res.status(500).json({ error: "Failed to assign" });
    }
});

module.exports = router;
