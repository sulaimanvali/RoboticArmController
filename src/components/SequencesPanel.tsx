import React, { useState } from 'react';
import { Circle, Play, Square, Trash2 } from 'lucide-react';
import { ArmSequence } from '../types/arm';

interface SequencesPanelProps {
  isConnected: boolean;
  sequences: ArmSequence[];
  isRecording: boolean;
  recordedStepsCount: number;
  playingSequenceId: string | null;
  playingStepIndex: number;
  onStartRecording: () => void;
  onStopRecording: (name?: string) => ArmSequence | null;
  onPlaySequence: (seq: ArmSequence) => void;
  onStopAll: () => void;
  onDeleteSequence: (id: string) => void;
  onJumpToControls: () => void;
}

export const SequencesPanel: React.FC<SequencesPanelProps> = ({
  isConnected,
  sequences,
  isRecording,
  recordedStepsCount,
  playingSequenceId,
  playingStepIndex,
  onStartRecording,
  onStopRecording,
  onPlaySequence,
  onStopAll,
  onDeleteSequence,
  onJumpToControls,
}) => {
  const [routineName, setRoutineName] = useState('');
  const [recordNote, setRecordNote] = useState('');

  const handleToggleRecord = () => {
    setRecordNote('');
    if (!isRecording) {
      onStartRecording();
    } else {
      const saved = onStopRecording(routineName);
      if (saved) {
        setRoutineName('');
        setRecordNote(`Saved "${saved.name}" with ${saved.steps.length} steps.`);
      } else {
        setRecordNote('No motor moves were recorded. Hold a joint button while recording.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Recorder Card */}
      <div className="bg-[#F8FAFB] border border-[#C5CED6] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#17212B]">Record Motion Routine</h2>
            <p className="text-sm text-[#5A6775] mt-0.5">
              Start recording, switch to Controls to move the arm, then tap Stop to save.
            </p>
          </div>
          {isRecording && (
            <button
              type="button"
              onClick={onJumpToControls}
              className="px-4 py-2 min-h-[44px] rounded-lg bg-[#F4B400] hover:bg-[#FFC51F] text-[#17212B] font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Controls
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={routineName}
            onChange={(e) => setRoutineName(e.target.value)}
            placeholder="Routine name (optional)"
            disabled={!isConnected}
            aria-label="Routine name"
            className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#C5CED6] bg-white text-sm text-[#17212B] placeholder:text-[#8D98A4] disabled:bg-[#EDF0F3] focus-visible:outline-2 focus-visible:outline-[#2D6CDF]"
          />
          <button
            type="button"
            disabled={!isConnected}
            onClick={handleToggleRecord}
            className={`min-h-[44px] px-5 py-2 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
              isRecording
                ? 'bg-[#B3321F] text-white hover:bg-[#962818]'
                : 'bg-[#17212B] text-[#F8FAFB] hover:bg-[#253342]'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                Stop & Save ({recordedStepsCount})
              </>
            ) : (
              <>
                <Circle className="w-4 h-4 fill-[#F4B400] text-[#F4B400]" aria-hidden="true" />
                Start Recording
              </>
            )}
          </button>
        </div>

        {recordNote && (
          <p className="mt-3 text-sm text-[#17212B] font-medium">{recordNote}</p>
        )}
      </div>

      {/* Saved & Preset Routines */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-[#17212B]">Saved Routines</h2>
          <span className="text-xs font-medium text-[#5A6775] tabular-nums">
            {sequences.length} routines
          </span>
        </div>

        <div className="bg-[#F8FAFB] border border-[#C5CED6] rounded-2xl divide-y divide-[#C5CED6]/70 overflow-hidden">
          {sequences.map((seq) => {
            const isPlaying = playingSequenceId === seq.id;
            const totalMs = seq.steps.reduce((acc, s) => acc + s.durationMs, 0);

            return (
              <div key={seq.id} className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-base text-[#17212B] truncate">{seq.name}</h3>
                    <div className="text-xs text-[#5A6775] mt-0.5 flex items-center gap-2 tabular-nums flex-wrap">
                      <span>{seq.steps.length} steps</span>
                      <span aria-hidden="true">·</span>
                      <span>{(totalMs / 1000).toFixed(1)}s duration</span>
                      <span aria-hidden="true">·</span>
                      <span>{seq.builtIn ? 'Preset' : 'Recorded'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!seq.builtIn && (
                      <button
                        type="button"
                        onClick={() => onDeleteSequence(seq.id)}
                        disabled={isPlaying}
                        aria-label={`Delete ${seq.name}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#C5CED6] text-[#5A6775] hover:text-[#B3321F] hover:border-[#B3321F] disabled:opacity-40 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}

                    {isPlaying ? (
                      <button
                        type="button"
                        onClick={onStopAll}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#B3321F] text-white font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                        Stop
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!isConnected || playingSequenceId !== null}
                        onClick={() => onPlaySequence(seq)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4B400] hover:bg-[#FFC51F] text-[#17212B] font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                        Play
                      </button>
                    )}
                  </div>
                </div>

                {/* Step sequence strip */}
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#5A6775] tabular-nums">
                  {seq.steps.map((step, idx) => {
                    const active = isPlaying && playingStepIndex === idx;
                    return (
                      <span
                        key={idx}
                        className={
                          active
                            ? 'font-bold text-[#17212B] underline decoration-[#F4B400] decoration-2 underline-offset-4'
                            : ''
                        }
                      >
                        {idx + 1}. {step.label} ({(step.durationMs / 1000).toFixed(2)}s)
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
