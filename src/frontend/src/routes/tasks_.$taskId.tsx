import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../App";
import TaskDetailPage from "../pages/TaskDetailPage";

export const tasksEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tasks/$taskId",
  component: TaskEditWrapper,
});

function TaskEditWrapper() {
  const { taskId } = tasksEditRoute.useParams();
  return <TaskDetailPage taskId={taskId} />;
}
