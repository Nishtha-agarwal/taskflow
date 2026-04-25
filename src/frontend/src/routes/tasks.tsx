import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../App";
import TasksPage from "../pages/TasksPage";

export const tasksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tasks",
  component: TasksPage,
});
