import type { ReactNode } from "react";

export default function StatCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-colors duration-200 hover:border-accent/40">
      <div className="flex items-center gap-2 text-text-muted mb-4">
        {icon}
        <h2 className="text-sm font-medium uppercase tracking-wider">{title}</h2>
      </div>
      {children}
    </div>
  );
}
