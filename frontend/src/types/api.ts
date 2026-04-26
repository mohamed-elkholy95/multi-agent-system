/** Wire types mirroring the FastAPI schemas in `src/multi_agent/app.py`. */

export interface AgentInfo {
  name: string;
  description: string;
}

export interface PipelineRunRequest {
  user_input: string;
  agents: string[];
}

export interface MessageOut {
  id: string;
  role: "user" | "agent";
  content: string;
  agent_name: string;
  created_at: string;
}

export interface PipelineRunResponse {
  user_input: string;
  agent_names: string[];
  messages: MessageOut[];
}

export interface ApiError {
  detail: string;
}
