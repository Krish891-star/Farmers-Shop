const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "public"))); // serve index.html etc.

// Path to store users
const usersFile = path.join(__dirname, "users.json");

// Ensure users.json exists
if (!fs.existsSync(usersFile)) {
  fs.writeFileSync(usersFile, JSON.stringify([]));
}

// ------------------ AUTH ------------------

// Home route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Registration handler
app.post("/register", (req, res) => {
  const { name, email, phone, state, farm, message, password } = req.body;

  if (!email || !name) {
    return res.status(400).send("Missing required fields");
  }

  let users = JSON.parse(fs.readFileSync(usersFile));

  // check if user already exists
  if (users.find((u) => u.email === email)) {
    return res.send("User already registered. Please log in.");
  }

  // Save user
  const newUser = { name, email, phone, state, farm, message, password };
  users.push(newUser);
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

  res.send(`
    <h2>Registration successful!</h2>
    <p><a href="/login.html">Click here to login</a></p>
  `);
});

// Login handler
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  let users = JSON.parse(fs.readFileSync(usersFile));

  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) {
    return res.send(`
      <h2>Login failed: Invalid credentials</h2>
      <p><a href="/login.html">Try again</a></p>
    `);
  }

  res.send(`
    <script>
      // Save user data in localStorage
      localStorage.setItem("loggedInUser", '${JSON.stringify(user)}');
      window.location.href = "/dashboard.html";
    </script>
  `);
});

// ------------------ REVIEWS ------------------
let reviews = []; // temporary storage

// Submit a new review
app.post("/api/reviews", (req, res) => {
  const { name, message } = req.body;
  if (!name || !message) {
    return res.status(400).json({ error: "Name and message required" });
  }
  const review = { name, message, date: new Date() };
  reviews.push(review);
  res.json({ success: true, review });
});

// Get all reviews
app.get("/api/reviews", (req, res) => {
  res.json(reviews);
});

// ------------------ START SERVER ------------------
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
