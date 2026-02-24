import { useState } from 'react';
import type { FrameAnalysis } from '../types';

const PHASE_COLORS: Record<string, string> = {
  hook: 'border-red-500 bg-red-500/10',
  setup: 'border-yellow-500 bg-yellow-500/10',
  main_content: 'border-blue-500 bg-blue-500/10',
  demonstration: 'border-green-500 bg-green-500/10',
  proof: 'border-emerald-500 bg-emerald-500/10',
  cta: 'border-purple-500 bg-purple-500/10',
  outro: 'border-gray-500 bg-gray-500/10',
};

interface FrameTimelineProps {
  frames: FrameAnalysis[];
  jobId: string;
}

export function FrameTimeline({ frames, jobId }: FrameTimelineProps) {
  const [selectedFrame, setSelectedFrame] = useState<number | null>(null);
  const selected = selectedFrame !== null ? frames[selectedFrame] : null;

  return (
    <div className="space-y-4">
      {/* Horizontal scroll strip */}
      <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-thin">
        {frames.map((frame, i) => {
          const phase = frame.estimated_content_phase || 'main_content';
          const colorClass = PHASE_COLORS[phase] || PHASE_COLORS.main_content;

          return (
            <button
              key={i}
              onClick={() => setSelectedFrame(i === selectedFrame ? null : i)}
              className={`flex-shrink-0 w-28 rounded-lg border-2 overflow-hidden transition-all ${
                i === selectedFrame ? 'ring-2 ring-blue-400 ' + colorClass : 'border-gray-700 hover:border-gray-500'
              }`}
            >
              <img
                src={`/api/jobs/${jobId}/frames/${i}`}
                alt={`Frame ${i}`}
                className="w-full h-16 object-cover"
                loading="lazy"
              />
              <div className="p-1 text-center">
                <div className="text-xs font-mono text-gray-400">
                  {frame.timestamp}
                </div>
                <div className="text-[10px] text-gray-500 capitalize truncate">
                  {phase.replace('_', ' ')}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Phase legend */}
      <div className="flex flex-wrap gap-2 text-xs">
        {Object.entries(PHASE_COLORS).map(([phase, cls]) => (
          <span key={phase} className={`px-2 py-1 rounded border capitalize ${cls}`}>
            {phase.replace('_', ' ')}
          </span>
        ))}
      </div>

      {/* Selected frame detail */}
      {selected && (
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <div className="flex gap-4">
            <img
              src={`/api/jobs/${jobId}/frames/${selectedFrame}`}
              alt={`Frame ${selectedFrame}`}
              className="w-48 h-auto rounded-lg flex-shrink-0"
            />
            <div className="space-y-2 text-sm min-w-0">
              <h4 className="font-semibold text-gray-200">
                Frame {selected.frame_index} — {selected.timestamp}
              </h4>
              <p className="text-gray-400">{selected.scene_description}</p>

              {selected.text_overlays.length > 0 && (
                <div>
                  <span className="text-gray-500">Text on screen: </span>
                  <span className="text-yellow-300">{selected.text_overlays.join(' | ')}</span>
                </div>
              )}

              <div className="text-gray-500">
                <span>Setting: </span>
                <span className="text-gray-300">{selected.setting}</span>
              </div>

              <div className="text-gray-500">
                <span>Camera: </span>
                <span className="text-gray-300">
                  {selected.camera_details.shot_type}, {selected.camera_details.angle}
                  {selected.camera_details.movement !== 'static' && `, ${selected.camera_details.movement}`}
                </span>
              </div>

              {selected.people.count > 0 && (
                <div className="text-gray-500">
                  <span>People: </span>
                  <span className="text-gray-300">{selected.people.description}</span>
                </div>
              )}

              <div className="text-gray-500">
                <span>Transition: </span>
                <span className="text-gray-300">{selected.transition_from_previous}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
