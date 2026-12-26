
import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../ProtectedRoute";

vi.mock("../../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from "../../context/AuthContext";

describe("ProtectedRoute Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("should show nothing while authentication is loading", () => {
    useAuth.mockReturnValue({
      user: null,
      loading: true,
    });

    const { container } = render(
      <MemoryRouter>
        <ProtectedRoute>
          <h1>Dashboard</h1>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(container).toBeEmptyDOMElement();
  });

  test("should redirect unauthenticated user to account page", () => {
    useAuth.mockReturnValue({
      user: null,
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <h1>Dashboard</h1>
              </ProtectedRoute>
            }
          />
          <Route path="/account" element={<h1>Account Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Account Page" }))
      .toBeInTheDocument();
  });

  test("should allow logged-in student to access protected page", () => {
    useAuth.mockReturnValue({
      user: { username: "student1", role: "student" },
      loading: false,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <h1>Dashboard</h1>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Dashboard" }))
      .toBeInTheDocument();
  });

  test("should redirect student from teacher-only page", () => {
    useAuth.mockReturnValue({
      user: { username: "student1", role: "student" },
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={["/teacher"]}>
        <Routes>
          <Route
            path="/teacher"
            element={
              <ProtectedRoute roles={["teacher"]}>
                <h1>Teacher Dashboard</h1>
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<h1>Home Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Home Page" }))
      .toBeInTheDocument();
  });

  test("should allow teacher to access teacher-only page", () => {
    useAuth.mockReturnValue({
      user: { username: "teacher1", role: "teacher" },
      loading: false,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute roles={["teacher"]}>
          <h1>Teacher Dashboard</h1>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Teacher Dashboard" }))
      .toBeInTheDocument();
  });
});
