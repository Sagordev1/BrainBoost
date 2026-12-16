const mongoose = require("mongoose");

const loginAttemptSchema = new mongoose.Schema({
  ip: { type: String, required: true, unique: true },
  attempts: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },
});

module.exports = mongoose.model("LoginAttempt", loginAttemptSchema);