export interface Prompt {
  id: string;
  name: string;
  displayName?: string;
  originalName?: string;
  gatewayId?: string | null;
  gatewaySlug?: string | null;
}

export type PromptsResponse = Prompt[] | { prompts?: Prompt[] };

export interface PromptGroup {
  id: string;
  name: string;
  prompts: string[];
}
