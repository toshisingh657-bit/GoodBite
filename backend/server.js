const express = require("express");
const { DatabaseSync } = require("node:sqlite");

const app = express();
app.use(express.json());
app.use(express.static("public"));

const db = new DatabaseSync("donations.db");
db.exec("CREATE TABLE IF NOT EXISTS donations (id INTEGER PRIMARY KEY, food TEXT, quantity INTEGER, place TEXT, safe_until TEXT, status TEXT DEFAULT 'Posted', claimed_by TEXT)");

app.get("/", (req, res) => res.redirect("/donate.html"));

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
  res.send("<h1>GoodBite Impact</h1><p>Donations delivered: " + row.count + "</p><p>Total quantity: " + row.total + "</p><a href='/donate.html'>Back</a>");
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Server running on port " + port));