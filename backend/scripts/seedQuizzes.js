// npm run seed             -> যা নেই শুধু সেটা যোগ করে (বারবার চালালেও duplicate হয় না)
// npm run seed -- --reset  -> এই ৫টা topic-এর প্রশ্ন মুছে নতুন করে ঢোকায়
const QuizTopic = require("../models/QuizTopic");
const QuizQuestion = require("../models/QuizQuestion");
const { topics } = require("../data/quizBanks");

async function seed({ reset = false } = {}) {
  let inserted = 0;

  for (const t of topics) {
    await QuizTopic.updateOne(
      { quizKey: t.quizKey },
      { $set: { title: t.title, description: t.description, durationMinutes: t.durationMinutes, sortOrder: t.sortOrder, active: true } },
      { upsert: true }
    );

    if (reset) await QuizQuestion.deleteMany({ quizKey: t.quizKey });

    for (let i = 0; i < t.questions.length; i++) {
      const q = t.questions[i];
      const r = await QuizQuestion.updateOne(
        { quizKey: t.quizKey, question: q.question },
        { $setOnInsert: { ...q, quizKey: t.quizKey, sortOrder: i + 1 } },
        { upsert: true }
      );
      if (r.upsertedCount) inserted += 1;
    }
  }
  return { topics: topics.length, inserted };
}

module.exports = { seed };

if (require.main === module) {
  const path = require("path");
  require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
  require("dns").setServers(["8.8.8.8"]);
  const mongoose = require("mongoose");
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => seed({ reset: process.argv.includes("--reset") }))
    .then((r) => console.log(`Seeded ${r.topics} topics, inserted ${r.inserted} new questions.`))
    .catch((e) => { console.error(e); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
}