const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const crypto = require('crypto'); // Ensure crypto is imported
const db = require('./db');
const challengesRoute = require('./routes/challenges');
const submissionsRoute = require('./routes/submissions');
const scoreboardRoute = require('./routes/scoreboard');

const app = express();
const PORT = 3001;

// Admin invite code
const ADMIN_INVITE_CODE = process.env.ADMIN_CODE || 'CTF_ADMIN_2026';

app.use(helmet());
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use('/api/challenges', challengesRoute);
app.use('/api/submissions', submissionsRoute);
app.use('/api/scoreboard', scoreboardRoute);

app.get('/', (req, res) => {
    res.send('CTF Platform API - Zero Knowledge Mode');
});

// Registration
app.post('/api/register', async (req, res) => {
    const { username, salt, publicKey, encryptedKeychain, role, inviteCode } = req.body;

    if (!username || !salt || !publicKey || !encryptedKeychain) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    let finalRole = 'player';

    if (role === 'admin') {
        await new Promise(resolve => setTimeout(resolve, 2000)); // Anti-timing attack delay
        const cleanInvite = inviteCode ? inviteCode.trim().toUpperCase() : '';
        if (cleanInvite === ADMIN_INVITE_CODE) {
            finalRole = 'admin';
        } else {
            return res.status(403).json({ error: 'Invalid admin invite code' });
        }
    }

    const stmt = db.prepare('INSERT INTO users (username, salt, public_key, encrypted_keychain, role) VALUES (?, ?, ?, ?, ?)');
    stmt.run(username, salt, publicKey, JSON.stringify(encryptedKeychain), finalRole, function (err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: 'Username already taken' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, role: finalRole });
    });
    stmt.finalize();
});

// Login challenge
app.post('/api/login-challenge', (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: 'Missing username' });

    db.get('SELECT salt, encrypted_keychain, role, score FROM users WHERE username = ?', [username], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'User not found' });

        res.json({
            salt: row.salt,
            encryptedKeychain: JSON.parse(row.encrypted_keychain),
            role: row.role || 'player',
            score: row.score || 0
        });
    });
});

// Get user public key
app.get('/api/keys/:username', (req, res) => {
    const { username } = req.params;
    db.get('SELECT public_key FROM users WHERE username = ?', [username], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'User not found' });
        res.json({ publicKey: row.public_key });
    });
});

app.listen(PORT, () => {
    console.log(`CTF Platform API running on http://localhost:${PORT}`);
});
