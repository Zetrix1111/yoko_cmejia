"use client";

import { cn } from "@/lib/utils";
import { MarkdownText } from "@/components/assistant-ui/markdown-text";
import { TooltipIconButton } from "@/components/assistant-ui/tooltip-icon-button";
import {
  ActionBarPrimitive,
  AuiIf,
  ComposerPrimitive,
  ErrorPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  useAuiState,
} from "@assistant-ui/react";
import {
  ArrowDownIcon,
  CheckIcon,
  CopyIcon,
  RefreshCwIcon,
  SquareIcon,
  Send,
} from "lucide-react";
import type { FC } from "react";

export const YokoThread: FC = () => {
  return (
    <ThreadPrimitive.Root
      className="flex h-full flex-col bg-transparent"
      style={
        {
          "--thread-max-width": "44rem",
          "--composer-radius": "9999px",
        } as React.CSSProperties
      }
    >
      <ThreadPrimitive.Viewport
        turnAnchor="top"
        className="relative flex flex-1 flex-col overflow-y-auto scroll-smooth"
      >
        <div className="mx-auto flex w-full max-w-(--thread-max-width) flex-1 flex-col px-4 pt-6">
          <div className="mb-8 flex flex-col gap-y-6 empty:hidden">
            <ThreadPrimitive.Messages>
              {() => <ThreadMessage />}
            </ThreadPrimitive.Messages>
          </div>

          <ThreadPrimitive.ViewportFooter className="sticky bottom-0 mt-auto flex flex-col gap-3 bg-transparent pb-4 pt-2">
            <ThreadScrollToBottom />
            <Composer />
          </ThreadPrimitive.ViewportFooter>
        </div>
      </ThreadPrimitive.Viewport>
    </ThreadPrimitive.Root>
  );
};

const ThreadMessage: FC = () => {
  const role = useAuiState((s) => s.message.role);
  if (role === "user") return <UserMessage />;
  return <AssistantMessage />;
};

const ThreadScrollToBottom: FC = () => {
  return (
    <ThreadPrimitive.ScrollToBottom asChild>
      <TooltipIconButton
        tooltip="Ir al final"
        variant="outline"
        className="absolute -top-12 z-10 self-center rounded-full bg-white p-3 shadow-md disabled:invisible"
      >
        <ArrowDownIcon className="size-4" />
      </TooltipIconButton>
    </ThreadPrimitive.ScrollToBottom>
  );
};

const Composer: FC = () => {
  return (
    <ComposerPrimitive.Root className="relative flex w-full items-end">
      <div className="flex w-full items-center gap-2 rounded-full border border-transparent bg-[var(--md-surface-variant)] p-2 transition-all focus-within:border-[var(--md-primary)] focus-within:bg-white focus-within:ring-2 focus-within:ring-[color-mix(in_srgb,var(--md-primary)_20%,transparent)]">
        <ComposerPrimitive.Input
          placeholder="Escribe tu mensaje a Yoko..."
          className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-3 py-1.5 text-sm text-[var(--md-on-surface)] outline-none placeholder:text-[var(--md-on-surface-variant)]"
          rows={1}
          autoFocus
          aria-label="Mensaje"
        />
        <ComposerAction />
      </div>
    </ComposerPrimitive.Root>
  );
};

const ComposerAction: FC = () => {
  return (
    <>
      <AuiIf condition={(s) => !s.thread.isRunning}>
        <ComposerPrimitive.Send asChild>
          <button
            type="button"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--md-primary)] text-white shadow-[0_2px_6px_rgba(197,115,122,0.3)] transition-all hover:scale-105 hover:bg-[var(--md-primary-hover)] hover:shadow-[0_4px_12px_rgba(197,115,122,0.35)] active:scale-95 disabled:cursor-not-allowed disabled:bg-transparent disabled:text-[var(--md-on-surface-variant)] disabled:shadow-none"
            aria-label="Enviar mensaje"
          >
            <Send className="size-4" />
          </button>
        </ComposerPrimitive.Send>
      </AuiIf>
      <AuiIf condition={(s) => s.thread.isRunning}>
        <ComposerPrimitive.Cancel asChild>
          <button
            type="button"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--md-primary)] text-white"
            aria-label="Detener generación"
          >
            <SquareIcon className="size-3 fill-current" />
          </button>
        </ComposerPrimitive.Cancel>
      </AuiIf>
    </>
  );
};

const MessageError: FC = () => {
  return (
    <MessagePrimitive.Error>
      <ErrorPrimitive.Root className="mt-2 rounded-md border border-[var(--md-error)] bg-[var(--md-error)]/10 p-3 text-sm text-[var(--md-error)]">
        <ErrorPrimitive.Message className="line-clamp-2" />
      </ErrorPrimitive.Root>
    </MessagePrimitive.Error>
  );
};

const AssistantMessage: FC = () => {
  return (
    <MessagePrimitive.Root
      data-role="assistant"
      className="animate-yoko-fade flex max-w-[85%] flex-col gap-1.5"
    >
      <div className="rounded-[20px] rounded-bl-sm border border-[var(--md-outline)] bg-white px-4 py-3 text-[0.95rem] leading-relaxed text-[var(--md-on-surface)] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <MessagePrimitive.Parts>
          {({ part }) => {
            if (part.type === "text") return <MarkdownText />;
            return null;
          }}
        </MessagePrimitive.Parts>
        <MessageError />
      </div>
      <AssistantActionBar />
    </MessagePrimitive.Root>
  );
};

const AssistantActionBar: FC = () => {
  return (
    <ActionBarPrimitive.Root
      hideWhenRunning
      autohide="not-last"
      className="ml-1 flex gap-1 text-[var(--md-on-surface-variant)]"
    >
      <ActionBarPrimitive.Copy asChild>
        <TooltipIconButton tooltip="Copiar">
          <AuiIf condition={(s) => s.message.isCopied}>
            <CheckIcon className="size-3.5" />
          </AuiIf>
          <AuiIf condition={(s) => !s.message.isCopied}>
            <CopyIcon className="size-3.5" />
          </AuiIf>
        </TooltipIconButton>
      </ActionBarPrimitive.Copy>
      <ActionBarPrimitive.Reload asChild>
        <TooltipIconButton tooltip="Reintentar">
          <RefreshCwIcon className="size-3.5" />
        </TooltipIconButton>
      </ActionBarPrimitive.Reload>
    </ActionBarPrimitive.Root>
  );
};

const UserMessage: FC = () => {
  return (
    <MessagePrimitive.Root
      data-role="user"
      className="animate-yoko-fade ml-auto max-w-[85%]"
    >
      <div className={cn(
        "rounded-[20px] rounded-br-sm bg-[var(--md-primary-container)] px-4 py-3 text-[0.95rem] leading-relaxed text-[var(--md-on-primary-container)]",
      )}>
        <MessagePrimitive.Parts />
      </div>
    </MessagePrimitive.Root>
  );
};

