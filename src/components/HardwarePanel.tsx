import React, { useState } from 'react';
import { Monitor, Smartphone, Usb } from 'lucide-react';
import { ConnectionMode } from '../types/arm';

interface HardwarePanelProps {
  mode: ConnectionMode;
  onConnectUsb: () => void;
  onOpenControls: () => void;
  onOpenSetup: () => void;
}

export const HardwarePanel: React.FC<HardwarePanelProps> = ({
  mode,
  onConnectUsb,
  onOpenControls,
  onOpenSetup,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-6 lg:gap-10 items-start">
      {/* Hardware Photo Card */}
      <div className="bg-[#F8FAFB] border border-[#C5CED6] rounded-2xl p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="text-lg font-bold text-[#17212B]">OWI-535 Robotic Arm</h2>
          <span className="text-xs font-mono font-semibold text-[#5A6775] tabular-nums">
            VID 0x1267
          </span>
        </div>

        <div className="rounded-xl bg-white border border-[#C5CED6]/80 p-4 sm:p-6 flex items-center justify-center min-h-[280px] sm:min-h-[340px]">
          {!imgError ? (
            <img
              src="/assets/aistudio/ic_robot_arm_203c992c.png"
              alt="OWI-535 robotic arm with yellow and black articulated joints, gripper LED, battery base, and rear USB interface board"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="max-h-[340px] w-auto object-contain select-none"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-6 text-[#5A6775]">
              <Usb className="w-10 h-10 mb-2 text-[#17212B]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#17212B]">
                OWI-535 Robotic Arm
              </p>
              <p className="text-xs mt-1">5-axis articulated arm with USB interface</p>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#5A6775]">
          <span>5 DC Motor Axes + Gripper LED</span>
          <span aria-hidden="true">·</span>
          <span>USB-B Control Interface</span>
          <span aria-hidden="true">·</span>
          <span>4× D-Cell Battery Power</span>
        </div>
      </div>

      {/* Direct USB Connection Guide */}
      <div className="space-y-5">
        <div className="bg-[#F8FAFB] border border-[#C5CED6] rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-bold text-[#17212B]">
            Direct USB Connection (PC or Phone)
          </h2>
          <p className="text-sm text-[#5A6775] mt-1.5 leading-relaxed">
            The OWI-535 connects straight to your computer or Android phone over its
            built-in USB interface—no Bluetooth pairing, Wi-Fi bridge, or external microcontroller
            required.
          </p>

          <div className="mt-5 divide-y divide-[#C5CED6]/70 border-t border-[#C5CED6]/70">
            <div className="py-4 flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-[#E9EDF0] flex items-center justify-center shrink-0 mt-0.5">
                <Monitor className="w-5 h-5 text-[#17212B]" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#17212B]">Connect Directly to a PC</h3>
                <p className="text-sm text-[#5A6775] mt-1">
                  Plug the USB-A to USB-B cable from the yellow USB interface module on the arm’s
                  base straight into a USB port on your Windows, Mac, or Linux computer. Switch on
                  the arm’s battery power, then tap <strong className="text-[#17212B]">Connect USB</strong> in Chrome, Edge, or Opera.
                </p>
              </div>
            </div>

            <div className="py-4 flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-[#E9EDF0] flex items-center justify-center shrink-0 mt-0.5">
                <Smartphone className="w-5 h-5 text-[#17212B]" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#17212B]">
                  Connect Directly to an Android Phone
                </h3>
                <p className="text-sm text-[#5A6775] mt-1">
                  Connect the arm’s USB cable directly into your Android phone using a compact{' '}
                  <strong className="text-[#17212B]">USB-C (or Micro-USB) OTG adapter</strong>.
                  Ensure the arm’s D-cell batteries are switched on—USB provides control signals
                  only, while the batteries power the motors—then tap{' '}
                  <strong className="text-[#17212B]">Connect USB</strong> and approve the Android
                  USB permission prompt.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-4 border-t border-[#C5CED6]/70 flex flex-wrap gap-3">
            {mode !== 'usb' ? (
              <button
                type="button"
                onClick={onConnectUsb}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F4B400] hover:bg-[#FFC51F] text-[#17212B] font-bold text-sm whitespace-nowrap cursor-pointer transition-colors"
              >
                Connect USB Arm
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenControls}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#17212B] hover:bg-[#253342] text-[#F8FAFB] font-bold text-sm whitespace-nowrap cursor-pointer transition-colors"
              >
                Open Controls
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSetup}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#C5CED6] bg-white hover:bg-[#E9EDF0] text-[#17212B] font-semibold text-sm whitespace-nowrap cursor-pointer transition-colors"
            >
              Driver & OTG Help
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
