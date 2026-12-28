"use client";

import React from "react";

type SceneType =
  | "flood-rescue"
  | "mountain-trek"
  | "village-clinic"
  | "workshop-repair"
  | "sports-sprint"
  | "station-crowd"
  | "study-desk"
  | "bridge-construction"
  | "rainy-road"
  | "camp-fire"
  | "hospital-corridor"
  | "blank-card";

export function SceneArtwork({
  scene,
  hazy = false,
  className = "",
}: {
  scene: SceneType;
  hazy?: boolean;
  className?: string;
}) {
  if (scene === "blank-card") {
    return (
      <div
        className={`flex h-56 w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-600/60 bg-slate-900/60 p-6 text-center ${className}`}
      >
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-slate-400">
          TAT Slide 12 — Blank Card
        </p>
        <p className="mt-2 max-w-md text-sm text-slate-300">
          Project your own authentic story from personal life goals, values, or community action.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-700/60 bg-[#d5d8d2] ${className}`}
    >
      <svg
        viewBox="0 0 600 320"
        className={`h-56 w-full object-cover ${hazy ? "blur-[1.1px] contrast-90 saturate-50" : "contrast-95"}`}
        aria-label={`SSB visual stimulus: ${scene}`}
      >
        <defs>
          <radialGradient id={`vig-${scene}`} cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#e5e7e1" />
            <stop offset="100%" stopColor="#8d938c" />
          </radialGradient>
        </defs>
        <rect width="600" height="320" fill={`url(#vig-${scene})`} />

        {scene === "flood-rescue" && (
          <g fill="#23282e" opacity="0.86">
            <path d="M0 220 Q150 205 300 225 T600 215 L600 320 L0 320 Z" fill="#465058" />
            <path d="M0 245 Q120 235 240 250 T480 245 T600 255" stroke="#bcc3c7" strokeWidth="3" fill="none" />
            <rect x="210" y="198" width="190" height="10" transform="rotate(-4 210 198)" />
            <rect x="240" y="205" width="8" height="35" />
            <rect x="355" y="198" width="8" height="38" />
            <circle cx="135" cy="145" r="14" />
            <path d="M120 162 L150 162 L156 222 L114 222 Z" />
            <circle cx="182" cy="154" r="12" />
            <path d="M170 168 L194 168 L198 220 L165 220 Z" />
            <circle cx="430" cy="160" r="13" />
            <path d="M416 175 L446 175 L452 224 L410 224 Z" />
          </g>
        )}

        {scene === "mountain-trek" && (
          <g fill="#24292e" opacity="0.85">
            <polygon points="0,260 170,95 340,260" fill="#687076" />
            <polygon points="220,260 430,75 600,260" fill="#525960" />
            <rect x="0" y="245" width="600" height="75" fill="#32383e" />
            <rect x="295" y="140" width="7" height="110" />
            <rect x="275" y="145" width="54" height="24" rx="2" />
            <circle cx="215" cy="170" r="13" />
            <path d="M200 185 L230 185 L236 246 L195 246 Z" />
            <circle cx="255" cy="176" r="12" />
            <path d="M242 190 L268 190 L272 246 L238 246 Z" />
            <circle cx="380" cy="212" r="11" />
            <path d="M366 224 L404 228 L402 250 L360 250 Z" />
          </g>
        )}

        {scene === "village-clinic" && (
          <g fill="#262a2e" opacity="0.85">
            <rect x="0" y="245" width="600" height="75" fill="#4e5356" />
            <path d="M90 245 L90 95 M90 125 L45 85 M90 115 L145 80" stroke="#2d3236" strokeWidth="10" />
            <circle cx="95" cy="75" r="55" fill="#3b4145" opacity="0.65" />
            <rect x="235" y="198" width="120" height="10" />
            <rect x="245" y="208" width="8" height="38" />
            <rect x="335" y="208" width="8" height="38" />
            <circle cx="295" cy="148" r="13" />
            <path d="M280 163 L310 163 L314 198 L276 198 Z" />
            <circle cx="430" cy="162" r="13" />
            <path d="M416 177 L444 177 L448 245 L412 245 Z" />
            <circle cx="472" cy="182" r="10" />
            <path d="M462 194 L484 194 L486 245 L458 245 Z" />
          </g>
        )}

        {scene === "workshop-repair" && (
          <g fill="#202429" opacity="0.88">
            <rect x="0" y="0" width="600" height="320" fill="#5e6469" opacity="0.4" />
            <line x1="300" y1="0" x2="300" y2="75" stroke="#1f2328" strokeWidth="3" />
            <polygon points="278,75 322,75 335,96 265,96" />
            <polygon points="265,96 335,96 420,250 180,250" fill="#e9ece5" opacity="0.35" />
            <rect x="190" y="190" width="210" height="65" rx="6" />
            <path d="M210 190 L245 148 L365 148 L390 190 Z" fill="#3a4046" />
            <circle cx="260" cy="154" r="13" />
            <path d="M245 168 L280 178 L278 248 L238 248 Z" />
            <circle cx="348" cy="160" r="12" />
            <path d="M326 174 L362 174 L366 248 L322 248 Z" />
          </g>
        )}

        {scene === "sports-sprint" && (
          <g fill="#22272c" opacity="0.86">
            <rect x="0" y="220" width="600" height="100" fill="#595f64" />
            <line x1="0" y1="245" x2="600" y2="245" stroke="#c8cdd0" strokeWidth="2" />
            <line x1="0" y1="275" x2="600" y2="275" stroke="#c8cdd0" strokeWidth="2" />
            <circle cx="235" cy="195" r="12" />
            <path d="M220 210 L254 214 L268 245 L210 245 Z" />
            <circle cx="310" cy="148" r="13" />
            <path d="M294 164 L326 164 L330 242 L290 242 Z" />
            <line x1="294" y1="176" x2="254" y2="208" stroke="#22272c" strokeWidth="8" />
            <circle cx="430" cy="155" r="12" />
            <path d="M416 170 L444 170 L448 242 L412 242 Z" />
          </g>
        )}

        {scene === "station-crowd" && (
          <g fill="#22272d" opacity="0.85">
            <rect x="0" y="240" width="600" height="80" fill="#464b50" />
            <rect x="65" y="75" width="470" height="12" fill="#3b4046" />
            <rect x="190" y="95" width="190" height="32" rx="4" />
            <circle cx="145" cy="164" r="12" />
            <path d="M132 178 L158 178 L162 240 L128 240 Z" />
            <rect x="164" y="210" width="26" height="30" rx="2" />
            <circle cx="285" cy="156" r="13" />
            <path d="M270 171 L300 171 L306 240 L264 240 Z" />
            <circle cx="420" cy="166" r="12" />
            <path d="M406 180 L434 180 L438 240 L402 240 Z" />
          </g>
        )}

        {scene === "study-desk" && (
          <g fill="#1f242a" opacity="0.88">
            <rect x="0" y="245" width="600" height="75" fill="#3d4349" />
            <rect x="150" y="205" width="300" height="14" />
            <rect x="170" y="219" width="12" height="60" />
            <rect x="418" y="219" width="12" height="60" />
            <rect x="435" y="72" width="62" height="74" fill="#70777e" />
            <circle cx="270" cy="142" r="15" />
            <path d="M248 160 L294 160 L306 205 L240 205 Z" />
            <polygon points="365,135 395,135 405,155 355,155" />
            <rect x="377" y="155" width="6" height="50" />
          </g>
        )}

        {scene === "bridge-construction" && (
          <g fill="#22272c" opacity="0.86">
            <path d="M0 245 L600 245 L600 320 L0 320 Z" fill="#495057" />
            <rect x="140" y="206" width="320" height="12" />
            <circle cx="170" cy="158" r="12" />
            <path d="M158 172 L184 172 L188 238 L154 238 Z" />
            <circle cx="265" cy="162" r="12" />
            <path d="M252 176 L278 176 L282 238 L248 238 Z" />
            <circle cx="355" cy="154" r="12" />
            <path d="M342 168 L368 168 L372 238 L338 238 Z" />
            <circle cx="445" cy="166" r="11" />
            <path d="M434 178 L456 178 L460 238 L430 238 Z" />
          </g>
        )}

        {scene === "rainy-road" && (
          <g fill="#20252b" opacity="0.86">
            <polygon points="220,170 380,170 540,320 60,320" fill="#4e555b" />
            <line x1="120" y1="30" x2="105" y2="110" stroke="#9aa2a8" strokeWidth="1.5" />
            <line x1="250" y1="20" x2="235" y2="100" stroke="#9aa2a8" strokeWidth="1.5" />
            <line x1="410" y1="35" x2="395" y2="115" stroke="#9aa2a8" strokeWidth="1.5" />
            <circle cx="265" cy="162" r="13" />
            <path d="M248 177 L282 177 L290 250 L240 250 Z" />
            <circle cx="322" cy="240" r="16" fill="none" stroke="#1e2226" strokeWidth="5" />
            <circle cx="372" cy="240" r="16" fill="none" stroke="#1e2226" strokeWidth="5" />
            <line x1="322" y1="240" x2="352" y2="212" stroke="#1e2226" strokeWidth="5" />
          </g>
        )}

        {scene === "camp-fire" && (
          <g fill="#21262c" opacity="0.88">
            <rect x="0" y="240" width="600" height="80" fill="#3b4147" />
            <polygon points="75,240 155,140 235,240" fill="#4d545c" />
            <polygon points="285,238 300,198 315,238" fill="#cbd0c8" />
            <circle cx="235" cy="186" r="12" />
            <path d="M222 200 L248 200 L252 240 L218 240 Z" />
            <circle cx="365" cy="184" r="12" />
            <path d="M352 198 L378 198 L382 240 L348 240 Z" />
            <circle cx="435" cy="190" r="11" />
            <path d="M424 202 L446 202 L450 240 L420 240 Z" />
          </g>
        )}

        {scene === "hospital-corridor" && (
          <g fill="#23282e" opacity="0.85">
            <rect x="240" y="75" width="120" height="170" fill="#636a71" />
            <rect x="0" y="245" width="600" height="75" fill="#484e54" />
            <circle cx="195" cy="158" r="13" />
            <path d="M180 173 L210 173 L214 245 L176 245 Z" />
            <circle cx="405" cy="162" r="13" />
            <path d="M390 177 L420 177 L424 245 L386 245 Z" />
            <rect x="372" y="188" width="16" height="22" fill="#d0d4ce" />
          </g>
        )}
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/15" />
    </div>
  );
}
