"use client";

import {
  AssistantRuntimeProvider,
  type AppendMessage,
  type ThreadMessageLike,
  useExternalStoreRuntime,
} from "@assistant-ui/react";
import { useMemo, useState } from "react";
import type { Empleado } from "./login-screen";

const convertMessage = (message: ThreadMessageLike) => message;

function extractText(content: AppendMessage["content"]): string {
  return content
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("")
    .trim();
}

export function YokoRuntimeProvider({
  empleado,
  children,
}: {
  empleado: Empleado;
  children: React.ReactNode;
}) {
  const sessionId = useMemo(
    () => `${empleado.dni}-${Date.now()}`,
    [empleado.dni],
  );

  const greeting: ThreadMessageLike = useMemo(
    () => ({
      role: "assistant",
      content: [
        {
          type: "text",
          text: `¡Hola${empleado.nombre ? `, ${empleado.nombre}` : ""}! Soy Yoko, tu asistente personal de IA. ¿En qué puedo ayudarte hoy?`,
        },
      ],
    }),
    [empleado.nombre],
  );

  const [messages, setMessages] = useState<readonly ThreadMessageLike[]>([
    greeting,
  ]);
  const [isRunning, setIsRunning] = useState(false);

  const onNew = async (message: AppendMessage) => {
    const userText = extractText(message.content);
    if (!userText) return;

    const userMessage: ThreadMessageLike = {
      role: "user",
      content: [{ type: "text", text: userText }],
    };
    setMessages((prev) => [...prev, userMessage]);

    setIsRunning(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          has_attachment: false,
          session_id: sessionId,
          dni: empleado.dni,
          nombre: empleado.nombre,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        response?: string;
        error?: string;
      };

      const replyText = res.ok
        ? (data.response ?? "")
        : (data.error ??
          "Lo siento, hubo un problema al conectar con el servidor.");

      const assistantMessage: ThreadMessageLike = {
        role: "assistant",
        content: [{ type: "text", text: replyText }],
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const assistantMessage: ThreadMessageLike = {
        role: "assistant",
        content: [
          {
            type: "text",
            text: "Lo siento, hubo un problema al conectar con el servidor.",
          },
        ],
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setIsRunning(false);
    }
  };

  const runtime = useExternalStoreRuntime<ThreadMessageLike>({
    messages,
    setMessages,
    onNew,
    convertMessage,
    isRunning,
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      {children}
    </AssistantRuntimeProvider>
  );
}
