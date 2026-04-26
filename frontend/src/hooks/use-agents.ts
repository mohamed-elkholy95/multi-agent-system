import { useEffect, useState } from "react";

import { apiGet, ApiRequestError } from "@/lib/api";
import type { AgentInfo } from "@/types/api";

export interface UseAgentsResult {
  agents: AgentInfo[];
  loading: boolean;
  error: ApiRequestError | null;
}

/** Fetches the list of agents from `GET /agents` once on mount. */
export function useAgents(): UseAgentsResult {
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<ApiRequestError | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    apiGet<AgentInfo[]>("/agents", controller.signal)
      .then((data) => {
        setAgents(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiRequestError) {
          setError(err);
        } else if (err instanceof Error) {
          setError(new ApiRequestError(0, err.message));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return { agents, loading, error };
}
