const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const auth = require('../middleware/auth');
const { classifyReport } = require('../services/classifier');

const router = express.Router();

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = path.join(__dirname, '..', 'uploads');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir);
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.mimetype)) {
            return cb(new Error('Only images (JPEG, PNG, WEBP) are allowed'));
        }
        cb(null, true);
    }
});

router.post('/', auth, upload.single('image'), async (req, res) => {
    try {
        const { title, description, location_text } = req.body;
        if (!title || !description || !location_text) {
            return res.status(400).json({ error: "Title, description, and location are required" });
        }
        if (description.length < 20) {
            return res.status(400).json({ error: "Description must be at least 20 characters long" });
        }

        let imageUrl = null;
        let base64Image = null;
        let mimeType = null;

        if (req.file) {
            imageUrl = `/uploads/${req.file.filename}`;
            const fileData = fs.readFileSync(req.file.path);
            base64Image = fileData.toString('base64');
            mimeType = req.file.mimetype;
        }

        const classification = await classifyReport(title, description, location_text, base64Image, mimeType);

        const st = db.prepare(`
            INSERT INTO reports (user_id, title, description, category, ai_confidence, ai_reasoning, location_text, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const info = st.run(
            req.user.id, title, description,
            classification.category, classification.confidence, classification.reasoning,
            location_text, imageUrl
        );

        const newReport = db.prepare("SELECT * FROM reports WHERE id = ?").get(info.lastInsertRowid);
        res.json(newReport);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message || "Failed to submit report" });
    }
});

router.get('/mine', auth, (req, res) => {
    try {
        const reports = db.prepare("SELECT * FROM reports WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
        res.json(reports);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch reports" });
    }
});

router.get('/:id', auth, (req, res) => {
    try {
        const report = db.prepare("SELECT * FROM reports WHERE id = ?").get(req.params.id);
        if (!report) {
            return res.status(404).json({ error: "Report not found" });
        }
        
        if (req.user.role === 'citizen' && report.user_id !== req.user.id) {
            return res.status(403).json({ error: "Forbidden" });
        }

        res.json(report);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch report" });
    }
});

module.exports = router;
