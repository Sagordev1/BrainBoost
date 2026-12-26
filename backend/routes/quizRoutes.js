const express = require("express");
const mongoose = require("mongoose");
const QuizQuestion = require("../models/QuizQuestion");
const QuizAttempt = require("../models/QuizAttempt");
const QuizSettings = require("../models/QuizSettings");
const QuizTopic = require("../models/QuizTopic");
const { requireAuth } = require("../middleware/auth");
const { getQuizAccess } = require("../lib/quizAccess");

const router = express.Router();

const NOT_ANSWERED = "উত্তর দেওয়া হয়নি";

// GET /api/quiz/exam-time (public)
router.get("/exam-time", async (req, res) => {
  const settings = await QuizSettings.findOne({ quizKey: "recent_phage" });

  if (!settings || !settings.startTime) {
    return res.json({ locked: true, secondsRemaining: 0, startTime: null, chapter: settings?.activeChapter || "" });
  }

  const secondsRemaining = Math.floor((settings.startTime.getTime() - Date.now()) / 1000);

  res.json({
    locked: secondsRemaining > 0,
    secondsRemaining: Math.max(0, secondsRemaining),
    startTime: settings.startTime,
    chapter: settings.activeChapter || "",
  });
});

// GET /api/quiz/topics - topic card gulo (Step 2 te frontend use korbe)
router.get("/topics", requireAuth, async (req, res) => {
  const [topics, counts, attempts] = await Promise.all([
    QuizTopic.find({ active: true }).sort({ sortOrder: 1, title: 1 }).lean(),
    QuizQuestion.aggregate([{ $group: { _id: "$quizKey", n: { $sum: 1 } } }]),
    QuizAttempt.find({ user: req.user.id }).select("quizKey score totalQuestions").lean(),
  ]);

  const countByKey = Object.fromEntries(counts.map((c) => [c._id, c.n]));
  const attemptByKey = Object.fromEntries(attempts.map((a) => [a.quizKey, a]));

  res.json({
    success: true,
    topics: topics.map((t) => ({
      quizKey: t.quizKey,
      title: t.title,
      description: t.description,
      durationMinutes: t.durationMinutes,
      questionCount: countByKey[t.quizKey] || 0,
      attempt: attemptByKey[t.quizKey]
        ? { score: attemptByKey[t.quizKey].score, totalQuestions: attemptByKey[t.quizKey].totalQuestions }
        : null,
    })),
  });
});

// GET /api/quiz/info/:quizKey - question dekhanor age quiz er info
router.get("/info/:quizKey", requireAuth, async (req, res) => {
  const quizKey = req.params.quizKey;
  const access = await getQuizAccess(quizKey);

  if (!access.ok && !(access.kind === "scheduled" && access.secondsRemaining > 0)) {
    return res.status(access.status).json({ success: false, message: access.message });
  }

  const existing = await QuizAttempt.findOne({ user: req.user.id, quizKey }).lean();
  res.json({
    quizKey,
    title: access.title,
    duration: access.durationMinutes,
    notStartedYet: access.secondsRemaining > 0,
    secondsRemaining: access.secondsRemaining,
    existingAttempt: existing ? { score: existing.score, totalQuestions: existing.totalQuestions } : null,
  });
});

// GET /api/quiz/recent-phage
router.get("/recent-phage", requireAuth, async (req, res) => {
  const settings = await QuizSettings.findOne({ quizKey: "recent_phage" });
  const quizKey = settings?.activeChapter || "chapter1";
  const duration = settings?.durationMinutes || 10;

  const existingAttempt = await QuizAttempt.findOne({ user: req.user.id, quizKey });

  const now = Date.now();
  const startTimestamp = settings?.startTime ? settings.startTime.getTime() : 0;
  const secondsRemaining = Math.floor((startTimestamp - now) / 1000);
  const notStartedYet = secondsRemaining > 0;

  res.json({
    quizKey,
    title: quizKey,
    duration,
    notStartedYet,
    secondsRemaining: Math.max(0, secondsRemaining),
    existingAttempt: existingAttempt
      ? { score: existingAttempt.score, totalQuestions: existingAttempt.totalQuestions }
      : null,
  });
});

// GET /api/quiz/questions/:code
// IMPORTANT: correct answer pathano hoy NA. Grading hoy POST /submit e.
router.get("/questions/:code", requireAuth, async (req, res) => {
  const quizKey = req.params.code || "";

  const access = await getQuizAccess(quizKey);
  if (!access.ok) {
    return res.status(access.status).json({ success: false, message: access.message });
  }

  if (await QuizAttempt.exists({ user: req.user.id, quizKey })) {
    return res.status(409).json({ success: false, message: "You have already given this quiz!" });
  }

  const rows = await QuizQuestion.find({ quizKey }).sort({ sortOrder: 1, _id: 1 }).lean();

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "এই quiz এর কোনো প্রশ্ন পাওয়া যায়নি।" });
  }

  const questions = rows.map((row) => ({
    id: String(row._id),
    question: row.question,
    options: [row.option1, row.option2, row.option3, row.option4],
  }));

  res.json({ success: true, questions });
});

// POST /api/quiz/submit
// Body: { quizKey, answers: [{ questionId, selected }] }
// Server DB er correctAnswer er sathe milay, attempt save kore, shudhu score ferot dey.
router.post("/submit", requireAuth, async (req, res) => {
  const { quizKey, answers } = req.body || {};

  if (typeof quizKey !== "string" || !quizKey) {
    return res.status(400).json({ success: false, message: "quizKey পাওয়া যায়নি।" });
  }
  if (!Array.isArray(answers) || answers.length > 500) {
    return res.status(400).json({ success: false, message: "answers সঠিক format এ নেই।" });
  }

  const access = await getQuizAccess(quizKey);
  if (!access.ok) {
    return res.status(access.status).json({ success: false, message: access.message });
  }

  if (await QuizAttempt.exists({ user: req.user.id, quizKey })) {
    return res.status(409).json({ success: false, message: "This quiz already has given by you" });
  }

  const questions = await QuizQuestion.find({ quizKey }).sort({ sortOrder: 1, _id: 1 }).lean();
  if (questions.length === 0) {
    return res.status(404).json({ success: false, message: "এই quiz এর কোনো প্রশ্ন পাওয়া যায়নি।" });
  }

  // questionId -> selected. Bhul shape/unknown id ignore; prothom answer-i dhorbe
  const selectedById = new Map();
  for (const a of answers) {
    if (!a || typeof a.questionId !== "string" || typeof a.selected !== "string") continue;
    if (!mongoose.isValidObjectId(a.questionId) || selectedById.has(a.questionId)) continue;
    selectedById.set(a.questionId, a.selected);
  }

  let score = 0;
  const graded = questions.map((q) => {
    const selected = selectedById.get(String(q._id)) || "";
    const isCorrect = selected !== "" && selected === q.correctAnswer;
    if (isCorrect) score += 1;
    return {
      question: q.question,
      selected: selected || NOT_ANSWERED,
      correct: q.correctAnswer,
      isCorrect,
    };
  });

  try {
    await QuizAttempt.create({
      user: req.user.id,
      quizKey,
      score,
      totalQuestions: questions.length,
      answers: graded,
    });
  } catch (err) {
    // unique (user, quizKey) index: double/parallel submit
    if (err && err.code === 11000) {
      return res.status(409).json({ success: false, message: "This quiz already has given by you" });
    }
    throw err;
  }

  res.json({ success: true, score, total: questions.length });
});

// Remove correct answers from student-facing attempt responses
const sanitizeAttempt = (attempt) => {
  const data = attempt.toObject();

  return {
    ...data,
    answers: (data.answers || []).map(
      ({ correct, correctAnswer, ...answer }) => answer
    ),
  };
};

// GET /api/quiz/attempts (Dashboard)
router.get("/attempts", requireAuth, async (req, res) => {
  const attempts = await QuizAttempt.find({ user: req.user.id })
    .sort({ submittedAt: -1 });

  res.json({
    success: true,
    attempts: attempts.map(sanitizeAttempt),
  });
});

// GET /api/quiz/attempts/:quizKey (Review)
router.get("/attempts/:quizKey", requireAuth, async (req, res) => {
  const attempt = await QuizAttempt.findOne({
    user: req.user.id,
    quizKey: req.params.quizKey,
  });

  if (!attempt) {
    return res.status(404).json({
      success: false,
      message: "Attempt পাওয়া যায়নি।",
    });
  }

  res.json({
    success: true,
    attempt: sanitizeAttempt(attempt),
  });
});
module.exports = router;