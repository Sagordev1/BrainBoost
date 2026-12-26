
import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import QuizFlow from "../QuizFlow";
import api from "../../api";

vi.mock("../../api", () => ({
  default: {
    get: vi.fn(),
  },
}));

vi.mock("../Header", () => ({
  default: () => <div>Header</div>,
}));

describe("QuizFlow Component Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("should show already attempted quiz", async () => {
    api.get.mockResolvedValue({
      data: {
        quizKey: "html",
        title: "HTML Quiz",
        duration: 10,
        existingAttempt: {
          score: 8,
          totalQuestions: 10,
        },
      },
    });

    render(
      <MemoryRouter>
        <QuizFlow infoUrl="/quiz/info" />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("You have already given this quiz!")
    ).toBeInTheDocument();

    expect(screen.getByText("Your Score : 8 / 10")).toBeInTheDocument();
  });

  test("should show countdown before quiz starts", async () => {
    api.get.mockResolvedValue({
      data: {
        quizKey: "html",
        title: "HTML Quiz",
        duration: 10,
        notStartedYet: true,
        secondsRemaining: 120,
      },
    });

    render(
      <MemoryRouter>
        <QuizFlow infoUrl="/quiz/info" />
      </MemoryRouter>
    );

    expect(await screen.findByText("Quiz starts in:")).toBeInTheDocument();
    expect(screen.getByText("2m 00s")).toBeInTheDocument();
  });

  test("should show error when quiz loading fails", async () => {
    api.get.mockRejectedValue({
      response: {
        data: {
          message: "Quiz not available",
        },
      },
    });

    render(
      <MemoryRouter>
        <QuizFlow infoUrl="/quiz/info" />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Quiz not available")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Back to Categories" })
    ).toBeInTheDocument();
  });
});
