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

// Start server function
function startServer(port = 5000) {
  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`VaultX listening on http://localhost:${port}`);
      resolve(server);
    });
  });
}

// Start immediately if executed directly (e.g., via `npm start`)
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  startServer(PORT);
}

module.exports = { startServer, app };
