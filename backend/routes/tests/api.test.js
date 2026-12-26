
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "brainboost-test-secret";

const mongoose = require("mongoose");
const os = require("os");
const bcrypt = require("bcryptjs");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../../app");

const User = require("../../models/User");
const QuizTopic = require("../../models/QuizTopic");
const QuizQuestion = require("../../models/QuizQuestion");
const QuizAttempt = require("../../models/QuizAttempt");
const QuizSettings = require("../../models/QuizSettings");

let mongoServer;

async function createUser(username = "teststudent") {
  const password = await bcrypt.hash("test123456", 10);

  return User.create({
    username,
    email: `${username}@example.com`,
    password,
    schoolCollege: "Test College",
    className: "CSE",
  });
}

async function login(username = "teststudent") {
  const agent = request.agent(app);

  await agent
    .post("/api/auth/login")
    .send({ username, password: "test123456" })
    .expect(200);

  return agent;
}

async function createQuiz() {
  await QuizTopic.create({
    quizKey: "test-html",
    title: "Test HTML",
    description: "Testing quiz",
    durationMinutes: 10,
    active: true,
  });

  return QuizQuestion.create({
    quizKey: "test-html",
    question: "What does HTML stand for?",
    option1: "Hyper Text Markup Language",
    option2: "High Text Machine Language",
    option3: "Home Tool Markup Language",
    option4: "Hyperlinks Text Mark Language",
    correctAnswer: "Hyper Text Markup Language",
    sortOrder: 1,
  });
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri(), {
  runtimeAdapters: { os },
});

  await Promise.all([
    User.init(),
    QuizTopic.init(),
    QuizQuestion.init(),
    QuizAttempt.init(),
    QuizSettings.init(),
  ]);
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    QuizTopic.deleteMany({}),
    QuizQuestion.deleteMany({}),
    QuizAttempt.deleteMany({}),
    QuizSettings.deleteMany({}),
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("BrainBoost API Tests", () => {
  test("Signup should create account and set authentication cookie", async () => {
    const agent = request.agent(app);

    const response = await agent
      .post("/api/auth/signup")
      .send({
        username: "newstudent",
        email: "newstudent@example.com",
        password: "test123456",
        schoolCollege: "Test College",
        className: "CSE",
      })
      .expect(200);

    expect(response.body.success).toBe(true);

    const cookies = response.headers["set-cookie"];

    expect(cookies).toBeDefined();
    expect(cookies.join(";")).toContain("HttpOnly");

    const me = await agent
      .get("/api/auth/me")
      .expect(200);

    expect(me.body.loggedIn).toBe(true);
    expect(me.body.user.username).toBe("newstudent");
    expect(me.body.user).not.toHaveProperty("password");
  });

  test("Protected quiz endpoint should reject unauthenticated users", async () => {
    await request(app)
      .get("/api/quiz/topics")
      .expect(401);
  });

  test("Quiz questions should never expose correct answers", async () => {
    await createUser();
    await createQuiz();

    const agent = await login();

    const response = await agent
      .get("/api/quiz/questions/test-html")
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.questions).toHaveLength(1);

    expect(response.body.questions[0])
      .toHaveProperty("question");

    expect(response.body.questions[0])
      .toHaveProperty("options");

    expect(response.body.questions[0])
      .not.toHaveProperty("correctAnswer");
  });

  test("Quiz submission should be graded on the server", async () => {
    const user = await createUser();
    const question = await createQuiz();

    const agent = await login();

    const response = await agent
      .post("/api/quiz/submit")
      .send({
        quizKey: "test-html",
        answers: [
          {
            questionId: String(question._id),
            selected: "Hyper Text Markup Language",
          },
        ],
      })
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      score: 1,
      total: 1,
    });

    const savedAttempt = await QuizAttempt.findOne({
      user: user._id,
      quizKey: "test-html",
    });

    expect(savedAttempt).not.toBeNull();
    expect(savedAttempt.score).toBe(1);
    expect(savedAttempt.totalQuestions).toBe(1);
  });

  test("Duplicate quiz submission should return 409", async () => {
    const question = await createQuiz();
    await createUser();

    const agent = await login();

    const payload = {
      quizKey: "test-html",
      answers: [
        {
          questionId: String(question._id),
          selected: "Hyper Text Markup Language",
        },
      ],
    };

    await agent
      .post("/api/quiz/submit")
      .send(payload)
      .expect(200);

    await agent
      .post("/api/quiz/submit")
      .send(payload)
      .expect(409);
  });

  test("Quiz review should not expose correct answers", async () => {
    const question = await createQuiz();
    await createUser();

    const agent = await login();

    await agent
      .post("/api/quiz/submit")
      .send({
        quizKey: "test-html",
        answers: [
          {
            questionId: String(question._id),
            selected: "Wrong Answer",
          },
        ],
      })
      .expect(200);

    const review = await agent
      .get("/api/quiz/attempts/test-html")
      .expect(200);

    expect(review.body.success).toBe(true);
    expect(review.body.attempt.answers[0])
      .toHaveProperty("isCorrect");

    expect(review.body.attempt.answers[0])
      .not.toHaveProperty("correct");

    expect(review.body.attempt.answers[0])
      .not.toHaveProperty("correctAnswer");
  });

  test("A user should not access another user's quiz attempt", async () => {
    const question = await createQuiz();
    await createUser("studentone");

    const firstAgent = await login("studentone");

    await firstAgent
      .post("/api/quiz/submit")
      .send({
        quizKey: "test-html",
        answers: [
          {
            questionId: String(question._id),
            selected: "Wrong Answer",
          },
        ],
      })
      .expect(200);

    await createUser("studenttwo");

    const secondAgent = await login("studenttwo");

    await secondAgent
      .get("/api/quiz/attempts/test-html")
      .expect(404);
  });
});
