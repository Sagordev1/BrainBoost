const KEY_REGEX = /^[a-zA-Z0-9_()-]+$/;

// Validates a question payload from a teacher. Returns { error } or { value }.
function validateQuestionPayload(body = {}, { partial = false } = {}) {
  const str = (v) => (typeof v === "string" ? v.trim() : "");
  const value = {
    quizKey: str(body.quizKey ?? body.chapter),
    question: str(body.question),
    option1: str(body.option1),
    option2: str(body.option2),
    option3: str(body.option3),
    option4: str(body.option4),
    correctAnswer: str(body.correctAnswer ?? body.correct),
  };

  if (!partial) {
    const missing = Object.entries(value).filter(([, v]) => !v).map(([k]) => k);
    if (missing.length) return { error: "সব ফিল্ড পূরণ করো।" };
  }

  if (value.quizKey && !KEY_REGEX.test(value.quizKey)) {
    return { error: "quizKey শুধু অক্ষর, সংখ্যা, _ ( ) - থাকতে পারবে।" };
  }

  const options = [value.option1, value.option2, value.option3, value.option4];
  if (!partial && new Set(options).size !== 4) {
    return { error: "৪টা option আলাদা আলাদা হতে হবে।" };
  }
  if (!partial && !options.includes(value.correctAnswer)) {
    return { error: "সঠিক answer অবশ্যই ৪টা option এর একটার সাথে হুবহু মিলতে হবে।" };
  }

  return { value };
}

module.exports = { validateQuestionPayload, KEY_REGEX };