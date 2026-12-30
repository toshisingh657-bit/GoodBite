const express = require("express");
const { DatabaseSync } = require("node:sqlite");

const app = express();
app.use(express.json());
app.use(express.static("public")); // share files in "public"

const db = new DatabaseSync("donations.db"); // the register file
db.exec("CREATE TABLE IF NOT EXISTS donations (id INTEGER PRIMARY KEY, food TEXT, quantity INTEGER)");

app.get("/", (req, res) => res.send("Welcome to GoodBite"));

app.get("/donations", (req, res) => {
  res.json(db.prepare("SELECT * FROM donations").all()); // read all rows
});

app.post("/donations", (req, res) => {
  const { food, quantity } = req.body || {};
  if (!food || !quantity) return res.status(400).send("food and quantity needed");
  db.prepare("INSERT INTO donations (food, quantity) VALUES (?, ?)").run(food, quantity); // add a row
  res.json({ food, quantity });
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));