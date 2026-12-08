import type { ReactNode } from "react";

/** Do's and don'ts, side by side on wide screens. For docs pages only. */
export function Rules({ children }: { children: ReactNode }) {
  return <div className="my-6 grid gap-4 md:grid-cols-2">{children}</div>;
}

function Rule({ kind, example, children }: { kind: "do" | "dont"; example?: ReactNode; children: ReactNode }) {
  const isDo = kind === "do";
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-ink/10 bg-white font-sans text-ink">
      {example && <div className="flex flex-wrap items-center gap-3 bg-cream p-5">{example}</div>}
      <div className={`border-t-4 p-4 ${isDo ? "border-teal" : "border-coral"}`}>
        <p className="pb-1 font-semibold">{isDo ? "Do" : "Don't"}</p>
        <div className="text-base">{children}</div>
      </div>
    </div>
  );
}

export const Do = (props: { example?: ReactNode; children: ReactNode }) => <Rule kind="do" {...props} />;
export const Dont = (props: { example?: ReactNode; children: ReactNode }) => <Rule kind="dont" {...props} />;

/** A color chip with its name, value and job. */
export function Swatch({ name, value, use, ink = true }: { name: string; value: string; use: string; ink?: boolean }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-ink/10 bg-white font-sans text-ink">
      <div className={`flex h-24 items-end p-3 font-semibold ${ink ? "text-ink" : "text-white"}`} style={{ background: value }}>
        Aa
      </div>
      <div className="p-3">
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-ink/70 tabular-nums">{value}</p>
        <p className="pt-1 text-sm">{use}</p>
      </div>
    </div>
  );
}
