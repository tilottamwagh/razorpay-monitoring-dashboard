
'use client';

import { useEffect, useState } from 'react';

const confetti = Array.from({ length: 54 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  delay: `${(index % 15) * 0.09}s`,
  duration: `${3.2 + (index % 7) * 0.25}s`,
  rotation: `${(index * 53) % 360}deg`,
  color: ['#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'][index % 6],
  width: `${6 + (index % 4) * 2}px`,
}));

export default function LoginCelebration() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('razorpay_login_celebration') !== '1') {
        return;
      }

      window.sessionStorage.removeItem('razorpay_login_celebration');
      setVisible(true);

      const timeout = window.setTimeout(() => setVisible(false), 5600);
      return () => window.clearTimeout(timeout);
    } catch {
      // Skip the celebration if session storage is unavailable.
    }
  }, []);

  if (!visible) return null;

  return (
    <div
      className="login-celebration pointer-events-none fixed inset-0 z-[100] overflow-hidden"
      aria-live="polite"
      aria-label="Welcome back celebration"
    >
      <div className="celebration-wash absolute inset-0" />

      {confetti.map((piece) => (
        <span
          key={piece.id}
          className="celebration-confetti"
          style={{
            left: piece.left,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            backgroundColor: piece.color,
            width: piece.width,
            transform: `rotate(${piece.rotation})`,
          }}
        />
      ))}

      <div className="celebration-balloons" aria-hidden="true">
        <span className="celebration-balloon balloon-one" />
        <span className="celebration-balloon balloon-two" />
        <span className="celebration-balloon balloon-three" />
        <span className="celebration-balloon balloon-four" />
        <span className="celebration-balloon balloon-five" />
      </div>

      <div className="celebration-ribbons" aria-hidden="true">
        <span className="ribbon ribbon-one" />
        <span className="ribbon ribbon-two" />
        <span className="ribbon ribbon-three" />
        <span className="ribbon ribbon-four" />
      </div>

      <div className="celebration-message absolute inset-x-4 top-1/2 mx-auto max-w-lg -translate-y-1/2 rounded-3xl border border-white/70 bg-white/95 px-8 py-9 text-center shadow-2xl">
        <div className="text-5xl" aria-hidden="true">🎉 🥳 🎊</div>

        <p className="mt-4 text-sm font-bold tracking-[0.2em] text-blue-700">
          RAZORPAY OPERATIONS
        </p>

        <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
          Welcome back!
        </h2>

        <p className="mt-3 text-base text-slate-600">
          Great to have you here. Let’s make today productive!
        </p>
      </div>

      <style jsx global>{`
        .celebration-wash {
          background: radial-gradient(
            circle at center,
            rgba(255, 255, 255, 0.25),
            rgba(15, 23, 42, 0.12)
          );
          animation: celebration-wash-in 5.6s ease forwards;
        }

        .celebration-confetti {
          position: absolute;
          top: -18px;
          height: 13px;
          border-radius: 2px;
          opacity: 0.95;
          animation-name: celebration-fall;
          animation-timing-function: linear;
          animation-fill-mode: both;
        }

        .celebration-balloons {
          position: absolute;
          inset: 0;
        }

        .celebration-balloon {
          position: absolute;
          bottom: -190px;
          width: 58px;
          height: 74px;
          border-radius: 50% 50% 46% 46%;
          opacity: 0.88;
          animation: balloon-rise 5.5s ease-in-out both;
        }

        .celebration-balloon::before {
          content: '';
          position: absolute;
          left: 25px;
          bottom: -65px;
          height: 66px;
          border-left: 1px solid rgba(71, 85, 105, 0.55);
        }

        .celebration-balloon::after {
          content: '';
          position: absolute;
          left: 24px;
          bottom: -5px;
          border-left: 5px solid transparent;
          border-right: 5px solid transparent;
          border-top: 8px solid currentColor;
        }

        .balloon-one {
          left: 7%;
          background: #fb7185;
          color: #fb7185;
          animation-delay: 0.1s;
        }

        .balloon-two {
          left: 23%;
          background: #60a5fa;
          color: #60a5fa;
          animation-delay: 0.7s;
          transform: scale(0.8);
        }

        .balloon-three {
          right: 8%;
          background: #a78bfa;
          color: #a78bfa;
          animation-delay: 0.3s;
        }

        .balloon-four {
          right: 25%;
          background: #fbbf24;
          color: #fbbf24;
          animation-delay: 1s;
          transform: scale(0.85);
        }

        .balloon-five {
          left: 48%;
          background: #34d399;
          color: #34d399;
          animation-delay: 0.5s;
          transform: scale(0.72);
        }

        .celebration-ribbons {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }

        .ribbon {
          position: absolute;
          top: -120px;
          width: 12px;
          height: 120px;
          border-radius: 999px;
          opacity: 0.85;
          animation: ribbon-drop 4.8s ease-in-out both;
        }

        .ribbon-one {
          left: 14%;
          background: #f59e0b;
          transform: rotate(24deg);
        }

        .ribbon-two {
          left: 39%;
          background: #8b5cf6;
          animation-delay: 0.35s;
          transform: rotate(-25deg);
        }

        .ribbon-three {
          right: 18%;
          background: #ec4899;
          animation-delay: 0.6s;
          transform: rotate(30deg);
        }

        .ribbon-four {
          right: 40%;
          background: #06b6d4;
          animation-delay: 0.2s;
          transform: rotate(-20deg);
        }

        .celebration-message {
          animation: celebration-card 5.6s ease both;
        }

        @keyframes celebration-fall {
          0% {
            top: -20px;
            opacity: 0;
            transform: rotate(0deg);
          }

          10% {
            opacity: 1;
          }

          100% {
            top: 110%;
            opacity: 0;
            transform: rotate(720deg);
          }
        }

        @keyframes balloon-rise {
          0% {
            bottom: -190px;
          }

          75% {
            bottom: 78%;
          }

          100% {
            bottom: 74%;
            opacity: 0;
          }
        }

        @keyframes ribbon-drop {
          0% {
            top: -130px;
            opacity: 0;
          }

          20% {
            opacity: 0.9;
          }

          100% {
            top: 115%;
            opacity: 0;
          }
        }

        @keyframes celebration-card {
          0% {
            opacity: 0;
            transform: translateY(18px) scale(0.92);
          }

          12%,
          76% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }

          100% {
            opacity: 0;
            transform: translateY(-10px) scale(0.98);
          }
        }

        @keyframes celebration-wash-in {
          0%,
          78% {
            opacity: 1;
          }

          100% {
            opacity: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .celebration-confetti,
          .celebration-balloon,
          .ribbon,
          .celebration-message,
          .celebration-wash {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
          }
        }
      `}</style>
    </div>
  );
}
