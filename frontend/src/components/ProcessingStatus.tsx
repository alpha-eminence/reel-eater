import { CheckCircle2, Circle, Loader2, XCircle } from 'lucide-react';
import type { JobStatus } from '../types';

const PIPELINE_STEPS = [
  { key: 'downloading', label: 'Downloading video' },
  { key: 'extracting', label: 'Extracting audio & frames' },
  { key: 'transcribing', label: 'Transcribing speech' },
  { key: 'analyzing', label: 'Analyzing visual content' },
  { key: 'synthesizing', label: 'Generating content breakdown' },
];

const STEP_ORDER: Record<string, number> = {};
PIPELINE_STEPS.forEach((s, i) => {
  STEP_ORDER[s.key] = i;
});
STEP_ORDER['complete'] = PIPELINE_STEPS.length;
STEP_ORDER['failed'] = -1;
STEP_ORDER['queued'] = -1;

interface ProcessingStatusProps {
  jobStatus: JobStatus;
}

export function ProcessingStatus({ jobStatus }: ProcessingStatusProps) {
  const currentStepIndex = STEP_ORDER[jobStatus.status] ?? -1;
  const isFailed = jobStatus.status === 'failed';
  const isComplete = jobStatus.status === 'complete';

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <h3 className="text-lg font-semibold mb-4">
          {isFailed ? 'Processing Failed' : isComplete ? 'Analysis Complete' : 'Processing...'}
        </h3>

        {/* Progress bar */}
        <div className="w-full bg-gray-800 rounded-full h-2 mb-6">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${isFailed ? 'bg-red-500' : 'bg-blue-500'}`}
            style={{ width: `${jobStatus.progress.percent}%` }}
          />
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {PIPELINE_STEPS.map((step, i) => {
            const isActive = i === currentStepIndex;
            const isCompleted = i < currentStepIndex || isComplete;
            const isFailedStep = isFailed && i === currentStepIndex;

            return (
              <div key={step.key} className="flex items-center gap-3">
                {isFailedStep ? (
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                ) : isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                ) : isActive ? (
                  <Loader2 className="w-5 h-5 text-blue-400 animate-spin flex-shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-600 flex-shrink-0" />
                )}
                <span
                  className={
                    isActive
                      ? 'text-blue-400 font-medium'
                      : isCompleted
                        ? 'text-gray-400'
                        : isFailedStep
                          ? 'text-red-400'
                          : 'text-gray-600'
                  }
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {isFailed && jobStatus.error && (
          <div className="mt-4 p-3 bg-red-950 border border-red-800 rounded-lg text-red-300 text-sm">
            {jobStatus.error}
          </div>
        )}
      </div>
    </div>
  );
}
