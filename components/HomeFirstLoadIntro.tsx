import Image from "next/image";
import { MessageCircle, Mic, Sparkles } from "lucide-react";

export default function HomeFirstLoadIntro() {
  return (
    <div
      data-loading-intro
      data-first-load-intro
      className="fixed inset-0 z-[100] flex h-dvh w-screen items-center justify-center overflow-hidden bg-background px-6"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="intro-glow" aria-hidden="true" />
      <div className="intro-content" role="status" aria-label="Preparing your learning space">
        <p className="intro-brand">
          <Image
            src="/images/ico.png"
            alt=""
            width={26}
            height={26}
            className="intro-brand-icon"
            preload
          />
          <span>Vocalize</span>
          <span className="intro-brand-divider" aria-hidden="true" />
          <span className="intro-brand-label">Voice-powered learning</span>
        </p>
        <div className="intro-sequence" aria-hidden="true">
          <div className="intro-sequence-item intro-sequence-one">
            <span className="intro-sequence-stage">
              <span className="intro-sequence-icon"><MessageCircle size={27} strokeWidth={1.8} /></span>
              <span className="intro-typewriter">
                <span className="intro-typewriter-measure">Ask anything.</span>
                <span className="intro-typewriter-text intro-typewriter-first">Ask anything.</span>
              </span>
            </span>
          </div>
          <div className="intro-sequence-item intro-sequence-two">
            <span className="intro-sequence-stage">
              <span className="intro-sequence-icon"><Mic size={27} strokeWidth={1.8} /></span>
              <span className="intro-typewriter">
                <span className="intro-typewriter-measure">Hear it explained.</span>
                <span className="intro-typewriter-text intro-typewriter-second">Hear it explained.</span>
              </span>
            </span>
          </div>
          <div className="intro-sequence-item intro-sequence-three">
            <span className="intro-sequence-stage">
              <span className="intro-sequence-icon"><Sparkles size={27} strokeWidth={1.8} /></span>
              <span className="intro-typewriter">
                <span className="intro-typewriter-measure">Learn out loud.</span>
                <span className="intro-typewriter-text intro-typewriter-third">Learn out loud.</span>
              </span>
            </span>
          </div>
        </div>
        <p className="intro-caption">Your next breakthrough starts with a question.</p>
        <div className="intro-waveform" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="intro-progress" aria-hidden="true">
          <span />
        </div>
      </div>
      <style>{`
        .intro-glow {
          position: absolute;
          width: min(78vw, 740px);
          aspect-ratio: 1;
          border-radius: 9999px;
          background:
            radial-gradient(circle, rgba(254, 89, 51, 0.16), transparent 62%),
            radial-gradient(circle at 68% 32%, rgba(252, 204, 65, 0.08), transparent 42%);
          filter: blur(18px);
          pointer-events: none;
          animation: intro-glow-breathe 3s ease-in-out infinite alternate;
        }

        .intro-content {
          position: relative;
          width: min(100%, 980px);
          text-align: center;
          animation: intro-content-arrive 900ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .intro-brand {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin: 0 0 30px;
          border: 1px solid color-mix(in srgb, #fe5933 28%, var(--border));
          border-radius: 9999px;
          padding: 8px 13px 8px 8px;
          background: color-mix(in srgb, var(--card) 74%, transparent);
          color: var(--foreground);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          opacity: 0;
          animation: intro-fade-in 550ms ease-out 100ms both;
        }

        .intro-brand-icon {
          width: 26px;
          height: 26px;
          flex: none;
          object-fit: contain;
        }

        .intro-brand-divider {
          width: 1px;
          height: 14px;
          background: color-mix(in srgb, var(--foreground) 20%, transparent);
        }

        .intro-brand-label {
          color: var(--muted-foreground);
          font-size: 9px;
          letter-spacing: 0.16em;
        }

        .intro-sequence {
          position: relative;
          display: flex;
          width: 100%;
          height: clamp(56px, 9vw, 108px);
          align-items: center;
          justify-content: center;
          font-family: var(--font-bricolage), var(--font-sans), sans-serif;
          font-size: clamp(1.7rem, 6.1vw, 4.5rem);
          font-weight: 800;
          letter-spacing: -0.075em;
          line-height: 1;
        }

        .intro-sequence-item {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          white-space: nowrap;
        }

        .intro-sequence-stage {
          display: flex;
          width: min(8.5em, 100%);
          flex: none;
          gap: clamp(10px, 2vw, 20px);
          justify-content: flex-start;
        }

        .intro-sequence-icon {
          display: grid;
          width: clamp(42px, 6vw, 62px);
          height: clamp(42px, 6vw, 62px);
          flex: none;
          place-items: center;
          border: 1px solid color-mix(in srgb, #fe5933 38%, var(--border));
          border-radius: 18px;
          background: linear-gradient(145deg, color-mix(in srgb, #fe5933 12%, var(--card)), var(--card));
          color: #fe5933;
          box-shadow: 0 8px 32px rgba(254, 89, 51, 0.12);
        }

        .intro-sequence-one {
          animation: intro-item-one 4s linear both;
        }

        .intro-sequence-two {
          animation: intro-item-two 4s linear both;
        }

        .intro-sequence-three {
          animation: intro-item-three 4s linear both;
        }

        .intro-typewriter {
          display: grid;
          flex: none;
          min-width: 0;
          text-align: left;
        }

        .intro-typewriter-measure,
        .intro-typewriter-text {
          grid-area: 1 / 1;
          white-space: nowrap;
        }

        .intro-typewriter-measure {
          visibility: hidden;
        }

        .intro-typewriter-text {
          box-sizing: border-box;
          width: 0;
          min-width: 0;
          overflow: hidden;
          border-right: 2px solid transparent;
          background: linear-gradient(100deg, #fe5933 12%, #ff8a45 58%, #fccc41 100%);
          background-clip: text;
          color: transparent;
        }

        .intro-typewriter-first {
          animation: intro-type-one 4s linear both;
        }

        .intro-typewriter-second {
          animation: intro-type-two 4s linear both;
        }

        .intro-typewriter-third {
          animation: intro-type-three 4s linear both;
        }

        .intro-caption {
          margin: 22px 0 0;
          color: var(--muted-foreground);
          font-size: clamp(0.9rem, 1.8vw, 1.1rem);
          letter-spacing: 0.01em;
          opacity: 0;
          animation: intro-fade-in 650ms ease-out 300ms both;
        }

        .intro-waveform {
          display: flex;
          height: 24px;
          align-items: center;
          justify-content: center;
          gap: 4px;
          margin: 28px auto 0;
        }

        .intro-waveform span {
          width: 3px;
          height: 7px;
          border-radius: 9999px;
          background: linear-gradient(180deg, #fccc41, #fe5933);
          transform-origin: center;
          animation: intro-waveform 680ms ease-in-out infinite alternate;
        }

        .intro-waveform span:nth-child(2),
        .intro-waveform span:nth-child(8) {
          animation-delay: 120ms;
        }

        .intro-waveform span:nth-child(3),
        .intro-waveform span:nth-child(7) {
          animation-delay: 240ms;
        }

        .intro-waveform span:nth-child(4),
        .intro-waveform span:nth-child(6) {
          animation-delay: 360ms;
        }

        .intro-waveform span:nth-child(5) {
          animation-delay: 480ms;
        }

        .intro-progress {
          width: 128px;
          height: 2px;
          margin: 18px auto 0;
          overflow: hidden;
          border-radius: 9999px;
          background: color-mix(in srgb, var(--foreground) 14%, transparent);
        }

        .intro-progress span {
          display: block;
          width: 36%;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #fe5933, #fccc41);
          animation: intro-progress-scan 1.2s ease-in-out infinite;
        }

        @keyframes intro-item-one {
          0%, 3% { opacity: 0; transform: translateY(8px); }
          6%, 25% { opacity: 1; transform: translateY(0); }
          29%, 100% { opacity: 0; transform: translateY(-5px); }
        }

        @keyframes intro-item-two {
          0%, 30% { opacity: 0; transform: translateY(8px); }
          33%, 56% { opacity: 1; transform: translateY(0); }
          60%, 100% { opacity: 0; transform: translateY(-5px); }
        }

        @keyframes intro-item-three {
          0%, 60% { opacity: 0; transform: translateY(8px); }
          63%, 86% { opacity: 1; transform: translateY(0); }
          90%, 100% { opacity: 0; transform: translateY(-5px); }
        }

        @keyframes intro-type-one {
          0%, 3% { width: 0; border-color: transparent; }
          4% { width: 0; border-color: #fe5933; animation-timing-function: steps(13, end); }
          16% { width: 100%; border-color: #fe5933; animation-timing-function: linear; }
          19% { width: 100%; border-color: #fe5933; animation-timing-function: steps(13, start); }
          28%, 100% { width: 0; border-color: transparent; }
        }

        @keyframes intro-type-two {
          0%, 33% { width: 0; border-color: transparent; }
          34% { width: 0; border-color: #fe5933; animation-timing-function: steps(18, end); }
          48% { width: 100%; border-color: #fe5933; animation-timing-function: linear; }
          51% { width: 100%; border-color: #fe5933; animation-timing-function: steps(18, start); }
          60%, 100% { width: 0; border-color: transparent; }
        }

        @keyframes intro-type-three {
          0%, 63% { width: 0; border-color: transparent; }
          64% { width: 0; border-color: #fe5933; animation-timing-function: steps(15, end); }
          77% { width: 100%; border-color: #fe5933; animation-timing-function: linear; }
          80% { width: 100%; border-color: #fe5933; animation-timing-function: steps(15, start); }
          89%, 100% { width: 0; border-color: transparent; }
        }

        @keyframes intro-content-arrive {
          from { opacity: 0; transform: translate3d(0, 14px, 0) scale(0.985); }
          to { opacity: 1; transform: none; }
        }

        @keyframes intro-glow-breathe {
          from { opacity: 0.58; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1.05); }
        }

        @keyframes intro-waveform {
          from { transform: scaleY(0.45); opacity: 0.7; }
          to { transform: scaleY(2.4); opacity: 1; }
        }

        @keyframes intro-fade-in {
          from { opacity: 0; transform: translate3d(0, 8px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }

        @keyframes intro-progress-scan {
          from { transform: translateX(-120%); }
          to { transform: translateX(260%); }
        }

        @media (prefers-reduced-motion: reduce) {
          .intro-content,
          .intro-glow,
          .intro-brand,
          .intro-caption,
          .intro-waveform span,
          .intro-sequence-item {
            opacity: 1;
            animation: none;
            filter: none;
            transform: none;
          }

          .intro-sequence-two,
          .intro-sequence-three {
            display: none;
          }

          .intro-typewriter-text {
            width: 100%;
            border-color: transparent;
            animation: none;
          }

          .intro-progress span {
            animation: none;
            transform: translateX(70%);
          }
        }
      `}</style>
    </div>
  );
}
