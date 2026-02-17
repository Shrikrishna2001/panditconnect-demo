const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');

const app = express();
const db = new sqlite3.Database('./database.db');

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

// Create tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS pandits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    ritual TEXT,
    price INTEGER,
    rating REAL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pandit_name TEXT,
    ritual TEXT,
    date TEXT
  )`);

  db.get("SELECT COUNT(*) as count FROM pandits", (err, row) => {
    if (row && row.count === 0) {
      db.run("INSERT INTO pandits (name, ritual, price, rating) VALUES ('Pandit Raghavendra Sharma', 'Satyanarayana Pooja', 3500, 4.8)");
      db.run("INSERT INTO pandits (name, ritual, price, rating) VALUES ('Pandit Venkatesh Bhat', 'Marriage', 8000, 4.6)");
      db.run("INSERT INTO pandits (name, ritual, price, rating) VALUES ('Pandit Suresh Acharya', 'Griha Pravesh', 4000, 4.7)");
    }
  });
});

app.get('/', (req, res) => {
  res.render('index');
});

app.post('/search', (req, res) => {
  const ritual = req.body.ritual;
  db.all("SELECT * FROM pandits WHERE ritual = ?", [ritual], (err, rows) => {
    res.render('results', { pandits: rows || [], ritual: ritual });
  });
});

app.post('/book', (req, res) => {
  const { pandit_name, ritual, date } = req.body;
  db.run("INSERT INTO bookings (pandit_name, ritual, date) VALUES (?, ?, ?)",
    [pandit_name, ritual, date],
    () => {
      res.render('success', { pandit_name, ritual, date });
    });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});