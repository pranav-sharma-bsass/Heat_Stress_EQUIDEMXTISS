import React from "react";
import { EquidemLogo } from "./EquidemLogo";
import tissLogo from "../assets/tiss-logo.png";

interface PartnershipLogosProps {
  className?: string;
  equidemSize?: number;
  tissSize?: number;
}

/**
 * Displays the Equidem logo alongside the TISS logo to indicate partnership,
 * formatted as "Equidem X TISS". The TISS logo is placed on a white
 * background so its dark text/artwork remains visible.
 */
export const PartnershipLogos: React.FC<PartnershipLogosProps> = ({
  className = "",
  equidemSize = 42,
  tissSize = 42,
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <EquidemLogo size={equidemSize} />
      <span className="text-sm md:text-base font-extrabold text-slate-400">×</span>
      <div
        className="inline-flex items-center justify-center bg-white rounded-md shadow-xs ring-1 ring-slate-200 overflow-hidden shrink-0"
        style={{ width: tissSize, height: tissSize, padding: tissSize * 0.08 }}
      >
        <img
          src={tissLogo}
          alt="TISS Logo"
          className="w-full h-full object-contain"
        />
      </div>
    </div>
  );
};
