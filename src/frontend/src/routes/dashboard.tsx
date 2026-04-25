import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../App";
import DashboardPage from "../pages/DashboardPage";

export const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});
