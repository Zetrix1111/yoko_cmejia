"use client";

import Image from "next/image";
import { useState } from "react";

export type Empleado = {
  dni: string;
  nombre: string;
  cargo: string;
};

export function LoginScreen({
  onAuthorized,
}: {
  onAuthorized: (e: Empleado) => void;
}) {
  const [dni, setDni] = useState("");
  const [error, setError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleDniChange = (value: string) => {
    setDni(value.replace(/\D/g, "").slice(0, 8));
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dni.length !== 8) {
      setError("Ingresa tu DNI de 8 dígitos.");
      return;
    }

    setIsAuthenticating(true);
    setError("");

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni }),
      });
      if (!res.ok) throw new Error("Error de red");
      const data = (await res.json()) as {
        authorized: boolean;
        nombre?: string;
        cargo?: string;
      };

      if (data.authorized) {
        onAuthorized({
          dni,
          nombre: data.nombre ?? "",
          cargo: data.cargo ?? "",
        });
      } else {
        setError("DNI no autorizado. Contacta al administrador.");
      }
    } catch {
      setError("Error al verificar. Intenta de nuevo.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="animate-yoko-fade w-full max-w-[420px] rounded-[28px] border border-[var(--md-outline)] bg-white px-6 py-14 text-center shadow-[0_4px_20px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.02)] sm:px-10">
        <div className="mx-auto mb-6 flex h-[90px] w-[90px] items-center justify-center overflow-hidden rounded-full bg-white">
          <Image
            src="/logo.png"
            alt="Yoko"
            width={90}
            height={90}
            className="h-full w-full object-cover"
            priority
          />
        </div>

        <h1 className="mb-2 text-[2.2rem] font-bold text-[var(--md-on-surface)]">
          Yoko
        </h1>
        <p className="mb-10 text-base text-[var(--md-on-surface-variant)]">
          Agente de IA · C. Mejía
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            inputMode="numeric"
            value={dni}
            onChange={(e) => handleDniChange(e.target.value)}
            placeholder="Ingresa tu DNI"
            maxLength={8}
            autoFocus
            className="w-full rounded-full border-[1.5px] border-[var(--md-outline-variant)] bg-[var(--md-surface-variant)] px-5 py-3.5 text-base text-[var(--md-on-surface)] outline-none transition-all focus:border-[var(--md-primary)] focus:bg-white focus:ring-2 focus:ring-[color-mix(in_srgb,var(--md-primary)_18%,transparent)]"
          />

          {error && (
            <p className="text-center text-sm text-[var(--md-error)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isAuthenticating || dni.length !== 8}
            className="relative w-full overflow-hidden rounded-full bg-[var(--md-primary)] px-10 py-3.5 text-[1.05rem] font-medium text-white shadow-[0_2px_8px_rgba(197,115,122,0.22)] transition-all hover:bg-[var(--md-primary-hover)] hover:shadow-[0_4px_14px_rgba(197,115,122,0.32)] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[var(--md-surface-variant)] disabled:text-[var(--md-on-surface-variant)] disabled:shadow-none"
          >
            {isAuthenticating ? (
              <span className="flex items-center justify-center gap-1.5">
                <span className="h-1.5 w-1.5 animate-[yoko-bounce_1.2s_infinite_ease-in-out] rounded-full bg-white" />
                <span
                  className="h-1.5 w-1.5 animate-[yoko-bounce_1.2s_infinite_ease-in-out] rounded-full bg-white"
                  style={{ animationDelay: "0.2s" }}
                />
                <span
                  className="h-1.5 w-1.5 animate-[yoko-bounce_1.2s_infinite_ease-in-out] rounded-full bg-white"
                  style={{ animationDelay: "0.4s" }}
                />
              </span>
            ) : (
              "Ingresar"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
