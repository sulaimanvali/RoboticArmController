import React from 'react';
import { ConnectionMode } from '../types/arm';
import { PWAInstallButton } from './PWAInstallButton';

interface SetupPanelProps {
  mode: ConnectionMode;
  webUsbSupported: boolean;
  deviceInfo: {
    productName: string;
    manufacturerName?: string;
    vendorId: number;
    productId: number;
    serialNumber?: string;
  } | null;
  packetBytes: [number, number, number];
  hapticsEnabled: boolean;
  onToggleHaptics: (val: boolean) => void;
  wakeLockEnabled: boolean;
  onToggleWakeLock: (val: boolean) => void;
  wakeLockActive: boolean;
  gearGuardEnabled: boolean;
  onToggleGearGuard: (val: boolean) => void;
  onEnablePractice: () => void;
  onConnectUsb: () => void;
  onDisconnect: () => void;
}

export const SetupPanel: React.FC<SetupPanelProps> = ({
  mode,
  webUsbSupported,
  deviceInfo,
  packetBytes,
  hapticsEnabled,
  onToggleHaptics,
  wakeLockEnabled,
  onToggleWakeLock,
  wakeLockActive,
  gearGuardEnabled,
  onToggleGearGuard,
  onEnablePractice,
  onConnectUsb,
  onDisconnect,
}) => {
  const [b0, b1, b2] = packetBytes;

  return (
    <div className="space-y-6">
      {/* Connection & Practice Mode Card */}
      <div className="bg-[#F8FAFB] border border-[#C5CED6] rounded-2xl p-4 sm:p-5">
        <h2 className="text-base font-bold text-[#17212B]">Hardware Connection</h2>
        <p className="text-sm text-[#5A6775] mt-1">
          {mode === 'usb' && deviceInfo
            ? `Connected via WebUSB to ${deviceInfo.productName} (VID 0x${deviceInfo.vendorId
                .toString(16)
                .padStart(4, '0')} · PID 0x${deviceInfo.productId.toString(16).padStart(4, '0')}).`
            : mode === 'practice'
            ? 'Practice Mode is active. Connect an OWI-535 arm via USB-OTG anytime to switch to live hardware.'
            : 'Plug your OWI-535 robotic arm into an Android USB-OTG adapter or computer USB port.'}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          {mode !== 'usb' ? (
            <button
              type="button"
              onClick={onConnectUsb}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F4B400] hover:bg-[#FFC51F] text-[#17212B] font-bold text-sm cursor-pointer transition-colors"
            >
              Connect USB Arm
            </button>
          ) : (
            <button
              type="button"
              onClick={onDisconnect}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border-2 border-[#17212B] text-[#17212B] hover:bg-white font-bold text-sm cursor-pointer transition-colors"
            >
              Disconnect USB
            </button>
          )}

          {mode === 'disconnected' && (
            <button
              type="button"
              onClick={onEnablePractice}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#C5CED6] bg-white hover:bg-[#E9EDF0] text-[#17212B] font-semibold text-sm cursor-pointer transition-colors"
            >
              Start Practice Mode
            </button>
          )}

          {mode === 'practice' && (
            <button
              type="button"
              onClick={onDisconnect}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#C5CED6] bg-white hover:bg-[#E9EDF0] text-[#17212B] font-semibold text-sm cursor-pointer transition-colors"
            >
              Exit Practice Mode
            </button>
          )}
        </div>

        {!webUsbSupported && (
          <p className="mt-3 text-xs font-medium text-[#B3321F]">
            WebUSB is unavailable in this browser. Use Chrome on Android (with USB-OTG) or Chrome / Edge / Opera on desktop.
          </p>
        )}
      </div>

      {/* Live USB Packet Bit Inspector */}
      <div className="bg-[#F8FAFB] border border-[#C5CED6] rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#17212B]">USB Control Packet</h2>
          <span className="font-mono text-sm font-bold tabular-nums text-[#17212B]">
            {b0.toString(16).padStart(2, '0')} {b1.toString(16).padStart(2, '0')}{' '}
            {b2.toString(16).padStart(2, '0')}
          </span>
        </div>
        <p className="text-xs text-[#5A6775] mt-1">
          Vendor request 0x06 · value 0x0100 · index 0x0000 (3-byte payload)
        </p>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-xl bg-[#E9EDF0]">
            <div className="text-xs font-semibold text-[#5A6775]">Byte 0 (Arm)</div>
            <div className="font-mono text-base font-bold tabular-nums text-[#17212B] mt-1">
              0x{b0.toString(16).padStart(2, '0')}
            </div>
            <div className="font-mono text-[11px] tabular-nums text-[#5A6775] mt-0.5">
              {b0.toString(2).padStart(8, '0')}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#E9EDF0]">
            <div className="text-xs font-semibold text-[#5A6775]">Byte 1 (Base)</div>
            <div className="font-mono text-base font-bold tabular-nums text-[#17212B] mt-1">
              0x{b1.toString(16).padStart(2, '0')}
            </div>
            <div className="font-mono text-[11px] tabular-nums text-[#5A6775] mt-0.5">
              {b1.toString(2).padStart(8, '0')}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#E9EDF0]">
            <div className="text-xs font-semibold text-[#5A6775]">Byte 2 (LED)</div>
            <div className="font-mono text-base font-bold tabular-nums text-[#17212B] mt-1">
              0x{b2.toString(16).padStart(2, '0')}
            </div>
            <div className="font-mono text-[11px] tabular-nums text-[#5A6775] mt-0.5">
              {b2.toString(2).padStart(8, '0')}
            </div>
          </div>
        </div>
      </div>

      {/* Android Ergonomics & Safety */}
      <div className="bg-[#F8FAFB] border border-[#C5CED6] rounded-2xl divide-y divide-[#C5CED6]/70 overflow-hidden">
        <label className="flex items-center justify-between gap-4 p-4 sm:p-5 cursor-pointer min-h-[64px]">
          <div>
            <div className="font-bold text-sm text-[#17212B]">Haptic Feedback</div>
            <div className="text-xs text-[#5A6775]">
              Tactile vibration pulse on Android when pressing or stopping motors.
            </div>
          </div>
          <input
            type="checkbox"
            checked={hapticsEnabled}
            onChange={(e) => onToggleHaptics(e.target.checked)}
            className="w-5 h-5 accent-[#17212B] shrink-0 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-4 p-4 sm:p-5 cursor-pointer min-h-[64px]">
          <div>
            <div className="font-bold text-sm text-[#17212B]">
              Keep Screen Awake {wakeLockActive ? '· Active' : ''}
            </div>
            <div className="text-xs text-[#5A6775]">
              Prevents Android screen sleep from halting motors mid-operation.
            </div>
          </div>
          <input
            type="checkbox"
            checked={wakeLockEnabled}
            onChange={(e) => onToggleWakeLock(e.target.checked)}
            className="w-5 h-5 accent-[#17212B] shrink-0 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-4 p-4 sm:p-5 cursor-pointer min-h-[64px]">
          <div>
            <div className="font-bold text-sm text-[#17212B]">Gear Guard (5.0s Cutoff)</div>
            <div className="text-xs text-[#5A6775]">
              Auto-stops continuous manual holds after 5 seconds because the arm lacks limit switches.
            </div>
          </div>
          <input
            type="checkbox"
            checked={gearGuardEnabled}
            onChange={(e) => onToggleGearGuard(e.target.checked)}
            className="w-5 h-5 accent-[#17212B] shrink-0 cursor-pointer"
          />
        </label>
      </div>

      {/* Install & Troubleshooting */}
      <div className="bg-[#F8FAFB] border border-[#C5CED6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#17212B]">Install as Android App</h2>
          <p className="text-sm text-[#5A6775] mt-1">
            Install to your Android home screen for full-screen standalone control and offline availability.
          </p>
          <div className="mt-3">
            <PWAInstallButton variant="card" />
          </div>
        </div>

        <div className="pt-4 border-t border-[#C5CED6]/70 space-y-2 text-sm text-[#5A6775]">
          <h3 className="font-bold text-[#17212B]">Troubleshooting Connection</h3>
          <p>
            <strong className="text-[#17212B]">Android:</strong> Use Chrome on Android with a USB-OTG cable or USB-C to USB-A adapter. Make sure the arm’s D-cell batteries are installed and switched on.
          </p>
          <p>
            <strong className="text-[#17212B]">Windows:</strong> Install the WinUSB driver with Zadig (select the OWI-535 device, choose WinUSB).
          </p>
          <p>
            <strong className="text-[#17212B]">Linux:</strong> Add a udev rule{' '}
            <code className="bg-[#DCE2E7] px-1.5 py-0.5 rounded text-xs font-mono text-[#17212B]">
              SUBSYSTEM==&quot;usb&quot;, ATTR{'{'}idVendor{'}'}==&quot;1267&quot;, MODE=&quot;0666&quot;
            </code>
            , then replug the arm.
          </p>
        </div>
      </div>
    </div>
  );
};
