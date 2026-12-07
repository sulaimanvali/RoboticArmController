import React from 'react';
import { OctagonX } from 'lucide-react';
import { CONTROL_GROUPS, ControlKeyDef } from '../types/arm';

interface ControlPadProps {
  disabled: boolean;
  heldKeys: Set<string>;
  ledOn: boolean;
  lastPacketHex: string;
  onPressKey: (key: ControlKeyDef) => void;
  onReleaseKey: (key: ControlKeyDef) => void;
  onStopAll: () => void;
}

export const ControlPad: React.FC<ControlPadProps> = ({
  disabled,
  heldKeys,
  ledOn,
  lastPacketHex,
  onPressKey,
  onReleaseKey,
  onStopAll,
}) => {
  return (
    <div>
      <div className="grid grid-cols-[5.25rem_1fr_1fr] gap-2.5 sm:gap-3 items-center">
        {CONTROL_GROUPS.map((group) => (
          <React.Fragment key={group.part}>
            <div className="font-bold text-sm sm:text-base text-[#17212B] pr-1">
              {group.name}
            </div>
            {group.keys.map((k) => {
              if (k.toggle) {
                return (
                  <button
                    key={k.id}
                    type="button"
                    disabled={disabled}
                    aria-label={k.label}
                    aria-pressed={ledOn}
                    onClick={() => onPressKey(k)}
                    className={`mech-switch col-span-2 min-h-[58px] px-3 sm:px-4 py-1.5 flex items-center gap-3 text-left cursor-pointer ${
                      ledOn ? 'mech-switch-on' : ''
                    }`}
                  >
                    <svg className="w-11 h-11 flex-none overflow-visible" viewBox="0 0 56 56" aria-hidden="true">
                      <defs>
                        <radialGradient id="switchLedGlow">
                          <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
                          <stop offset="55%" stopColor="#fff" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                        </radialGradient>
                      </defs>
                      <circle
                        cx="28"
                        cy="26"
                        r="27"
                        fill="url(#switchLedGlow)"
                        opacity={ledOn ? 1 : 0}
                        className="transition-opacity duration-200"
                      />
                      <g
                        stroke="#fff"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        opacity={ledOn ? 1 : 0}
                        className="transition-opacity duration-200"
                      >
                        <line x1="28" y1="9" x2="28" y2="3" />
                        <line x1="40" y1="14" x2="44.5" y2="9.5" />
                        <line x1="16" y1="14" x2="11.5" y2="9.5" />
                        <line x1="45" y1="26" x2="51" y2="26" />
                        <line x1="11" y1="26" x2="5" y2="26" />
                      </g>
                      <path
                        d="M28 12a14 14 0 0 0-8 25.5V41h16v-3.5A14 14 0 0 0 28 12z"
                        fill={ledOn ? '#ffffff' : '#E3E8EC'}
                        stroke={ledOn ? '#ffffff' : '#8D98A4'}
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M24 37l2-8 2 4 2-4 2 8"
                        fill="none"
                        stroke={ledOn ? '#C98F00' : '#8D98A4'}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <rect
                        x="21"
                        y="43"
                        width="14"
                        height="3.5"
                        rx="1.75"
                        fill={ledOn ? '#C5CED6' : '#8D98A4'}
                      />
                    </svg>
                    <span className="flex flex-col leading-tight mr-auto">
                      <span className="font-bold text-base">{k.label}</span>
                      <span className={`text-xs font-semibold ${ledOn ? 'text-[#C9D2DB]' : 'text-[#5A6775]'}`}>
                        {ledOn ? 'On' : 'Off'}
                      </span>
                    </span>
                    <span
                      className={`relative flex-none w-14 h-[30px] rounded-full shadow-inner transition-colors duration-150 ${
                        ledOn ? 'bg-white' : 'bg-[#C5CED6]'
                      }`}
                    >
                      <span
                        className={`absolute top-[3px] left-[3px] w-6 h-6 rounded-full shadow transition-transform duration-150 ${
                          ledOn ? 'translate-x-[26px] bg-[#17212B]' : 'translate-x-0 bg-white'
                        }`}
                      />
                    </span>
                  </button>
                );
              }

              const isPressed = heldKeys.has(k.id);
              return (
                <button
                  key={k.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isPressed}
                  onPointerDown={(e) => {
                    if (e.button !== undefined && e.button > 0) return;
                    e.preventDefault();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    onPressKey(k);
                  }}
                  onPointerUp={() => onReleaseKey(k)}
                  onPointerCancel={() => onReleaseKey(k)}
                  onLostPointerCapture={() => onReleaseKey(k)}
                  onContextMenu={(e) => e.preventDefault()}
                  onKeyDown={(e) => {
                    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                      e.preventDefault();
                      onPressKey(k);
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      onReleaseKey(k);
                    }
                  }}
                  onBlur={() => onReleaseKey(k)}
                  className={`mech-key min-h-[58px] px-3 py-2 font-bold text-base cursor-pointer whitespace-nowrap ${
                    isPressed ? 'mech-key-pressed' : ''
                  }`}
                >
                  {k.label}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onStopAll}
        className="mt-5 w-full min-h-[50px] px-4 py-3 rounded-xl border-2 border-[#B3321F] text-[#B3321F] hover:bg-[#B3321F] hover:text-white active:scale-[0.99] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#B3321F] disabled:cursor-not-allowed font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <OctagonX className="w-5 h-5" aria-hidden="true" />
        Stop all motors
      </button>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-[#5A6775]">
        <span>
          Last packet sent:{' '}
          <strong className="font-mono tabular-nums text-[#17212B]">{lastPacketHex}</strong>
        </span>
        <span className="text-xs">Hold a button to move; release to stop.</span>
      </div>
    </div>
  );
};
