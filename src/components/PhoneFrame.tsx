import type { ReactNode } from 'react';

export default function PhoneFrame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="h-screen w-full flex items-center justify-center bg-app-bg md:py-6">
      <div className="flex flex-col items-center gap-3 h-full w-full md:w-auto md:py-6">
        <div className="relative w-full h-full md:w-[390px] md:flex-1 md:max-h-[844px] md:rounded-[48px] md:bg-ink md:p-3 md:shadow-2xl">
          <div className="hidden md:block absolute left-1/2 top-3 -translate-x-1/2 w-32 h-6 bg-ink rounded-full z-20" aria-hidden />
          <div
            className="relative w-full h-full md:rounded-[36px] overflow-hidden bg-app-bg flex flex-col"
            role="main"
            aria-label={label}
          >
            {children}
          </div>
        </div>
        <span className="hidden md:block font-display text-sm text-navy/60">{label}</span>
      </div>
    </div>
  );
}
