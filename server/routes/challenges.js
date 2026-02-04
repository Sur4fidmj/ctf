const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const router = express.Router();

// Get all active challenges (public info only)
router.get('/', (req, res) => {
    db.all(
        `SELECT id, title, category, difficulty, points, description, hints, solves, author, created_at 
     FROM challenges WHERE is_active = 1 ORDER BY points ASC`,
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        }
    );
});

// Get single challenge details
router.get('/:id', (req, res) => {
    const { id } = req.params;
    db.get(
        `SELECT id, title, category, difficulty, points, description, hints, file_url, solves, author, created_at 
     FROM challenges WHERE id = ? AND is_active = 1`,
        [id],
        (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!row) return res.status(404).json({ error: 'Challenge not found' });
            res.json(row);
        }
    );
});

// Create new challenge (admin only - simplified for demo)
router.post('/', (req, res) => {
    const { title, category, difficulty, points, description, hints, flag, fileUrl, author } = req.body;

    if (!title || !category || !difficulty || !points || !description || !flag || !author) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // Hash the flag (server-side verification)
    const flagHash = crypto.createHash('sha256').update(flag.trim()).digest('hex');

    const stmt = db.prepare(
        `INSERT INTO challenges (title, category, difficulty, points, description, hints, flag_hash, file_url, author) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    stmt.run(
        title,
        category,
        difficulty,
        points,
        description,
        hints ? JSON.stringify(hints) : null,
        flagHash,
        fileUrl || null,
        author,
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, challengeId: this.lastID });
        }
    );
    stmt.finalize();
});

module.exports = router;
