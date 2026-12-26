import SiteNav from "@/components/site-nav";
import { WinkfoldAvatar } from "@/components/WinkfoldAvatar";

interface AuthShellProps {
  title: string;
  subtitle: string;
  avatarSeed?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthShell({ title, subtitle, avatarSeed, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: "var(--paper)", color: "var(--ink)" }}>
      <div className="wf-dot-grid" aria-hidden="true" />
      <SiteNav />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="wf-card w-full max-w-md p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            {avatarSeed !== undefined && (
              <div className="mb-4">
                <WinkfoldAvatar name={avatarSeed || "winkfold"} size={58} />
              </div>
            )}
            <h1
              className="text-2xl font-bold tracking-tight"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em", color: "var(--ink)" }}
            >
              {title}
            </h1>
            <p
              className="mt-1.5 text-sm leading-relaxed"
              style={{ fontFamily: "var(--font-sans)", color: "var(--muted-ink)" }}
            >
              {subtitle}
            </p>
          </div>
          {children}
          {footer && (
            <div
              className="mt-6 pt-5 text-center text-sm"
              style={{
                borderTop: "1px solid var(--border)",
                fontFamily: "var(--font-sans)",
                color: "var(--muted-ink)",
              }}
            >
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
