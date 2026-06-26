import { describe, it, expect, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/test-utils";
import { RouterProvider } from "@/router";
import { Prompts } from "./Prompts";
import type { Prompt } from "@/types/prompts";

function createPrompt(overrides: Partial<Prompt> = {}): Prompt {
  return {
    id: "prompt-1",
    name: "prompt-name",
    displayName: "Prompt display name",
    originalName: "prompt_original_name",
    gatewayId: "gateway-1",
    gatewaySlug: "Gateway one",
    ...overrides,
  };
}

function renderPrompts() {
  window.history.pushState({}, "", "/app/prompts");
  return renderWithProviders(
    <RouterProvider>
      <Prompts />
    </RouterProvider>,
  );
}

describe("Prompts", () => {
  beforeEach(() => {
    server.resetHandlers();
  });

  it("renders the add prompts card", async () => {
    server.use(http.get("/prompts", () => HttpResponse.json([])));

    renderPrompts();

    await waitFor(() => {
      expect(screen.getByText("Add prompts")).toBeInTheDocument();
    });

    expect(
      screen.getByText(/Connect a MCP server to load prompts automatically/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "More actions" })).not.toBeInTheDocument();
  });

  it("exposes the add prompts card as a keyboard-accessible button", async () => {
    const user = userEvent.setup();
    server.use(http.get("/prompts", () => HttpResponse.json([])));

    renderPrompts();

    const addPromptsButton = await screen.findByRole("button", { name: "Add prompts" });
    addPromptsButton.focus();

    expect(addPromptsButton).toHaveFocus();

    await user.keyboard("{Enter}");

    expect(window.location.pathname).toBe("/app/prompts/add");
  });

  it("requests prompts and renders each returned prompt as its own card", async () => {
    let requestedUrl: URL | undefined;
    const prompts = [
      createPrompt({ id: "prompt-1", displayName: "Summarize PR" }),
      createPrompt({ id: "prompt-2", name: "draft_release_notes", displayName: undefined }),
      createPrompt({
        id: "prompt-3",
        name: "local_prompt",
        displayName: undefined,
        originalName: undefined,
        gatewayId: null,
        gatewaySlug: null,
      }),
    ];

    server.use(
      http.get("/prompts", ({ request }) => {
        requestedUrl = new URL(request.url);
        return HttpResponse.json(prompts);
      }),
    );

    renderPrompts();

    await screen.findByText("Summarize PR");

    expect(requestedUrl?.searchParams.get("limit")).toBe("1000");
    expect(requestedUrl?.searchParams.get("include_inactive")).toBe("true");
    expect(screen.getByText("Summarize PR")).toBeInTheDocument();
    expect(screen.getByText("prompt_original_name")).toBeInTheDocument();
    expect(screen.getByText("local_prompt")).toBeInTheDocument();
    expect(screen.getAllByText("Gateway one")).toHaveLength(2);
    expect(screen.getByText("Local prompts")).toBeInTheDocument();
  });

  it("renders prompts from wrapped prompt responses", async () => {
    server.use(
      http.get("/prompts", () =>
        HttpResponse.json({
          prompts: [createPrompt({ id: "prompt-1", displayName: "Wrapped prompt" })],
        }),
      ),
    );

    renderPrompts();

    await waitFor(() => {
      expect(screen.getByText("Wrapped prompt")).toBeInTheDocument();
    });
  });

  it("opens the card action menu with translated edit and delete options", async () => {
    // TODO: Add assertions for edit and delete functionality when these prompt menu options are implemented.
    const user = userEvent.setup();
    server.use(http.get("/prompts", () => HttpResponse.json([createPrompt()])));

    renderPrompts();

    const menuButton = await screen.findByRole("button", { name: "More actions" });
    await user.click(menuButton);

    const menu = await screen.findByRole("menu");
    expect(within(menu).getByText("Delete")).toBeInTheDocument();
    expect(within(menu).getByText("Edit")).toBeInTheDocument();
  });

  it("renders loading state", () => {
    server.use(
      http.get("/prompts", async () => {
        await new Promise(() => {});
        return HttpResponse.json([]);
      }),
    );

    renderPrompts();

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Loading prompts, please wait...")).toBeInTheDocument();
  });

  it("renders error state when prompts fail to load", async () => {
    server.use(http.get("/prompts", () => HttpResponse.json({ detail: "Nope" }, { status: 500 })));

    renderPrompts();

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    expect(screen.getByText("Error loading prompts")).toBeInTheDocument();
    expect(screen.getByText("HTTP 500")).toBeInTheDocument();
  });
});
