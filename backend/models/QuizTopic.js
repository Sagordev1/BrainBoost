const mongoose = require("mongoose");

const quizTopicSchema = new mongoose.Schema({
  quizKey: { type: String, required: true, unique: true, trim: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "", trim: true },
  durationMinutes: { type: Number, default: 10, min: 1 },
  active: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
});

module.exports = mongoose.model("QuizTopic", quizTopicSchema);