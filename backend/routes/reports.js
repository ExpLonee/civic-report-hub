import express from 'express';
import fileUpload from 'express-fileupload';
import path from 'path';
import fs from 'fs';
import db from '../db.js';
import auth from '../middleware/auth.js';
import { classifyReport } from '../services/classifier.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

router.use(fileUpload({
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    abortOnLimit: true
}));

router.post('/', auth, async (req, res) => {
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

        if (req.files && req.files.image) {
            const file = req.files.image;
            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!allowedTypes.includes(file.mimetype)) {
                return res.status(400).json({ error: 'Only images (JPEG, PNG, WEBP) are allowed' });
            }

            const dir = path.join(__dirname, '..', 'uploads');
            if (!fs.existsSync(dir)) fs.mkdirSync(dir);

            const filename = Date.now() + path.extname(file.name);
            const uploadPath = path.join(dir, filename);
            await file.mv(uploadPath);

            imageUrl = `/uploads/${filename}`;
            base64Image = file.data.toString('base64');
            mimeType = file.mimetype;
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

export default router;
