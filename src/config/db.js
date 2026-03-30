const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DB_PATH = path.join(__dirname, "..", "..", "data", "vault.json");

// Default database structure
const DEFAULT_DB = {
  users: [],
  passwords: []
};

// Ensure data directory and file exist
function initDB() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
  }
}

// Read the entire database
function readDB() {
  initDB();
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw);
}

// Write the entire database
function writeDB(data) {
  initDB();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Generate a unique ID
function generateId() {
  return crypto.randomBytes(12).toString("hex");
}

module.exports = { readDB, writeDB, generateId };
