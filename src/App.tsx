import { useState } from 'react';
import { Bot, Gamepad2, ListVideo, SlidersHorizontal, X } from 'lucide-react';
import { ArmSchematic } from './components/ArmSchematic';
import { ControlPad } from './components/ControlPad';
import { HardwarePanel } from './components/HardwarePanel';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SequencesPanel } from './components/SequencesPanel';
import { SetupPanel } from './components/SetupPanel';
import { useArmController } from './hooks/useArmController';
import { AppTab } from './types/arm';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('control');
  const arm = useArmController();

  const statusLabel =
    arm.mode === 'usb'
      ? arm.deviceInfo?.productName || 'USB Connected'
      : arm.mode === 'practice'
      ? 'Practice Mode (No USB)'
      : 'Not connected';

  return (
    <div className="min-h-screen flex flex-col bg-[#E9EDF0] text-[#17212B]">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 h-[52px] lg:h-14 bg-[#17212B] text-[#F8FAFB] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        <span className="text-base sm:text-lg font-extrabold tracking-[0.01em] whitespace-nowrap shrink-0">
          Robotic Arm Controller
        </span>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => setActiveTab('control')}
            className={`py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
              activeTab === 'control'
                ? 'text-[#F4B400] border-[#F4B400]'
                : 'text-[#C9D2DB] border-transparent hover:text-white'
            }`}
          >
            Controls
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sequences')}
            className={`py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
              activeTab === 'sequences'
                ? 'text-[#F4B400] border-[#F4B400]'
                : 'text-[#C9D2DB] border-transparent hover:text-white'
            }`}
          >
            Sequences
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hardware')}
            className={`py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
              activeTab === 'hardware'
                ? 'text-[#F4B400] border-[#F4B400]'
                : 'text-[#C9D2DB] border-transparent hover:text-white'
            }`}
          >
            Arm & USB
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('setup')}
            className={`py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
              activeTab === 'setup'
                ? 'text-[#F4B400] border-[#F4B400]'
                : 'text-[#C9D2DB] border-transparent hover:text-white'
            }`}
          >
            USB & Setup
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {arm.isConnected ? (
            <button
              type="button"
              onClick={arm.disconnect}
              className="min-h-[38px] lg:min-h-[40px] px-4 py-1.5 rounded-lg border-2 border-[#53606E] hover:border-[#F8FAFB] text-[#F8FAFB] font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {arm.mode === 'practice' ? 'Exit Practice' : 'Disconnect'}
            </button>
          ) : (
            <button
              type="button"
              onClick={arm.connectUsb}
              className="min-h-[38px] lg:min-h-[40px] px-4 py-1.5 rounded-lg bg-[#F4B400] hover:bg-[#FFC51F] text-[#17212B] font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Connect USB
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-7 pb-24 lg:pb-10">
        {/* Live Connection & Action Strip */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#C5CED6]">
          <div className="flex items-center gap-2.5 text-sm">
            <span
              aria-hidden="true"
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                arm.mode === 'usb'
                  ? 'bg-[#2F7D4F] ring-4 ring-[#2F7D4F]/20'
                  : arm.mode === 'practice'
                  ? 'bg-[#F4B400] ring-4 ring-[#F4B400]/25'
                  : 'bg-[#6B7785]'
              }`}
            />
            <span className="font-bold text-[#17212B]">{statusLabel}</span>
            <span className="text-[#5A6775] hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="text-xs sm:text-sm text-[#5A6775] hidden sm:inline">
              OWI-535 WebUSB Protocol (VID 0x1267)
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {arm.mode === 'disconnected' && (
              <button
                type="button"
                onClick={arm.enablePracticeMode}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#F8FAFB] border border-[#C5CED6] hover:bg-white text-xs font-bold text-[#17212B] whitespace-nowrap cursor-pointer transition-colors"
              >
                Try Practice Mode
              </button>
            )}
            <PWAInstallButton variant="header" />
          </div>
        </div>

        {/* Active Recording Banner */}
        {arm.isRecording && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-[#17212B] text-[#F8FAFB] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B3321F] animate-pulse" aria-hidden="true" />
              <span>
                Recording routine · <span className="tabular-nums">{arm.recordedStepsCount}</span> steps captured
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('sequences')}
              className="min-h-[36px] px-3 py-1 rounded-lg bg-[#F4B400] text-[#17212B] text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              Save in Sequences
            </button>
          </div>
        )}

        {/* Error Alert */}
        {arm.message && (
          <div
            role="alert"
            className="mb-5 px-4 py-3 rounded-xl bg-[#FBE9E5] border border-[#E3B3A9] text-[#6E1D10] text-sm flex items-start justify-between gap-3"
          >
            <span>{arm.message}</span>
            <button
              type="button"
              onClick={arm.clearMessage}
              aria-label="Dismiss alert"
              className="p-1 rounded hover:bg-[#E3B3A9]/30 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Informational Notice */}
        {arm.notice && !arm.message && (
          <div
            role="status"
            className="mb-5 px-4 py-3 rounded-xl bg-[#F8FAFB] border border-[#C5CED6] text-[#17212B] text-sm flex items-start justify-between gap-3"
          >
            <span>{arm.notice}</span>
            <button
              type="button"
              onClick={arm.clearNotice}
              aria-label="Dismiss notice"
              className="p-1 rounded hover:bg-[#E9EDF0] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tab Views */}
        {activeTab === 'control' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-6 lg:gap-10 items-start">
            <section aria-label="Robotic arm schematic">
              <ArmSchematic
                pose={arm.pose}
                packetBytes={arm.packetBytes}
                ledOn={arm.ledOn}
                holdElapsedMs={arm.holdElapsedMs}
                gearGuardEnabled={arm.gearGuardEnabled}
                gearGuardLimitMs={arm.gearGuardLimitMs}
                onResetPose={arm.resetPose}
              />
            </section>

            <section aria-label="Motor controls">
              <ControlPad
                disabled={!arm.isConnected}
                heldKeys={arm.heldKeys}
                ledOn={arm.ledOn}
                lastPacketHex={arm.lastPacketHex}
                onPressKey={arm.pressKey}
                onReleaseKey={arm.releaseKey}
                onStopAll={() => arm.stopAll(false)}
              />

              <p className="mt-5 text-sm text-[#5A6775] max-w-[60ch]">
                The arm has no limit sensors. Release the button before a joint reaches its end, as a
                clicking gearbox means it has run out of travel and the gears are being stressed.
              </p>
            </section>
          </div>
        )}

        {activeTab === 'sequences' && (
          <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-6 lg:gap-10 items-start">
            <section aria-label="Robotic arm schematic preview" className="hidden lg:block sticky top-20">
              <ArmSchematic
                pose={arm.pose}
                packetBytes={arm.packetBytes}
                ledOn={arm.ledOn}
                holdElapsedMs={arm.holdElapsedMs}
                gearGuardEnabled={arm.gearGuardEnabled}
                gearGuardLimitMs={arm.gearGuardLimitMs}
                onResetPose={arm.resetPose}
              />
            </section>

            <section aria-label="Sequences">
              <SequencesPanel
                isConnected={arm.isConnected}
                sequences={arm.sequences}
                isRecording={arm.isRecording}
                recordedStepsCount={arm.recordedStepsCount}
                playingSequenceId={arm.playingSequenceId}
                playingStepIndex={arm.playingStepIndex}
                onStartRecording={arm.startRecording}
                onStopRecording={arm.stopRecording}
                onPlaySequence={arm.playSequence}
                onStopAll={() => arm.stopAll(false)}
                onDeleteSequence={arm.deleteSequence}
                onJumpToControls={() => setActiveTab('control')}
              />
            </section>
          </div>
        )}

        {activeTab === 'hardware' && (
          <section aria-label="OWI-535 hardware overview">
            <HardwarePanel
              mode={arm.mode}
              onConnectUsb={arm.connectUsb}
              onOpenControls={() => setActiveTab('control')}
              onOpenSetup={() => setActiveTab('setup')}
            />
          </section>
        )}

        {activeTab === 'setup' && (
          <div className="max-w-3xl mx-auto">
            <SetupPanel
              mode={arm.mode}
              webUsbSupported={arm.webUsbSupported}
              deviceInfo={arm.deviceInfo}
              packetBytes={arm.packetBytes}
              hapticsEnabled={arm.hapticsEnabled}
              onToggleHaptics={arm.setHapticsEnabled}
              wakeLockEnabled={arm.wakeLockEnabled}
              onToggleWakeLock={arm.setWakeLockEnabled}
              wakeLockActive={arm.wakeLockActive}
              gearGuardEnabled={arm.gearGuardEnabled}
              onToggleGearGuard={arm.setGearGuardEnabled}
              onEnablePractice={arm.enablePracticeMode}
              onConnectUsb={arm.connectUsb}
              onDisconnect={arm.disconnect}
            />
          </div>
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F8FAFB]/95 backdrop-blur-md border-t border-[#C5CED6] pb-safe"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          <button
            type="button"
            onClick={() => setActiveTab('control')}
            className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              activeTab === 'control' ? 'text-[#17212B] font-bold' : 'text-[#5A6775] font-medium'
            }`}
          >
            {activeTab === 'control' && (
              <span className="absolute top-0 left-4 right-4 h-[3px] bg-[#F4B400] rounded-b" />
            )}
            <Gamepad2 className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] tracking-tight whitespace-nowrap">Controls</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sequences')}
            className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              activeTab === 'sequences' ? 'text-[#17212B] font-bold' : 'text-[#5A6775] font-medium'
            }`}
          >
            {activeTab === 'sequences' && (
              <span className="absolute top-0 left-4 right-4 h-[3px] bg-[#F4B400] rounded-b" />
            )}
            <ListVideo className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] tracking-tight whitespace-nowrap">Sequences</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('hardware')}
            className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              activeTab === 'hardware' ? 'text-[#17212B] font-bold' : 'text-[#5A6775] font-medium'
            }`}
          >
            {activeTab === 'hardware' && (
              <span className="absolute top-0 left-4 right-4 h-[3px] bg-[#F4B400] rounded-b" />
            )}
            <Bot className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] tracking-tight whitespace-nowrap">Arm & USB</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('setup')}
            className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              activeTab === 'setup' ? 'text-[#17212B] font-bold' : 'text-[#5A6775] font-medium'
            }`}
          >
            {activeTab === 'setup' && (
              <span className="absolute top-0 left-4 right-4 h-[3px] bg-[#F4B400] rounded-b" />
            )}
            <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] tracking-tight whitespace-nowrap">Setup</span>
          </button>
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
