"use client";

import { LayoutGrid } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { type Empleado, LoginScreen } from "./login-screen";
import { ModulesSidebar } from "./modules-sidebar";
import { YokoRuntimeProvider } from "./yoko-runtime";
import { YokoThread } from "./yoko-thread";

export function YokoApp() {
  const [empleado, setEmpleado] = useState<Empleado | null>(null);
  const [showMobileModules, setShowMobileModules] = useState(false);

  if (!empleado) {
    return <LoginScreen onAuthorized={setEmpleado} />;
  }

  return (
    <YokoRuntimeProvider empleado={empleado}>
      <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] items-stretch justify-center overflow-hidden">
        <div className="flex h-dvh w-full gap-6 p-4 lg:gap-6 lg:p-4">
          <div className="glass-panel flex h-full flex-1 flex-col overflow-hidden">
            <header className="flex items-center justify-between border-b border-[var(--md-outline)] px-6 py-5">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white">
                  <Image
                    src="/logo.png"
                    alt="Yoko"
                    width={48}
                    height={48}
                    className="h-full w-full object-cover"
                    priority
                  />
                </div>
                <div>
                  <h1 className="text-lg font-semibold tracking-wide text-[var(--md-on-surface)]">
                    Yoko
                  </h1>
                  <p className="flex items-center gap-1.5 text-sm text-[var(--md-success)]">
                    <span className="block h-2 w-2 rounded-full bg-[var(--md-success)]" />
                    En línea
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowMobileModules(true)}
                className="rounded-full p-2 text-[var(--md-on-surface-variant)] hover:bg-[var(--md-state-hover)] hover:text-[var(--md-on-surface)] lg:hidden"
                aria-label="Mostrar módulos"
              >
                <LayoutGrid size={20} />
              </button>
            </header>

            <div className="flex-1 overflow-hidden">
              <YokoThread />
            </div>
          </div>

          {/* Sidebar desktop */}
          <div className="hidden lg:block">
            <ModulesSidebar />
          </div>

          {/* Sidebar móvil */}
          {showMobileModules && (
            <div className="fixed inset-0 z-50 bg-[rgba(253,251,247,0.95)] p-6 backdrop-blur-xl lg:hidden">
              <ModulesSidebar onClose={() => setShowMobileModules(false)} />
            </div>
          )}
        </div>
      </div>
    </YokoRuntimeProvider>
  );
}
