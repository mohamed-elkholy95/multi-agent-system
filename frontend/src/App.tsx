import { Outlet } from "react-router";

import { Shell } from "@/components/layout/shell";

export default function App(): React.ReactElement {
  return (
    <Shell>
      <Outlet />
    </Shell>
  );
}
