const express = require('express');
const db = require('../db');
const router = express.Router();

// Get scoreboard
router.get('/', (req, res) => {
    db.all(
        `SELECT username, total_score, challenges_solved, last_solve_time 
     FROM scoreboard 
     ORDER BY total_score DESC, last_solve_time ASC 
     LIMIT 100`,
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        }
    );
});

module.exports = router;
