const mongoose = require("mongoose");

const quizQuestionSchema = new mongoose.Schema({
  quizKey: { type: String, required: true, index: true },
  question: { type: String, required: true },
  option1: { type: String, required: true },
  option2: { type: String, required: true },
  option3: { type: String, required: true },
  option4: { type: String, required: true },
  correctAnswer: { type: String, required: true },

  sortOrder: { type: Number, default: 0 },
  // which teacher added it (null for seeded questions)
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
});

module.exports = mongoose.model("QuizQuestion", quizQuestionSchema);