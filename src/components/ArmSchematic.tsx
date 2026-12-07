import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ArmPose } from '../types/arm';

interface ArmSchematicProps {
  pose: ArmPose;
  packetBytes: [number, number, number];
  ledOn: boolean;
  holdElapsedMs: number;
  gearGuardEnabled: boolean;
  gearGuardLimitMs: number;
  onResetPose: () => void;
}

export const ArmSchematic: React.FC<ArmSchematicProps> = ({
  pose,
  packetBytes,
  ledOn,
  holdElapsedMs,
  gearGuardEnabled,
  gearGuardLimitMs,
  onResetPose,
}) => {
  const [b0, b1] = packetBytes;

  const baseActive = (b1 & 0x03) !== 0;
  const shoulderActive = (b0 & 0xc0) !== 0;
  const elbowActive = (b0 & 0x30) !== 0;
  const wristActive = (b0 & 0x0c) !== 0;
  const gripActive = (b0 & 0x03) !== 0;

  const baseLeft = (b1 & 0x02) !== 0;
  const baseRight = (b1 & 0x01) !== 0;
  const shoulderFwd = (b0 & 0x80) !== 0;
  const shoulderBack = (b0 & 0x40) !== 0;
  const elbowUp = (b0 & 0x10) !== 0;
  const elbowDown = (b0 & 0x20) !== 0;
  const wristUp = (b0 & 0x04) !== 0;
  const wristDown = (b0 & 0x08) !== 0;
  const gripOpen = (b0 & 0x02) !== 0;
  const gripClose = (b0 & 0x01) !== 0;

  // Gripper finger spread angle from gripOpen (0..1)
  const fingerSpread = (pose.gripOpen - 0.5) * 28;
  // Base turret horizontal parallax indicator (-28..+28 px)
  const turretShift = (pose.baseDeg / 135) * 26;

  const holdRatio = Math.min(1, holdElapsedMs / gearGuardLimitMs);

  return (
    <div className="bg-[#F8FAFB] border border-[#C5CED6] rounded-2xl p-3 sm:p-4">
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="text-xs font-semibold text-[#5A6775] flex items-center gap-2 tabular-nums flex-wrap">
          <span>Base {Math.round(pose.baseDeg)}°</span>
          <span aria-hidden="true">·</span>
          <span>Shoulder {Math.round(pose.shoulderDeg)}°</span>
          <span aria-hidden="true">·</span>
          <span>Elbow {Math.round(pose.elbowDeg)}°</span>
          <span aria-hidden="true">·</span>
          <span>Grip {Math.round(pose.gripOpen * 100)}%</span>
        </div>
        <button
          type="button"
          onClick={onResetPose}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-semibold text-[#17212B] bg-[#E9EDF0] hover:bg-[#DCE2E7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title="Center visual schematic"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset Pose
        </button>
      </div>

      <div className="relative">
        <svg
          viewBox="0 0 420 440"
          role="img"
          aria-label="Interactive side view of the robotic arm. Moving joints highlight in yellow."
          className="block w-full h-auto max-h-[320px] sm:max-h-[400px] lg:max-h-none mx-auto"
        >
          <defs>
            <marker
              id="dirhead"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="2.8"
              markerHeight="2.8"
              orient="auto"
            >
              <path fill="#17212B" d="M0 0 L10 5 L0 10 z" />
            </marker>
            <radialGradient id="armLedGlow">
              <stop offset="0%" stopColor="#BFDCFF" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#BFDCFF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#BFDCFF" stopOpacity="0" />
            </radialGradient>
          </defs>

          <ellipse cx="210" cy="426" rx="180" ry="9" fill="rgba(23,33,43,0.12)" />

          {/* Base + Turret */}
          <g>
            <rect x="66" y="374" width="288" height="44" rx="12" fill="#17212B" stroke="#17212B" />
            <rect x="126" y="332" width="158" height="52" rx="9" fill="#17212B" stroke="#17212B" />
            <rect
              x="70"
              y="378"
              width="280"
              height="36"
              rx="10"
              fill={baseActive ? '#F4B400' : '#3A4756'}
              stroke={baseActive ? '#F4B400' : '#3A4756'}
              className="transition-colors duration-75"
            />
            <rect
              x="130"
              y="336"
              width="150"
              height="46"
              rx="7"
              fill={baseActive ? '#F4B400' : '#3A4756'}
              stroke={baseActive ? '#F4B400' : '#3A4756'}
              className="transition-colors duration-75"
            />
            <path
              d="M84 366 Q210 326 336 366"
              fill="none"
              stroke={baseActive ? '#B88700' : '#9AA6B2'}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Turret swivel marker */}
            <circle
              cx={205 + turretShift}
              cy="347"
              r="5"
              fill={baseActive ? '#17212B' : '#F4B400'}
            />
            <text
              x="82"
              y="401"
              fontSize="13"
              fontWeight="700"
              fill={baseActive ? '#17212B' : '#F8FAFB'}
            >
              Base
            </text>
          </g>

          {/* Articulated Kinematic Chain */}
          <g transform={`rotate(${pose.shoulderDeg} 205 335)`}>
            {/* Shoulder: Lower Arm */}
            <g>
              <line
                x1="205"
                y1="335"
                x2="150"
                y2="195"
                stroke="#17212B"
                strokeWidth="36"
                strokeLinecap="round"
              />
              <circle cx="205" cy="335" r="29" fill="#17212B" />
              <line
                x1="205"
                y1="335"
                x2="150"
                y2="195"
                stroke={shoulderActive ? '#F4B400' : '#9AA6B2'}
                strokeWidth="30"
                strokeLinecap="round"
                className="transition-colors duration-75"
              />
              <circle
                cx="205"
                cy="335"
                r="25"
                fill={shoulderActive ? '#F4B400' : '#9AA6B2'}
                className="transition-colors duration-75"
              />
              <circle cx="205" cy="335" r="7" fill="#17212B" />
              <text x="228" y="300" fontSize="13" fontWeight="600" fill="#5A6775">
                Shoulder
              </text>
            </g>

            {/* Shoulder direction arrows */}
            <g opacity={shoulderFwd ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
              <path
                d="M170.9 246.3 A95 95 0 0 1 234.4 244.7"
                fill="none"
                stroke="#17212B"
                strokeWidth="4.5"
                strokeLinecap="round"
                markerEnd="url(#dirhead)"
              />
            </g>
            <g opacity={shoulderBack ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
              <path
                d="M170.9 246.3 A95 95 0 0 0 122.7 287.5"
                fill="none"
                stroke="#17212B"
                strokeWidth="4.5"
                strokeLinecap="round"
                markerEnd="url(#dirhead)"
              />
            </g>

            {/* Elbow Joint */}
            <g transform={`rotate(${pose.elbowDeg} 150 195)`}>
              <g>
                <line
                  x1="150"
                  y1="195"
                  x2="275"
                  y2="120"
                  stroke="#17212B"
                  strokeWidth="28"
                  strokeLinecap="round"
                />
                <circle cx="150" cy="195" r="24" fill="#17212B" />
                <line
                  x1="150"
                  y1="195"
                  x2="275"
                  y2="120"
                  stroke={elbowActive ? '#F4B400' : '#9AA6B2'}
                  strokeWidth="22"
                  strokeLinecap="round"
                  className="transition-colors duration-75"
                />
                <circle
                  cx="150"
                  cy="195"
                  r="20"
                  fill={elbowActive ? '#F4B400' : '#9AA6B2'}
                  className="transition-colors duration-75"
                />
                <circle cx="150" cy="195" r="6" fill="#17212B" />
                <text x="118" y="168" fontSize="13" fontWeight="600" fill="#5A6775" textAnchor="end">
                  Elbow
                </text>
              </g>

              {/* Elbow direction arrows */}
              <g opacity={elbowUp ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
                <path
                  d="M222.9 151.2 A85 85 0 0 0 179.1 115.1"
                  fill="none"
                  stroke="#17212B"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  markerEnd="url(#dirhead)"
                />
              </g>
              <g opacity={elbowDown ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
                <path
                  d="M222.9 151.2 A85 85 0 0 1 234.2 206.8"
                  fill="none"
                  stroke="#17212B"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  markerEnd="url(#dirhead)"
                />
              </g>

              {/* Wrist Joint */}
              <g transform={`rotate(${pose.wristDeg} 275 120)`}>
                <g>
                  <line
                    x1="275"
                    y1="120"
                    x2="322"
                    y2="102"
                    stroke="#17212B"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <circle cx="275" cy="120" r="18" fill="#17212B" />
                  <line
                    x1="275"
                    y1="120"
                    x2="322"
                    y2="102"
                    stroke={wristActive ? '#F4B400' : '#9AA6B2'}
                    strokeWidth="16"
                    strokeLinecap="round"
                    className="transition-colors duration-75"
                  />
                  <circle
                    cx="275"
                    cy="120"
                    r="14"
                    fill={wristActive ? '#F4B400' : '#9AA6B2'}
                    className="transition-colors duration-75"
                  />
                  <circle cx="275" cy="120" r="5" fill="#17212B" />
                  <text x="262" y="92" fontSize="13" fontWeight="600" fill="#5A6775" textAnchor="middle">
                    Wrist
                  </text>
                </g>

                {/* Wrist direction arrows */}
                <g opacity={wristUp ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
                  <path
                    d="M312.3 105.7 A40 40 0 0 0 295 85.4"
                    fill="none"
                    stroke="#17212B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    markerEnd="url(#dirhead)"
                  />
                </g>
                <g opacity={wristDown ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
                  <path
                    d="M312.3 105.7 A40 40 0 0 1 312.6 133.7"
                    fill="none"
                    stroke="#17212B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    markerEnd="url(#dirhead)"
                  />
                </g>

                {/* Gripper Fingers */}
                <g>
                  <g transform={`rotate(${-fingerSpread} 322 102)`}>
                    <line
                      x1="322"
                      y1="102"
                      x2="362"
                      y2="76"
                      stroke="#17212B"
                      strokeWidth="13"
                      strokeLinecap="round"
                    />
                    <line
                      x1="322"
                      y1="102"
                      x2="362"
                      y2="76"
                      stroke={gripActive ? '#F4B400' : '#9AA6B2'}
                      strokeWidth="7"
                      strokeLinecap="round"
                      className="transition-colors duration-75"
                    />
                  </g>
                  <g transform={`rotate(${fingerSpread} 322 102)`}>
                    <line
                      x1="322"
                      y1="102"
                      x2="366"
                      y2="116"
                      stroke="#17212B"
                      strokeWidth="13"
                      strokeLinecap="round"
                    />
                    <line
                      x1="322"
                      y1="102"
                      x2="366"
                      y2="116"
                      stroke={gripActive ? '#F4B400' : '#9AA6B2'}
                      strokeWidth="7"
                      strokeLinecap="round"
                      className="transition-colors duration-75"
                    />
                  </g>
                  <text x="378" y="98" fontSize="13" fontWeight="600" fill="#5A6775">
                    Grip
                  </text>
                </g>

                {/* Grip direction arrows */}
                <g opacity={gripOpen ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
                  <path
                    d="M368 76 L356 58"
                    fill="none"
                    stroke="#17212B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    markerEnd="url(#dirhead)"
                  />
                  <path
                    d="M372 114 L365 134"
                    fill="none"
                    stroke="#17212B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    markerEnd="url(#dirhead)"
                  />
                </g>
                <g opacity={gripClose ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
                  <path
                    d="M356 58 L368 76"
                    fill="none"
                    stroke="#17212B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    markerEnd="url(#dirhead)"
                  />
                  <path
                    d="M365 134 L372 114"
                    fill="none"
                    stroke="#17212B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    markerEnd="url(#dirhead)"
                  />
                </g>

                {/* LED */}
                <g>
                  <circle
                    cx="318"
                    cy="90"
                    r="22"
                    fill="url(#armLedGlow)"
                    opacity={ledOn ? 1 : 0}
                    className="transition-opacity duration-100"
                  />
                  <circle
                    cx="318"
                    cy="90"
                    r="5.5"
                    fill={ledOn ? '#FFFFFF' : '#6B7785'}
                    stroke="#17212B"
                    strokeWidth="2"
                  />
                </g>
              </g>
            </g>
          </g>

          {/* Base direction arrows */}
          <g opacity={baseLeft ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
            <path
              d="M292 396 L148 396"
              fill="none"
              stroke="#17212B"
              strokeWidth="4.5"
              strokeLinecap="round"
              markerEnd="url(#dirhead)"
            />
          </g>
          <g opacity={baseRight ? 1 : 0} className="pointer-events-none transition-opacity duration-75">
            <path
              d="M148 396 L292 396"
              fill="none"
              stroke="#17212B"
              strokeWidth="4.5"
              strokeLinecap="round"
              markerEnd="url(#dirhead)"
            />
          </g>
        </svg>
      </div>

      {/* Gear Guard continuous hold meter */}
      {gearGuardEnabled && (
        <div className="mt-2 pt-2 border-t border-[#C5CED6]/60 flex items-center gap-3">
          <span className="text-xs font-medium text-[#5A6775] whitespace-nowrap">
            Gear Guard
          </span>
          <div className="flex-1 h-1.5 bg-[#E9EDF0] rounded-full overflow-hidden">
            <div
              className={`h-full transition-[width] duration-75 ${
                holdRatio > 0.7 ? 'bg-[#B3321F]' : 'bg-[#F4B400]'
              }`}
              style={{ width: `${Math.round(holdRatio * 100)}%` }}
            />
          </div>
          <span className="text-xs font-mono tabular-nums text-[#5A6775] w-11 text-right">
            {(holdElapsedMs / 1000).toFixed(1)}s
          </span>
        </div>
      )}
    </div>
  );
};
