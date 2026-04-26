import { useCallback, useState } from "react";

import { apiPost, ApiRequestError } from "@/lib/api";
import type { PipelineRunRequest, PipelineRunResponse } from "@/types/api";

export interface UseRunPipelineResult {
  run: (request: PipelineRunRequest) => Promise<PipelineRunResponse | null>;
  result: PipelineRunResponse | null;
  loading: boolean;
  error: ApiRequestError | null;
  reset: () => void;
}

/** Drives `POST /pipelines/run`. Exposes loading / error / result state. */
export function useRunPipeline(): UseRunPipelineResult {
  const [result, setResult] = useState<PipelineRunResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ApiRequestError | null>(null);

  const run = useCallback(
    async (request: PipelineRunRequest): Promise<PipelineRunResponse | null> => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiPost<PipelineRunResponse, PipelineRunRequest>(
          "/pipelines/run",
          request,
        );
        setResult(response);
        return response;
      } catch (err: unknown) {
        if (err instanceof ApiRequestError) {
          setError(err);
        } else if (err instanceof Error) {
          setError(new ApiRequestError(0, err.message));
        }
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const reset = useCallback((): void => {
    setResult(null);
    setError(null);
  }, []);

  return { run, result, loading, error, reset };
}
