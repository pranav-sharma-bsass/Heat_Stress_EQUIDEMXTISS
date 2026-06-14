import React, { useState } from "react";
import equidemLogo from "../../equidem-logo.png";

interface EquidemLogoProps {
  className?: string;
  size?: number;
}

/**
 * Professional EquidemLogo component that loads the local 'equidem-logo.png'.
 * Includes a premium, high-fidelity inline vector fallback in case the external file hasn't been uploaded yet.
 */
export const EquidemLogo: React.FC<EquidemLogoProps> = ({
  className = "",
  size = 40,
}) => {
  const [loadError, setLoadError] = useState(false);

  // The uploaded equidem-logo.png is a wide horizontal lockup (icon + wordmark)
  // on a dark/black background, so render it inside a white container,
  // sized to the logo's natural aspect ratio.
  const LOGO_ASPECT_RATIO = 396 / 115;

  return (
    <a
      href="https://equidem.org/who-we-are/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Visit Equidem website"
      className={`relative inline-flex items-center justify-center select-none shrink-0 transition-all duration-300 hover:scale-[1.02] hover:opacity-90 cursor-pointer ${className}`}
      style={
        !loadError
          ? { width: size * LOGO_ASPECT_RATIO, height: size }
          : { width: size, height: size }
      }
    >
      {!loadError ? (
        // Attempt to load the user's custom PNG on a white background so the wordmark stays legible
        <div className="w-full h-full bg-white rounded-md ring-1 ring-slate-200 shadow-xs flex items-center justify-center overflow-hidden px-1.5 py-1">
          <img
            src={equidemLogo}
            alt="Equidem Logo"
            className="w-full h-full object-contain"
            referrerPolicy="no-referrer"
            onError={() => setLoadError(true)}
          />
        </div>
      ) : (
        // Premium 5-hand circular interlocking vector fallback
        <svg
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full relative z-10 animate-fade-in"
        >
          <defs>
            <g id="single-hand-mark">
              {/* Outer Wrist / Palm Solid Backing Welded Shape */}
              <path
                d="M 68.0 55.0 C 64.0 51.5 59.5 48.0 55.0 46.5 C 50.5 45.0 42.0 44.5 39.0 47.0"
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Fingers */}
              <path
                d="M 68.0 51.0 A 31.5 31.5 0 0 0 54.0 12.0"
                fill="none"
                stroke="currentColor"
                strokeWidth="5.0"
                strokeLinecap="round"
              />
              <path
                d="M 64.0 47.5 A 26.0 26.0 0 0 0 57.0 18.0"
                fill="none"
                stroke="currentColor"
                strokeWidth="5.0"
                strokeLinecap="round"
              />
              <path
                d="M 59.5 44.0 A 20.5 20.5 0 0 0 57.0 24.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="5.0"
                strokeLinecap="round"
              />
              <path
                d="M 55.0 40.5 A 15.0 15.0 0 0 0 57.0 30.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="5.0"
                strokeLinecap="round"
              />
            </g>
          </defs>

          {/* Symmetrical Swirling Rotations (Interlocking Hands) */}
          <g className="text-[#f29200]">
            <use href="#single-hand-mark" transform="rotate(144 40 40)" />
          </g>
          <g className="text-[#e5007d]">
            <use href="#single-hand-mark" transform="rotate(72 40 40)" />
          </g>
          <g className="text-[#183060]">
            <use href="#single-hand-mark" transform="rotate(0 40 40)" />
          </g>
          <g className="text-[#00a2e2]">
            <use href="#single-hand-mark" transform="rotate(288 40 40)" />
          </g>
          <g className="text-[#72b82f]">
            <use href="#single-hand-mark" transform="rotate(216 40 40)" />
          </g>
        </svg>
      )}
    </a>
  );
};
