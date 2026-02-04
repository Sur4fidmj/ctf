const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'ctf_platform.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Could not connect to database', err);
    } else {
        console.log('Connected to CTF SQLite database');
    }
});

db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
    username TEXT PRIMARY KEY,
    salt TEXT NOT NULL,
    public_key TEXT NOT NULL,
    encrypted_keychain TEXT NOT NULL,
    role TEXT DEFAULT 'player',
    score INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    // Challenges table
    db.run(`CREATE TABLE IF NOT EXISTS challenges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    points INTEGER NOT NULL,
    description TEXT NOT NULL,
    hints TEXT,
    flag_hash TEXT NOT NULL,
    encrypted_flag TEXT,
    file_url TEXT,
    author TEXT NOT NULL,
    solves INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    // Submissions table
    db.run(`CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    challenge_id INTEGER NOT NULL,
    username TEXT NOT NULL,
    encrypted_flag TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL,
    points_awarded INTEGER DEFAULT 0,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (challenge_id) REFERENCES challenges(id),
    FOREIGN KEY (username) REFERENCES users(username)
  )`);

    // Scoreboard table
    db.run(`CREATE TABLE IF NOT EXISTS scoreboard (
    username TEXT PRIMARY KEY,
    total_score INTEGER DEFAULT 0,
    challenges_solved INTEGER DEFAULT 0,
    last_solve_time DATETIME,
    FOREIGN KEY (username) REFERENCES users(username)
  )`);
});

module.exports = db;
