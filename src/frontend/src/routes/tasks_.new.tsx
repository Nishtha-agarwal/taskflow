import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../App";
import TaskDetailPage from "../pages/TaskDetailPage";

export const tasksNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tasks/new",
  component: TaskDetailPage,
});
