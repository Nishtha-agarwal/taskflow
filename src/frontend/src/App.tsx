import { Toaster } from "@/components/ui/sonner";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import IndexPage from "./pages/IndexPage";
import LoginPage from "./pages/LoginPage";
import { dashboardRoute } from "./routes/dashboard";
import { tasksRoute } from "./routes/tasks";
import { tasksEditRoute } from "./routes/tasks_.$taskId";
import { tasksNewRoute } from "./routes/tasks_.new";

function RootComponent() {
  const { identity, loginStatus } = useInternetIdentity();

  if (loginStatus === "logging-in") {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="root.loading_state"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-border border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Authenticating...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return <LoginPage />;
  }

  return <Outlet />;
}

export const rootRoute = createRootRoute({ component: RootComponent });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: IndexPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  dashboardRoute,
  tasksRoute,
  tasksNewRoute,
  tasksEditRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="bottom-right" richColors />
    </>
  );
}
