const express = require("express");
const { DatabaseSync } = require("node:sqlite");

const app = express();
app.use(express.json());
app.use(express.static("public"));

const db = new DatabaseSync("donations.db");
db.exec("CREATE TABLE IF NOT EXISTS donations (id INTEGER PRIMARY KEY, food TEXT, quantity INTEGER, safe_until TEXT, status TEXT DEFAULT 'Posted')");

app.get("/", (req, res) => res.redirect("/donate.html"));

app.get("/donations", (req, res) => {
  const now = new Date().toISOString();
  res.json(db.prepare("SELECT * FROM donations WHERE safe_until > ? ORDER BY safe_until").all(now));
});

app.post("/donations", (req, res) => {
  const { food, quantity, safe_until } = req.body || {};
  if (!food || !quantity || !safe_until) return res.status(400).send("all fields needed");
  db.prepare("INSERT INTO donations (food, quantity, safe_until) VALUES (?, ?, ?)").run(food, quantity, safe_until);
  res.json({ food, quantity, safe_until });
});

// move a donation one step forward
app.post("/donations/:id/:status", (req, res) => {
  const { id, status } = req.params;
  const before = { Claimed: "Posted", Delivered: "Claimed" }[status];
  if (!before) return res.status(400).send("bad status");
  db.prepare("UPDATE donations SET status = ? WHERE id = ? AND status = ?").run(status, id, before);
  res.json({ ok: true });
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));