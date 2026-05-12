import type { ReactNode } from "react";

export function MetricCard({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`glass-card min-h-[160px] rounded-[8px] p-4 ${className}`}>
      <div className="theme-faint mb-4 flex items-center gap-1.5 text-sm">
        {icon}
        <span>{title}</span>
      </div>
      {children}
    </section>
  );
}

export function Gauge({
  value,
  label,
  suffix = "°",
}: {
  value: number;
  label?: string;
  suffix?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const degrees = suffix === "°" ? Math.min(360, Math.max(0, value)) : clamped * 3.6;

  return (
    <div
      className="mx-auto grid h-28 w-28 place-items-center rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,.12)]"
      style={{
        background: `conic-gradient(rgba(255,255,255,.66) ${degrees}deg, rgba(255,255,255,.18) 0deg)`,
      }}
    >
      <div className="grid h-20 w-20 place-items-center rounded-full bg-[#182237]/50 text-center shadow-[inset_0_1px_10px_rgba(0,0,0,.2)] backdrop-blur-xl">
        <div>
          <div className="theme-text-strong text-xl font-bold">
            {value}
            {suffix}
          </div>
          {label && <div className="theme-muted text-xs font-semibold">{label}</div>}
        </div>
      </div>
    </div>
  );
}