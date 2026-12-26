const express = require("express");
const mongoose = require("mongoose");
const QuizQuestion = require("../models/QuizQuestion");
const QuizTopic = require("../models/QuizTopic");
const { requireTeacher } = require("../middleware/auth");
const { validateQuestionPayload, KEY_REGEX } = require("../lib/validateQuestion");

const router = express.Router();

// Every route below needs a logged-in user whose role is "teacher" (401 if logged out, 403 for students).
router.use(requireTeacher);

// ---------- Questions ----------

// GET /api/teacher/questions?quizKey=html
router.get("/questions", async (req, res) => {
  const filter = typeof req.query.quizKey === "string" && req.query.quizKey ? { quizKey: req.query.quizKey } : {};
  const questions = await QuizQuestion.find(filter).sort({ quizKey: 1, sortOrder: 1 });
  res.json({ success: true, questions });
});

// POST /api/teacher/questions
router.post("/questions", async (req, res) => {
  const { error, value } = validateQuestionPayload(req.body);
  if (error) return res.status(400).json({ success: false, message: error });

  const count = await QuizQuestion.countDocuments({ quizKey: value.quizKey });
  const created = await QuizQuestion.create({ ...value, sortOrder: count + 1, createdBy: req.user.id });
  res.status(201).json({ success: true, message: "প্রশ্ন যোগ হয়ে গেছে!", question: created });
});

// PUT /api/teacher/questions/:id
router.put("/questions/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid ID." });
  }
  const existing = await QuizQuestion.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: "প্রশ্ন পাওয়া যায়নি।" });

  // merge the new values over the old ones, then validate the whole question again
  const merged = {
    quizKey: existing.quizKey,
    question: existing.question,
    option1: existing.option1,
    option2: existing.option2,
    option3: existing.option3,
    option4: existing.option4,
    correctAnswer: existing.correctAnswer,
    ...Object.fromEntries(Object.entries(req.body || {}).filter(([, v]) => typeof v === "string" && v.trim() !== "")),
  };
  const { error, value } = validateQuestionPayload(merged);
  if (error) return res.status(400).json({ success: false, message: error });

  existing.set(value);
  await existing.save();
  res.json({ success: true, message: "প্রশ্ন আপডেট হয়েছে!", question: existing });
});

// DELETE /api/teacher/questions/:id
router.delete("/questions/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid ID." });
  }
  const deleted = await QuizQuestion.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ success: false, message: "প্রশ্ন পাওয়া যায়নি।" });
  res.json({ success: true, message: "প্রশ্ন মুছে ফেলা হয়েছে!" });
});

// ---------- Topics (the cards on the "Choose a Quiz" page) ----------

// GET /api/teacher/topics
router.get("/topics", async (req, res) => {
  const topics = await QuizTopic.find().sort({ sortOrder: 1, title: 1 });
  res.json({ success: true, topics });
});

// POST /api/teacher/topics
router.post("/topics", async (req, res) => {
  const quizKey = typeof req.body.quizKey === "string" ? req.body.quizKey.trim() : "";
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
  const durationMinutes = parseInt(req.body.durationMinutes, 10) || 10;

  if (!quizKey || !title || !KEY_REGEX.test(quizKey)) {
    return res.status(400).json({ success: false, message: "quizKey আর title সঠিকভাবে দাও।" });
  }
  if (await QuizTopic.exists({ quizKey })) {
    return res.status(409).json({ success: false, message: "এই quizKey আগে থেকেই আছে।" });
  }

  const sortOrder = await QuizTopic.countDocuments();
  const topic = await QuizTopic.create({ quizKey, title, description, durationMinutes, sortOrder });
  res.status(201).json({ success: true, topic });
});

// PUT /api/teacher/topics/:quizKey  (edit title/description/duration or hide it with active:false)
router.put("/topics/:quizKey", async (req, res) => {
  const update = {};
  for (const f of ["title", "description"]) {
    if (typeof req.body[f] === "string") update[f] = req.body[f].trim();
  }
  if (req.body.durationMinutes !== undefined) {
    const d = parseInt(req.body.durationMinutes, 10);
    if (!d || d < 1) return res.status(400).json({ success: false, message: "duration সঠিক নয়।" });
    update.durationMinutes = d;
  }
  if (typeof req.body.active === "boolean") update.active = req.body.active;

  const topic = await QuizTopic.findOneAndUpdate({ quizKey: req.params.quizKey }, update, { returnDocument: "after" });
  if (!topic) return res.status(404).json({ success: false, message: "Topic পাওয়া যায়নি।" });
  res.json({ success: true, topic });
});

module.exports = router;
