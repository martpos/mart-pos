"use client";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import {
  IconAlertCircle,
  IconArrowUp,
  IconLayoutDashboard,
  IconPlayerPlay,
  IconPlus,
  IconSearch,
  IconTrendingUp,
} from "@tabler/icons-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePOSSession } from "@features/pos";
import { useActiveStoreEnvironment, useStore } from "@features/stores";
import type { AssistantRequestContext } from "../lib/types";

const SUGGESTION_KEYS = [
  "salesToday",
  "topProducts",
  "lowStock",
  "searchProducts",
] as const;

const EMPTY_ACTION_ICONS = {
  salesToday: IconTrendingUp,
  topProducts: IconPlayerPlay,
  lowStock: IconLayoutDashboard,
  searchProducts: IconSearch,
} as const;

function MessageParts({ message }: { message: UIMessage }) {
  const textParts = message.parts.filter((part) => part.type === "text");

  return (
    <div className="flex w-full flex-col gap-3">
      {textParts.map((part, index) => {
        const content = part.text?.trim();
        if (!content && message.role !== "assistant") return null;

        return (
          <Message key={`${message.id}-text-${index}`} from={message.role}>
            <MessageContent
              className={cn(
                message.role === "user"
                  ? "max-w-[78%] rounded-md bg-muted"
                  : "max-w-full px-0 py-0",
              )}
            >
              {message.role === "assistant" ? (
                <MessageResponse>{content || "..."}</MessageResponse>
              ) : (
                <p className="whitespace-pre-wrap text-sm">{content}</p>
              )}
            </MessageContent>
          </Message>
        );
      })}
    </div>
  );
}

function EmptyActionGrid({ onSelect }: { onSelect: (prompt: string) => void }) {
  const { t } = useTranslation("app-ai");

  return (
    <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-3">
      {SUGGESTION_KEYS.map((key) => {
        const Icon = EMPTY_ACTION_ICONS[key];
        return (
          <Button
            key={key}
            type="button"
            variant="outline"
            size="sm"
            className="gap-2 shadow-none bg-transparent"
            onClick={() => onSelect(t(`suggestions.${key}.prompt`))}
          >
            <Icon className="size-4!" />
            {t(`empty.actions.${key}`)}
          </Button>
        );
      })}
    </div>
  );
}

function EmptyComposer({
  input,
  setInput,
  onSubmit,
  disabled,
}: {
  input: string;
  setInput: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation("app-ai");

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col content-center">
      <PromptInput
        onSubmit={(event) => {
          event.preventDefault();
          void onSubmit();
        }}
        className="overflow-visible rounded-lg border p-2 transition-colors duration-200 focus-within:border-ring"
      >
        <PromptInputTextarea
          value={input}
          placeholder={t("composer.placeholder")}
          onChange={(event) => setInput(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void onSubmit();
            }
          }}
        />

        <div className="flex items-center gap-1">
          <div className="flex items-end gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="rounded-md"
              aria-label={t("composer.add")}
              disabled
            >
              <IconPlus size={16} />
            </Button>
          </div>

          <div className="ml-auto flex items-center gap-1">
            <PromptInputSubmit
              status={disabled ? "streaming" : "ready"}
              disabled={disabled || !input.trim()}
              className="rounded-md"
            />
          </div>
        </div>
      </PromptInput>
    </div>
  );
}

function EmptySplash({
  input,
  setInput,
  employeeName,
  onSubmit,
  disabled,
}: {
  input: string;
  setInput: (value: string) => void;
  employeeName?: string | null;
  onSubmit: () => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation("app-ai");

  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center px-4 text-center">
      <div className="flex w-full flex-col gap-4">
        <h1 className="text-balance text-center font-normal tracking-tighter text-[29px] text-foreground sm:text-xl md:text-2xl">
          {t("empty.heroTitle", {
            name: employeeName
              ? employeeName.split(" ")[0]
              : t("empty.defaultName"),
          })}
        </h1>

        <EmptyComposer
          input={input}
          setInput={setInput}
          onSubmit={onSubmit}
          disabled={disabled}
        />

        <EmptyActionGrid onSelect={setInput} />
      </div>
    </div>
  );
}

function ConversationComposer({
  input,
  setInput,
  onSubmit,
  status,
}: {
  input: string;
  setInput: (value: string) => void;
  onSubmit: () => void;
  status: "submitted" | "streaming" | "ready" | "error";
}) {
  const { t } = useTranslation("app-ai");

  return (
    <PromptInput
      onSubmit={(event) => {
        event.preventDefault();
        void onSubmit();
      }}
      className="overflow-visible bg-background z-10 relative rounded-md border p-2 transition-colors duration-200 focus-within:border-ring"
    >
      <PromptInputTextarea
        value={input}
        placeholder={t("composer.placeholder")}
        onChange={(event) => setInput(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            void onSubmit();
          }
        }}
      />

      <div className="flex items-center gap-1">
        <div className="flex items-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="rounded-md"
            aria-label={t("composer.add")}
            disabled
          >
            <IconPlus size={16} />
          </Button>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <PromptInputSubmit
            status={status ? "streaming" : "ready"}
            className="rounded-md"
          />
        </div>
      </div>
    </PromptInput>
  );
}

function AIAssistantChat({ context }: { context: AssistantRequestContext }) {
  const { t } = useTranslation("app-ai");
  const viewportRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [input, setInput] = useState("");

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/ai/chat",
        body: { context },
      }),
    [context],
  );

  const { messages, sendMessage, status, error, setMessages } = useChat({
    transport,
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || messages.length === 0) return;

    viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    const handleNewChat = () => {
      setMessages([]);
      setInput("");
      textareaRef.current?.focus();
    };

    window.addEventListener(
      "martpos:ai-new-chat",
      handleNewChat as EventListener,
    );

    return () => {
      window.removeEventListener(
        "martpos:ai-new-chat",
        handleNewChat as EventListener,
      );
    };
  }, [setMessages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    await sendMessage({ text });
    setInput("");
    textareaRef.current?.focus();
  };

  const hasMessages = messages.length > 0;

  return (
    <div className="relative flex h-[calc(100svh-8.5rem)] flex-col">
      <Conversation viewportRef={viewportRef} className="min-h-0 flex-1">
        <ConversationContent
          className={cn("px-4", hasMessages ? "pb-40 pt-6" : "pb-12 pt-4")}
        >
          {hasMessages ? (
            <div className="mx-auto w-full max-w-3xl space-y-6">
              {messages.map((message) => (
                <MessageParts key={message.id} message={message} />
              ))}
            </div>
          ) : (
            <EmptySplash
              input={input}
              setInput={setInput}
              employeeName={context.employeeName}
              onSubmit={handleSend}
              disabled={status === "streaming"}
            />
          )}
        </ConversationContent>
      </Conversation>

      {hasMessages ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
          <div className="mx-auto w-full max-w-3xl pb-4 pointer-events-auto">
            {error ? (
              <Alert variant="destructive" className="mb-3">
                <IconAlertCircle className="size-4" />
                <AlertTitle>{t("errors.title")}</AlertTitle>
                <AlertDescription>
                  {error.message || t("errors.generic")}
                </AlertDescription>
              </Alert>
            ) : null}

            <ConversationComposer
              input={input}
              setInput={setInput}
              onSubmit={handleSend}
              status={status}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AIAssistantScreen() {
  const { t } = useTranslation("app-ai");
  const { activeStore, _hasHydrated, isLoaded } = useStore();
  const { environment } = useActiveStoreEnvironment(activeStore?.id);
  const { currentEmployee, hasHydrated, isReady } = usePOSSession();

  const context = useMemo<AssistantRequestContext | null>(() => {
    if (!activeStore?.id || !currentEmployee?.id) return null;

    return {
      storeId: activeStore.id,
      storeName: activeStore.name,
      employeeId: currentEmployee.id,
      employeeName: currentEmployee.full_name,
      employeeRole: currentEmployee.role,
      environment,
      currencyCode: activeStore.currency_code,
      timezone: activeStore.timezone,
      locale: activeStore.locale,
    };
  }, [activeStore, currentEmployee, environment]);

  const isHydrating = !_hasHydrated || !isLoaded || !hasHydrated || !isReady;

  return (
    <div className="px-4">
      <div className="mx-auto w-full max-w-5xl">
        {context ? (
          <AIAssistantChat context={context} />
        ) : (
          <div className="flex min-h-[calc(100svh-8.5rem)] items-center justify-center">
            <div className="w-full max-w-md">
              {isHydrating ? (
                <div className="space-y-3">
                  <Skeleton className="h-8 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              ) : (
                <Alert>
                  <IconAlertCircle className="size-4" />
                  <AlertTitle>{t("context.missingTitle")}</AlertTitle>
                  <AlertDescription>
                    {t("context.missingDescription")}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
