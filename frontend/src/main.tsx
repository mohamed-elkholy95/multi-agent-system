import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";

import App from "@/App";
import { AgentsRoute } from "@/routes/agents";
import { DashboardRoute } from "@/routes/dashboard";
import { RunPipelineRoute } from "@/routes/run-pipeline";

import "./index.css";

const router = createBrowserRouter([
  {
    path: "/",
    Component: App,
    children: [
      { index: true, Component: DashboardRoute },
      { path: "run", Component: RunPipelineRoute },
      { path: "agents", Component: AgentsRoute },
    ],
  },
]);

const container = document.getElementById("root");
if (!container) {
  throw new Error("#root element missing from index.html");
}
createRoot(container).render(<RouterProvider router={router} />);
