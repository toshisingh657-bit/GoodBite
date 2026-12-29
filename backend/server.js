const express = require("express"); // bring in the toolkit
const app = express();              // build the counter

app.get("/", (req, res) => {        // when someone visits the home page
  res.send("Welcome to GoodBite");  // serve this reply
});

app.listen(3000, () => {            // open at door number 3000
  console.log("Server running at http://localhost:3000");
});