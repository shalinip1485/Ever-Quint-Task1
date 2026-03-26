import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import BoardView from "@/components/board/BoardView";
import { useTaskStore } from "@/store/taskStore";

function renderBoard() {
  return render(
    <BrowserRouter>
      <BoardView />
    </BrowserRouter>
  );
}

describe("BoardView", () => {
  beforeEach(() => {
    localStorage.clear();
    useTaskStore.setState({
      tasks: [],
      migrated: false,
      initialized: false,
    });
  });

  it("shows empty state when no tasks exist", () => {
    renderBoard();
    expect(screen.getByText("No tasks yet")).toBeInTheDocument();
  });

  it("creates a task and displays it on the board", async () => {
    renderBoard();

    fireEvent.click(screen.getByText("Create Task"));

    const titleInput = screen.getByLabelText("Title *");
    fireEvent.change(titleInput, { target: { value: "My new task" } });

    const createBtn = screen.getByRole("button", { name: "Create Task" });
    fireEvent.click(createBtn);

    await waitFor(() => {
      expect(screen.getByText("My new task")).toBeInTheDocument();
    });
  });

  it("validates that title is required", async () => {
    renderBoard();

    fireEvent.click(screen.getByText("Create Task"));

    // Try to save without title
    const createBtn = screen.getByRole("button", { name: "Create Task" });
    fireEvent.click(createBtn);

    await waitFor(() => {
      expect(screen.getByText("Title is required")).toBeInTheDocument();
    });
  });

  it("filters tasks by search", async () => {
    // Pre-populate store
    useTaskStore.getState().init();
    useTaskStore.getState().addTask({
      title: "Fix login bug",
      description: "Users can't log in",
      status: "backlog",
      priority: "high",
      assignee: "Alice",
      tags: [],
    });
    useTaskStore.getState().addTask({
      title: "Add dashboard",
      description: "New dashboard page",
      status: "in-progress",
      priority: "medium",
      assignee: "Bob",
      tags: [],
    });

    renderBoard();

    expect(screen.getByText("Fix login bug")).toBeInTheDocument();
    expect(screen.getByText("Add dashboard")).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText("Search tasks…");
    fireEvent.change(searchInput, { target: { value: "login" } });

    await waitFor(() => {
      expect(screen.getByText("Fix login bug")).toBeInTheDocument();
      expect(screen.queryByText("Add dashboard")).not.toBeInTheDocument();
    });
  });
});
