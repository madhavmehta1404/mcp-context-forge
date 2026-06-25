import { EllipsisVertical, MessageSquareCode, Plus } from "lucide-react";
import { useIntl } from "react-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@/hooks/useQuery";
import { useRouter } from "@/router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Prompt, PromptGroup, PromptsResponse } from "@/types/prompts";

export function Prompts() {
  const intl = useIntl();
  const { navigate } = useRouter();
  const {
    data: promptsData,
    error,
    isLoading,
  } = useQuery<PromptsResponse>("/prompts?limit=1000&include_inactive=true");

  const getPromptItems = (data: PromptsResponse): Prompt[] => {
    if (Array.isArray(data)) return data;
    return data?.prompts ?? [];
  };

  const getPromptLabel = (prompt: Prompt): string =>
    prompt.displayName || prompt.originalName || prompt.name;

  const buildPromptGroups = (prompts: Prompt[], localGroupName: string): PromptGroup[] => {
    const groups = new Map<string, PromptGroup>();

    for (const prompt of prompts) {
      const groupName = prompt.gatewaySlug || localGroupName;
      const groupId = prompt.gatewayId || prompt.gatewaySlug || "local-prompts";

      if (!groups.has(groupId)) {
        groups.set(groupId, {
          id: groupId,
          name: groupName,
          prompts: [],
        });
      }

      groups.get(groupId)!.prompts.push(getPromptLabel(prompt));
    }

    return Array.from(groups.values());
  };

  const promptGroups = buildPromptGroups(
    getPromptItems(promptsData ?? []),
    intl.formatMessage({ id: "prompts.group.local.name" }),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          {intl.formatMessage({ id: "prompts.title" })}
        </h1>
      </div>

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="flex items-center justify-center py-8"
        >
          <span className="sr-only">{intl.formatMessage({ id: "prompts.loading" })}</span>
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600 dark:border-gray-700 dark:border-t-blue-400" />
        </div>
      )}

      {error && (
        <div
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20"
          role="alert"
          aria-live="assertive"
        >
          <h3 className="mb-1 font-semibold">
            {intl.formatMessage({ id: "prompts.error.loading" })}
          </h3>
          <p className="text-red-800 dark:text-red-200">{error.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          role="button"
          tabIndex={0}
          aria-label={intl.formatMessage({ id: "prompts.add.title" })}
          className="group/card cursor-pointer transition-colors hover:bg-muted/50"
          onClick={() => navigate("/app/prompts/add")}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              navigate("/app/prompts/add");
            }
          }}
        >
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded bg-tool-add-icon-bg shadow-sm">
                  <Plus className="h-3.5 w-3.5 text-tool-add-icon-fg" />
                </div>
                <CardTitle className="text-base">
                  {intl.formatMessage({ id: "prompts.add.title" })}
                </CardTitle>
              </div>
            </div>
            <CardDescription className="mt-3">
              {intl.formatMessage({ id: "prompts.add.description" })}
            </CardDescription>
          </CardHeader>
        </Card>

        {promptGroups.map((group) => (
          <Card key={group.id} className="group/card transition-colors hover:bg-muted/50">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-green-400">
                    <MessageSquareCode className="h-4 w-4 text-neutral-950" />
                  </div>
                  <CardTitle className="text-base">{group.name}</CardTitle>
                </div>
                {/* TODO: Add edit and delete functionality for these prompt menu options. */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 opacity-0 transition-opacity group-hover/card:opacity-100"
                      aria-label={intl.formatMessage({ id: "prompts.actions.menu" })}
                    >
                      <EllipsisVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      {intl.formatMessage({ id: "common.button.delete" })}
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      {intl.formatMessage({ id: "common.button.edit" })}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {group.prompts.map((prompt) => (
                  <Badge
                    key={prompt}
                    variant="secondary"
                    className="cursor-pointer px-2 py-1 text-xs font-normal transition-colors hover:bg-secondary/80"
                  >
                    {prompt}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
