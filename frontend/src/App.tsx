import { URLInput } from './components/URLInput';
import { ProcessingStatus } from './components/ProcessingStatus';
import { ResultsView } from './components/ResultsView';
import { useJobPolling } from './hooks/useJobPolling';
import { RotateCcw } from 'lucide-react';

export default function App() {
  const { jobId, jobStatus, error, isSubmitting, submitUrl, reset } = useJobPolling();

  const isProcessing =
    jobStatus &&
    jobStatus.status !== 'complete' &&
    jobStatus.status !== 'failed';

  const isComplete = jobStatus?.status === 'complete';
  const isFailed = jobStatus?.status === 'failed';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-100">
            Reel Eater
          </h1>
          {(jobStatus || error) && (
            <button
              onClick={reset}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm text-gray-300 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              New Analysis
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {/* Initial state: show URL input */}
        {!jobStatus && !error && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-100 mb-2">
                Analyze Any Social Video
              </h2>
              <p className="text-gray-400 max-w-md">
                Paste a video URL from Instagram, TikTok, YouTube, X, or Facebook to get a
                comprehensive content breakdown.
              </p>
            </div>
            <URLInput onSubmit={submitUrl} isSubmitting={isSubmitting} />
          </div>
        )}

        {/* Error state (submission error, not job failure) */}
        {error && !jobStatus && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
            <div className="bg-red-950/50 border border-red-800 rounded-xl p-6 max-w-lg text-center">
              <h3 className="text-red-400 font-semibold mb-2">Error</h3>
              <p className="text-gray-400 text-sm">{error}</p>
            </div>
            <URLInput onSubmit={submitUrl} isSubmitting={isSubmitting} />
          </div>
        )}

        {/* Processing state */}
        {isProcessing && jobStatus && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <ProcessingStatus jobStatus={jobStatus} />
          </div>
        )}

        {/* Failed state */}
        {isFailed && jobStatus && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
            <ProcessingStatus jobStatus={jobStatus} />
            <URLInput onSubmit={submitUrl} isSubmitting={isSubmitting} />
          </div>
        )}

        {/* Complete state: show results */}
        {isComplete && jobStatus?.result && jobId && (
          <ResultsView result={jobStatus.result} jobId={jobId} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-4 text-center text-xs text-gray-600">
        Reel Eater — Social Media Video Analyzer
      </footer>
    </div>
  );
}
