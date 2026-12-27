const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./tracker.db");

db.serialize(() => {
  db.run(
    "CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, event_name TEXT, page TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)"
  );
});

app.get("/api/health", (req, res) => {
  res.json({ status: "online" });
});

app.post("/api/event", (req, res) => {
  const eventName = req.body.event_name;
  const page = req.body.page || "";

  if (!eventName) {
    return res.status(400).json({ error: "Event name required" });
  }

  db.run(
    "INSERT INTO events (event_name, page) VALUES (?, ?)",
    [eventName, page],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }

      res.json({ success: true, id: this.lastID });
    }
  );
});

app.get("/api/stats", (req, res) => {
  db.all(
    "SELECT event_name, COUNT(*) AS total FROM events GROUP BY event_name",
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }

      res.json({ stats: rows });
    }
  );
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Tracker running on port " + PORT);
});
