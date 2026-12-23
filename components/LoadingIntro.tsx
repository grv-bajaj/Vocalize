type LoadingIntroProps = {
  isExiting?: boolean;
  isNavigationIntro?: boolean;
};

export default function LoadingIntro({
  isExiting = false,
  isNavigationIntro = false,
}: LoadingIntroProps) {
  return (
    <div
      data-loading-intro
      data-home-navigation-intro={isNavigationIntro ? "" : undefined}
      className={`fixed inset-0 z-[100] flex h-dvh w-screen items-center justify-center overflow-hidden bg-background px-6 ${
        isNavigationIntro ? "pointer-events-none" : ""
      } ${isExiting ? "intro-screen-exiting" : ""
      }`}
      aria-busy="true"
      aria-live="polite"
    >
      <div className="intro-glow" aria-hidden="true" />
      <div className="intro-content" role="status" aria-label="Preparing your learning space">
        <p className="intro-brand">
          <span className="intro-brand-mark" aria-hidden="true" />
          Vocalize
        </p>
        <h1 className="intro-title">
          <span className="intro-line">Learning,</span>
          <span className="intro-line intro-line-accent">with a voice.</span>
        </h1>
        <p className="intro-caption">Your next great question starts here.</p>
        <div className="intro-progress" aria-hidden="true">
          <span />
        </div>
      </div>
      <style>{`
        .intro-glow {
          position: absolute;
          width: min(72vw, 680px);
          aspect-ratio: 1;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(254, 89, 51, 0.1), transparent 68%);
          filter: blur(12px);
          pointer-events: none;
        }

        .intro-content {
          position: relative;
          width: min(100%, 980px);
          text-align: center;
        }

        .intro-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 28px;
          color: #fe5933;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          opacity: 0;
          animation: intro-fade-in 550ms ease-out 60ms both;
        }

        .intro-brand-mark {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #fe5933;
          box-shadow: 0 0 18px rgba(254, 89, 51, 0.65);
        }

        .intro-title {
          margin: 0;
          font-family: var(--font-bricolage), var(--font-sans), sans-serif;
          font-size: clamp(2.5rem, 8vw, 7rem);
          font-weight: 800;
          letter-spacing: -0.075em;
          line-height: 0.98;
        }

        .intro-line {
          display: block;
          opacity: 0;
          animation: intro-text-rise 760ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .intro-line-accent {
          color: #fe5933;
          animation-delay: 180ms;
        }

        .intro-caption {
          margin: 26px 0 0;
          color: var(--muted-foreground);
          font-size: clamp(0.95rem, 2vw, 1.1rem);
          opacity: 0;
          animation: intro-fade-in 650ms ease-out 520ms both;
        }

        .intro-progress {
          width: 92px;
          height: 2px;
          margin: 38px auto 0;
          overflow: hidden;
          border-radius: 9999px;
          background: color-mix(in srgb, var(--foreground) 12%, transparent);
        }

        .intro-progress span {
          display: block;
          width: 42%;
          height: 100%;
          border-radius: inherit;
          background: #fe5933;
          animation: intro-progress-scan 1.35s ease-in-out infinite;
        }

        .intro-screen-exiting {
          animation: intro-screen-exit 280ms ease-out both;
        }

        @keyframes intro-text-rise {
          from {
            opacity: 0;
            filter: blur(8px);
            transform: translate3d(0, 0.72em, 0);
          }

          to {
            opacity: 1;
            filter: blur(0);
            transform: translate3d(0, 0, 0);
          }
        }

        @keyframes intro-fade-in {
          from {
            opacity: 0;
            transform: translate3d(0, 8px, 0);
          }

          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        @keyframes intro-progress-scan {
          from {
            transform: translateX(-120%);
          }

          to {
            transform: translateX(260%);
          }
        }

        @keyframes intro-screen-exit {
          to {
            opacity: 0;
            visibility: hidden;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .intro-brand,
          .intro-line,
          .intro-caption {
            opacity: 1;
            animation: none;
            filter: none;
            transform: none;
          }

          .intro-progress span {
            animation: none;
            transform: translateX(70%);
          }

          .intro-screen-exiting {
            visibility: hidden;
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
