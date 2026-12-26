import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { QuizRunner } from "../QuizFlow";
import api from "../../api";

vi.mock("../../api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const mockQuestions = {
  success: true,
  questions: [
    {
      id: "q1",
      question: "What does HTML stand for?",
      options: [
        "Hyper Text Markup Language",
        "High Text Machine Language",
        "Home Tool Markup Language",
        "Hyperlinks Text Management Language",
      ],
    },
  ],
};

describe("QuizRunner Component Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    api.get.mockResolvedValue({
      data: mockQuestions,
    });
  });

  test("should load quiz questions from backend", async () => {
    render(
      <QuizRunner
        quizKey="html"
        title="HTML Quiz"
        durationMinutes={10}
      />
    );

    expect(
  await screen.findByRole("heading", {
    name: /What does HTML stand for\?/i,
  })
).toBeInTheDocument();

    expect(api.get).toHaveBeenCalledWith("/quiz/questions/html");
  });

  test("should allow user to select an answer", async () => {
    render(
      <QuizRunner
        quizKey="html"
        title="HTML Quiz"
        durationMinutes={10}
      />
    );

    const option = await screen.findByRole("button", {
      name: "Hyper Text Markup Language",
    });

    fireEvent.click(option);

    expect(option).toHaveStyle({ background: "green" });
  });

  test("should submit only selected answers without correctAnswer", async () => {
    api.post.mockResolvedValue({
      data: {
        score: 0,
        total: 1,
      },
    });

    render(
      <QuizRunner
        quizKey="html"
        title="HTML Quiz"
        durationMinutes={10}
      />
    );

    const option = await screen.findByRole("button", {
      name: "High Text Machine Language",
    });

    fireEvent.click(option);

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/quiz/submit", {
        quizKey: "html",
        answers: [
          {
            questionId: "q1",
            selected: "High Text Machine Language",
          },
        ],
      });
    });

    expect(
      await screen.findByText("Your Score : 0 / 1")
    ).toBeInTheDocument();

    const submittedData = api.post.mock.calls[0][1];

    expect(submittedData).not.toHaveProperty("correctAnswer");
    expect(submittedData.answers[0]).not.toHaveProperty("correctAnswer");
  });

  test("should ask confirmation before submitting unanswered questions", async () => {
    api.post.mockResolvedValue({
      data: {
        score: 0,
        total: 1,
      },
    });

    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(
      <QuizRunner
        quizKey="html"
        title="HTML Quiz"
        durationMinutes={10}
      />
    );

   await screen.findByRole("heading", {
  name: /What does HTML stand for\?/i,
});

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(window.confirm).toHaveBeenCalled();

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/quiz/submit", {
        quizKey: "html",
        answers: [],
      });
    });
  });

  test("should display saved result review from backend", async () => {
    api.post.mockResolvedValue({
      data: {
        score: 0,
        total: 1,
      },
    });

    api.get
      .mockResolvedValueOnce({ data: mockQuestions })
      .mockResolvedValueOnce({
        data: {
          attempt: {
            answers: [
              {
                question: "What does HTML stand for?",
                selected: "High Text Machine Language",
                correct: "Hyper Text Markup Language",
                isCorrect: false,
              },
            ],
          },
        },
      });

    render(
      <QuizRunner
        quizKey="html"
        title="HTML Quiz"
        durationMinutes={10}
      />
    );

    fireEvent.click(
      await screen.findByRole("button", {
        name: "High Text Machine Language",
      })
    );

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    await screen.findByText("Your Score : 0 / 1");

    fireEvent.click(screen.getByRole("button", { name: "See Result" }));

    expect(
      await screen.findByText("Correct Answer:")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Hyper Text Markup Language")
    ).toBeInTheDocument();

    expect(api.get).toHaveBeenLastCalledWith("/quiz/attempts/html");
  });
});