import VocalizeLogo from "@/components/VocalizeLogo";

export default function CompanionsLoading() {
  return (
    <main
      className="fixed inset-0 z-[100] m-0 flex h-dvh w-screen max-w-none items-center justify-center px-0 pt-0 bg-background"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="flex items-center justify-center">
        <div
          className="animate-logo-breathe"
          role="status"
          aria-label="Loading companions"
        >
          <VocalizeLogo width={272} priority />
        </div>
      </div>
      <style>{`
        @keyframes logo-breathe {
          0%, 100% { transform: scale(0.9); }
          50% { transform: scale(1.1); }
        }

        .animate-logo-breathe {
          animation: logo-breathe 1.4s ease-in-out infinite;
        }
      `}</style>
    </main>
  );
}
