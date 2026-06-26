import { EllipsisVertical, MessageSquareCode, Plus } from "lucide-react";
import { useIntl } from "react-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@/hooks/useQuery";
import { useRouter } from "@/router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Prompt, PromptsResponse } from "@/types/prompts";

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

  const getPromptDescription = (prompt: Prompt): string | null => {
    const desc = prompt.description;
    if (!desc || desc.trim() === "" || desc.trim().toLowerCase() === "none") return null;
    return desc;
  };

  const promptItems = getPromptItems(promptsData ?? []);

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
          className="group/card min-h-[140px] cursor-pointer transition-colors hover:bg-muted/50"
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

        {promptItems.map((prompt) => (
          <Card key={prompt.id} className="group/card min-h-[140px] transition-colors hover:bg-muted/50">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-green-400">
                    <MessageSquareCode className="h-4 w-4 text-neutral-950" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="truncate text-base">{getPromptLabel(prompt)}</CardTitle>
                  </div>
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
              {(() => {
                const description = getPromptDescription(prompt);
                if (!description) return null;
                return (
                  <CardDescription className="mt-3 line-clamp-2">
                    {description}
                  </CardDescription>
                );
              })()}
            </CardHeader>
            {(() => {
              const hasTags = (prompt.tags?.length ?? 0) + (prompt.arguments?.length ?? 0) > 0;
              if (!hasTags) return null;
              return (
                <CardContent className="-mt-1">
                  <div className="flex flex-wrap gap-1">
                    {prompt.tags?.map((tag) => (
                      <span
                        key={tag.id}
                        className="inline-flex items-center rounded bg-tool-badge-bg px-1.5 py-1 text-[10px] font-medium leading-none text-tool-badge-fg"
                      >
                        {tag.label}
                      </span>
                    ))}
                    {prompt.arguments?.map((arg) => (
                      <span
                        key={arg.name}
                        className="inline-flex items-center rounded bg-tool-badge-bg px-1.5 py-1 text-[10px] font-medium leading-none text-tool-badge-fg"
                      >
                        {arg.name}
                      </span>
                    ))}
                  </div>
                </CardContent>
              );
            })()}
          </Card>
        ))}
      </div>
    </div>
  );
}
