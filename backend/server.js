const express = require("express");
const { DatabaseSync } = require("node:sqlite");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

const db = new DatabaseSync("donations.db");
db.exec("CREATE TABLE IF NOT EXISTS donations (id INTEGER PRIMARY KEY, food TEXT, quantity INTEGER, place TEXT, safe_until TEXT, status TEXT DEFAULT 'Posted', claimed_by TEXT)");
db.exec("CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY, who TEXT, stars INTEGER, comment TEXT, photo TEXT)");

app.get("/donations", (req, res) => {
  const now = new Date().toISOString();
  res.json(db.prepare("SELECT * FROM donations WHERE safe_until > ? AND status != 'Delivered' ORDER BY safe_until").all(now));
});

app.post("/donations", (req, res) => {
  const { food, quantity, place, safe_until } = req.body || {};
  if (!food || !quantity || !place || !safe_until) return res.status(400).send("all fields needed");
  db.prepare("INSERT INTO donations (food, quantity, place, safe_until) VALUES (?, ?, ?, ?)").run(food, quantity, place, safe_until);
  res.json({ ok: true });
});

app.post("/donations/:id/:status", (req, res) => {
  const { id, status } = req.params;
  if (status === "Claimed") {
    const name = req.body && req.body.name;
    if (!name) return res.status(400).send("name needed");
    db.prepare("UPDATE donations SET status = 'Claimed', claimed_by = ? WHERE id = ? AND status = 'Posted'").run(name, id);
  } else if (status === "Delivered") {
    db.prepare("UPDATE donations SET status = 'Delivered' WHERE id = ? AND status = 'Claimed'").run(id);
  } else {
    return res.status(400).send("bad status");
  }
  res.json({ ok: true });
});

app.get("/impact", (req, res) => {
  const row = db.prepare("SELECT COUNT(*) AS count, TOTAL(quantity) AS total FROM donations WHERE status = 'Delivered'").get();
  res.send("<p>Donations delivered: " + row.count + "</p><p>Total quantity: " + row.total + "</p>");
});

app.get("/reviews", (req, res) => {
  res.json(db.prepare("SELECT * FROM reviews ORDER BY id DESC LIMIT 20").all());
});

app.post("/reviews", (req, res) => {
  const { who, stars, comment, photo } = req.body || {};
  if (!who || !comment || !(stars >= 1 && stars <= 5)) return res.status(400).send("name, stars and review needed");
  if (photo && !String(photo).startsWith("data:image/jpeg;base64,")) return res.status(400).send("bad photo");
  db.prepare("INSERT INTO reviews (who, stars, comment, photo) VALUES (?, ?, ?, ?)").run(who, stars, comment, photo || "");
  res.json({ ok: true });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Server running on port " + port));