"use client";

import { CheckSquare, CreditCard, ShieldAlert, Wallet, X } from "lucide-react";

type Module = {
  name: string;
  icon: React.ReactNode;
  iconBg: string;
  href?: string;
  badge?: string;
};

const MODULES: Module[] = [
  {
    name: "Módulo aprobaciones",
    icon: <CheckSquare size={20} />,
    iconBg: "linear-gradient(135deg, #FF80AB, #F50057)",
    badge: "Nuevo",
  },
  {
    name: "Alerta segura",
    icon: <ShieldAlert size={20} />,
    iconBg: "linear-gradient(135deg, #FFAB91, #FF5722)",
  },
  {
    name: "Añadir cuenta bancaria",
    icon: <CreditCard size={20} />,
    iconBg: "linear-gradient(135deg, #81D4FA, #0288D1)",
    href: "https://airtable.com/app9s5KuEvlAlZJgl/pagCkSqpB7QdLr6Ja/form",
  },
  {
    name: "Seguimiento caja chica",
    icon: <Wallet size={20} />,
    iconBg: "linear-gradient(135deg, #A5D6A7, #388E3C)",
  },
];

export function ModulesSidebar({ onClose }: { onClose?: () => void }) {
  return (
    <aside className="animate-yoko-slide flex h-full w-full flex-col lg:w-[320px]">
      <div className="flex items-center justify-between px-2 pb-5">
        <div>
          <h2 className="mb-1 text-2xl font-bold text-[var(--md-on-surface)]">
            Módulos
          </h2>
          <p className="text-sm font-medium tracking-wide text-[var(--md-on-surface-variant)]">
            Próximamente
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[var(--md-on-surface-variant)] hover:bg-[var(--md-state-hover)] hover:text-[var(--md-on-surface)] lg:hidden"
            aria-label="Cerrar módulos"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-1">
        {MODULES.map((m) => {
          const Wrapper = m.href ? "a" : "div";
          const wrapperProps = m.href
            ? { href: m.href, target: "_blank", rel: "noopener noreferrer" }
            : {};
          return (
            <Wrapper
              key={m.name}
              {...wrapperProps}
              className="group flex cursor-pointer items-center gap-[1.15rem] rounded-[20px] border border-white/30 bg-white/45 p-[1.15rem] text-inherit no-underline shadow-[0_4px_6px_rgba(0,0,0,0.02)] backdrop-blur-md transition-all duration-[400ms] hover:-translate-x-1.5 hover:scale-[1.02] hover:border-[var(--md-primary)] hover:bg-white/70 hover:shadow-[0_10px_25px_rgba(0,0,0,0.05)]"
              style={{
                transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)",
              }}
            >
              <div
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl text-white shadow-[0_4px_12px_rgba(0,0,0,0.1)]"
                style={{ background: m.iconBg }}
              >
                {m.icon}
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                <h3 className="text-base font-semibold leading-tight text-[var(--md-on-surface)]">
                  {m.name}
                </h3>
                {m.badge && (
                  <span className="w-fit rounded-full bg-[var(--md-primary-container)] px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-[var(--md-on-primary-container)]">
                    {m.badge}
                  </span>
                )}
              </div>
            </Wrapper>
          );
        })}
      </div>

      <div className="mt-auto rounded-[20px] border border-dashed border-[var(--md-outline-variant)] bg-white/20 p-5 text-center text-sm text-[var(--md-on-surface-variant)]">
        Más funciones en desarrollo...
      </div>
    </aside>
  );
}
