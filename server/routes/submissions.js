const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const router = express.Router();

// Submit flag
router.post('/', (req, res) => {
    const { challengeId, username, flag } = req.body;

    if (!challengeId || !username || !flag) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if already solved
    db.get(
        'SELECT id FROM submissions WHERE challenge_id = ? AND username = ? AND is_correct = 1',
        [challengeId, username],
        (err, existingSolve) => {
            if (err) return res.status(500).json({ error: err.message });
            if (existingSolve) {
                return res.status(400).json({ error: 'Challenge already solved' });
            }

            // Get challenge details
            db.get('SELECT flag_hash, points FROM challenges WHERE id = ?', [challengeId], (err, challenge) => {
                if (err) return res.status(500).json({ error: err.message });
                if (!challenge) return res.status(404).json({ error: 'Challenge not found' });

                // Verify flag
                const submittedFlagHash = crypto.createHash('sha256').update(flag.trim()).digest('hex');
                const isCorrect = submittedFlagHash === challenge.flag_hash;

                // Record submission
                const stmt = db.prepare(
                    'INSERT INTO submissions (challenge_id, username, encrypted_flag, is_correct, points_awarded) VALUES (?, ?, ?, ?, ?)'
                );

                const pointsAwarded = isCorrect ? challenge.points : 0;

                stmt.run(challengeId, username, flag, isCorrect ? 1 : 0, pointsAwarded, function (err) {
                    if (err) return res.status(500).json({ error: err.message });

                    if (isCorrect) {
                        // Update user score
                        db.run('UPDATE users SET score = score + ? WHERE username = ?', [pointsAwarded, username]);

                        // Update challenge solve count
                        db.run('UPDATE challenges SET solves = solves + 1 WHERE id = ?', [challengeId]);

                        // Update scoreboard
                        db.run(
                            `INSERT INTO scoreboard (username, total_score, challenges_solved, last_solve_time) 
               VALUES (?, ?, 1, datetime('now')) 
               ON CONFLICT(username) DO UPDATE SET 
               total_score = total_score + ?, 
               challenges_solved = challenges_solved + 1,
               last_solve_time = datetime('now')`,
                            [username, pointsAwarded, pointsAwarded]
                        );
                    }

                    res.json({
                        success: true,
                        correct: isCorrect,
                        points: pointsAwarded,
                        message: isCorrect ? 'Correct flag!' : 'Incorrect flag. Try again.'
                    });
                });
                stmt.finalize();
            });
        }
    );
});

// Get user's submissions
router.get('/user/:username', (req, res) => {
    const { username } = req.params;
    db.all(
        `SELECT s.id, s.challenge_id, c.title, s.is_correct, s.points_awarded, s.submitted_at 
     FROM submissions s 
     JOIN challenges c ON s.challenge_id = c.id 
     WHERE s.username = ? 
     ORDER BY s.submitted_at DESC`,
        [username],
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        }
    );
});

module.exports = router;
