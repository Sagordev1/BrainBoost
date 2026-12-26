
import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { AuthProvider, useAuth } from "../AuthContext";
import api from "../../api";

vi.mock("../../api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

function TestComponent() {
  const { user, loading, logout } = useAuth();

  return (
    <div>
      <p data-testid="loading">{String(loading)}</p>
      <p data-testid="username">{user?.username || "No User"}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe("AuthContext Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("should load logged-in user from backend", async () => {
    api.get.mockResolvedValue({
      data: {
        loggedIn: true,
        user: {
          username: "student1",
          role: "student",
        },
      },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("username"))
        .toHaveTextContent("student1");
    });

    expect(screen.getByTestId("loading"))
      .toHaveTextContent("false");
  });

  test("should set user to null when backend says not logged in", async () => {
    api.get.mockResolvedValue({
      data: { loggedIn: false, user: null },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("username"))
        .toHaveTextContent("No User");
    });
  });

  test("should handle authentication request failure", async () => {
    api.get.mockRejectedValue(new Error("Network error"));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("loading"))
        .toHaveTextContent("false");
    });

    expect(screen.getByTestId("username"))
      .toHaveTextContent("No User");
  });

  test("should logout user successfully", async () => {
    api.get.mockResolvedValue({
      data: {
        loggedIn: true,
        user: {
          username: "student1",
          role: "student",
        },
      },
    });

    api.post.mockResolvedValue({ data: { success: true } });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("username"))
        .toHaveTextContent("student1");
    });

    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    await waitFor(() => {
      expect(screen.getByTestId("username"))
        .toHaveTextContent("No User");
    });

    expect(api.post).toHaveBeenCalledWith("/auth/logout");
  });
});
