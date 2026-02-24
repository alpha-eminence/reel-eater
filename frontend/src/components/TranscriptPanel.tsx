import type { SynthesisResult } from '../types';

const PURPOSE_COLORS: Record<string, string> = {
  hook: 'bg-red-900/50 text-red-300 border-red-700',
  context: 'bg-blue-900/50 text-blue-300 border-blue-700',
  main_point: 'bg-green-900/50 text-green-300 border-green-700',
  supporting_detail: 'bg-gray-800 text-gray-300 border-gray-700',
  transition: 'bg-yellow-900/50 text-yellow-300 border-yellow-700',
  cta: 'bg-purple-900/50 text-purple-300 border-purple-700',
  filler: 'bg-gray-800/50 text-gray-500 border-gray-700',
};

interface TranscriptPanelProps {
  synthesis: SynthesisResult;
}

export function TranscriptPanel({ synthesis }: TranscriptPanelProps) {
  const { transcript } = synthesis;

  return (
    <div className="space-y-4">
      {/* Stats bar */}
      <div className="flex flex-wrap gap-4 text-sm text-gray-400">
        <span>{transcript.word_count} words</span>
        <span>{transcript.words_per_minute} wpm</span>
        <span className="capitalize">Style: {transcript.speaking_style}</span>
      </div>

      {/* Segments */}
      <div className="space-y-2">
        {transcript.segments.map((seg, i) => (
          <div
            key={i}
            className={`p-3 rounded-lg border ${PURPOSE_COLORS[seg.purpose] || PURPOSE_COLORS.supporting_detail}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono opacity-70">
                {seg.timestamp_start} - {seg.timestamp_end}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-black/30 capitalize">
                {seg.purpose.replace('_', ' ')}
              </span>
            </div>
            <p className="text-sm">{seg.text}</p>
          </div>
        ))}
      </div>

      {/* Full text */}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-300">
          View full transcript
        </summary>
        <p className="mt-2 p-4 bg-gray-900 rounded-lg text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
          {transcript.full_text}
        </p>
      </details>
    </div>
  );
}
