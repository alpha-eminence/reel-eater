import { useState, useCallback } from 'react';
import { Download } from 'lucide-react';
import type { AnalysisResult, SynthesisResult } from '../types';
import { TranscriptPanel } from './TranscriptPanel';
import { FrameTimeline } from './FrameTimeline';
import { ContentBreakdown } from './ContentBreakdown';
import { BlueprintView } from './BlueprintView';

type Tab = 'overview' | 'transcript' | 'visual' | 'structure' | 'engagement' | 'blueprint';

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'transcript', label: 'Transcript' },
  { key: 'visual', label: 'Visual Timeline' },
  { key: 'structure', label: 'Content Structure' },
  { key: 'engagement', label: 'Engagement' },
  { key: 'blueprint', label: 'Recreate Blueprint' },
];

interface ResultsViewProps {
  result: AnalysisResult;
  jobId: string;
}

export function ResultsView({ result, jobId }: ResultsViewProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const synthesis = result.synthesis as SynthesisResult | null;
  const framesAnalysis = result.framesAnalysis;

  const handleExport = useCallback(() => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reel-eater-analysis-${jobId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [result, jobId]);

  if (!synthesis) {
    return (
      <div className="text-center text-gray-400 py-8">
        Analysis data is incomplete.
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Header with export */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-100">Analysis Results</h2>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm text-gray-300 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export JSON
        </button>
      </div>

      {/* Video metadata bar */}
      {result.videoMetadata && (
        <div className="bg-gray-900 rounded-lg p-3 mb-4 flex flex-wrap gap-4 text-sm text-gray-400 border border-gray-800">
          {result.videoMetadata.title && (
            <span className="text-gray-200 font-medium">{result.videoMetadata.title}</span>
          )}
          {result.videoMetadata.uploader && <span>by {result.videoMetadata.uploader}</span>}
          {result.videoMetadata.duration && <span>{Math.round(result.videoMetadata.duration)}s</span>}
          {result.videoMetadata.view_count != null && (
            <span>{result.videoMetadata.view_count.toLocaleString()} views</span>
          )}
        </div>
      )}

      {/* Tab bar */}
      <div className="flex gap-1 overflow-x-auto border-b border-gray-800 mb-6">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
              activeTab === tab.key
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="min-h-[300px]">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
              <h3 className="text-lg font-semibold text-gray-200 mb-4">
                {synthesis.overview.one_line_summary}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Category: </span>
                  <span className="text-gray-300 capitalize">{synthesis.overview.content_category}</span>
                </div>
                <div>
                  <span className="text-gray-500">Target Audience: </span>
                  <span className="text-gray-300">{synthesis.overview.target_audience}</span>
                </div>
                <div>
                  <span className="text-gray-500">Production Level: </span>
                  <span className="text-gray-300 capitalize">{synthesis.overview.estimated_production_level}</span>
                </div>
                <div>
                  <span className="text-gray-500">Visual Style: </span>
                  <span className="text-gray-300">{synthesis.visual_breakdown.visual_style_summary}</span>
                </div>
              </div>
              {synthesis.overview.platform_optimization_notes && (
                <div className="mt-4 text-sm">
                  <span className="text-gray-500">Platform Optimization: </span>
                  <span className="text-gray-400">{synthesis.overview.platform_optimization_notes}</span>
                </div>
              )}
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-gray-900 rounded-lg p-3 text-center border border-gray-800">
                <div className="text-2xl font-bold text-blue-400">{synthesis.visual_breakdown.total_scenes}</div>
                <div className="text-xs text-gray-500">Scenes</div>
              </div>
              <div className="bg-gray-900 rounded-lg p-3 text-center border border-gray-800">
                <div className="text-2xl font-bold text-green-400">{synthesis.transcript.word_count}</div>
                <div className="text-xs text-gray-500">Words</div>
              </div>
              <div className="bg-gray-900 rounded-lg p-3 text-center border border-gray-800">
                <div className="text-2xl font-bold text-yellow-400">{synthesis.visual_breakdown.avg_scene_duration_seconds}s</div>
                <div className="text-xs text-gray-500">Avg Scene</div>
              </div>
              <div className="bg-gray-900 rounded-lg p-3 text-center border border-gray-800">
                <div className="text-2xl font-bold text-purple-400">{synthesis.engagement_techniques.retention_hooks.length}</div>
                <div className="text-xs text-gray-500">Retention Hooks</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'transcript' && <TranscriptPanel synthesis={synthesis} />}

        {activeTab === 'visual' && framesAnalysis && (
          <FrameTimeline frames={framesAnalysis.frames} jobId={jobId} />
        )}

        {activeTab === 'structure' && <ContentBreakdown synthesis={synthesis} />}

        {activeTab === 'engagement' && (
          <ContentBreakdown synthesis={synthesis} />
        )}

        {activeTab === 'blueprint' && <BlueprintView synthesis={synthesis} />}
      </div>
    </div>
  );
}
