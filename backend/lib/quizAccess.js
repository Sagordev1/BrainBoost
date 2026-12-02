const QuizTopic = require("../models/QuizTopic");
const QuizSettings = require("../models/QuizSettings");

// Ei quizKey ta ekhon deya jabe kina:
//  - published practice topic -> sobsomoy
//  - admin er active chapter (Recent Phage) -> shudhu start time er por
//  - onno kichu -> na
async function getQuizAccess(quizKey) {
  if (typeof quizKey !== "string" || !quizKey) {
    return { ok: false, status: 400, message: "quiz code পাওয়া যায়নি।" };
  }

  const topic = await QuizTopic.findOne({ quizKey, active: true }).lean();
  if (topic) {
    return { ok: true, kind: "topic", title: topic.title, durationMinutes: topic.durationMinutes, secondsRemaining: 0 };
  }

  const settings = await QuizSettings.findOne({ quizKey: "recent_phage" }).lean();
  if (settings && settings.activeChapter && settings.activeChapter === quizKey) {
    const secondsRemaining = settings.startTime
      ? Math.max(0, Math.floor((new Date(settings.startTime).getTime() - Date.now()) / 1000))
      : 0;
    return {
      ok: secondsRemaining === 0,
      status: 403,
      message: "Quiz এখনো শুরু হয়নি।",
      kind: "scheduled",
      title: quizKey,
      durationMinutes: settings.durationMinutes || 10,
      secondsRemaining,
    };
  }

  return { ok: false, status: 404, message: "এই quiz পাওয়া যায়নি।" };
}

module.exports = { getQuizAccess };