require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, "..", "public")));

// API routes
app.use("/auth", require("./routes/auth.routes"));
app.use("/passwords", require("./routes/password.routes"));

// Fallback to index.html for SPA
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`VaultX server running on http://localhost:${PORT}`)
);
