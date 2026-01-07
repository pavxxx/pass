const mongoose = require("mongoose");

const passwordSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  site: String,
  encryptedPassword: String
});

module.exports = mongoose.model("Password", passwordSchema);
