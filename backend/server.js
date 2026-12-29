const express = require("express");
const app = express();
app.use(express.json());          // lets the server read data sent to it

const donations = [];             // a notebook for donations

app.get("/", (req, res) => {
  res.send("Welcome to GoodBite");
});

app.get("/donations", (req, res) => {   // show the list
  res.json(donations);
});

app.post("/donations", (req, res) => {  // add to the list
  donations.push(req.body);
  res.json(req.body);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});