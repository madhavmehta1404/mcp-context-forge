import { EllipsisVertical, MessageSquareCode, Plus } from "lucide-react";
import { useIntl } from "react-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Prompts() {
  const intl = useIntl();

  const promptGroups = [
    {
      id: "gh-repo-tasks",
      nameMessageId: "prompts.group.ghRepoTasks.name",
      prompts: [
        "prompts.group.ghRepoTasks.prompt.workersPromptFull",
        "prompts.group.ghRepoTasks.prompt.datasetDetails",
        "prompts.group.ghRepoTasks.prompt.modelDetails",
        "prompts.group.ghRepoTasks.prompt.paperSummary",
        "prompts.group.ghRepoTasks.prompt.userSummary",
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          {intl.formatMessage({ id: "prompts.title" })}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="group/card transition-colors hover:bg-muted/50">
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
                  <CardTitle className="text-base">
                    {intl.formatMessage({ id: group.nameMessageId })}
                  </CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 transition-opacity group-hover/card:opacity-100"
                  aria-label={intl.formatMessage({ id: "prompts.actions.menu" })}
                >
                  <EllipsisVertical className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {group.prompts.map((promptMessageId) => (
                  <Badge
                    key={promptMessageId}
                    variant="secondary"
                    className="cursor-pointer px-2 py-1 text-xs font-normal transition-colors hover:bg-secondary/80"
                  >
                    {intl.formatMessage({ id: promptMessageId })}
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
