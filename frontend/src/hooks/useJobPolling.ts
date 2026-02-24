import { useState, useEffect, useCallback, useRef } from 'react';
import type { JobStatus } from '../types';

const API_BASE = '/api';
const POLL_INTERVAL = 2000;

const TERMINAL_STATUSES = new Set(['complete', 'failed']);

export function useJobPolling() {
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<JobStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const pollJob = useCallback(async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/jobs/${id}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const data: JobStatus = await res.json();
      setJobStatus(data);
      setError(null);

      if (TERMINAL_STATUSES.has(data.status)) {
        stopPolling();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch job status');
    }
  }, [stopPolling]);

  const submitUrl = useCallback(async (url: string) => {
    setIsSubmitting(true);
    setError(null);
    setJobStatus(null);
    stopPolling();

    try {
      const res = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      const newJobId = data.jobId;
      setJobId(newJobId);

      // If cached, set the status right away then poll once
      if (data.cached) {
        await pollJob(newJobId);
      } else {
        // Start polling
        await pollJob(newJobId);
        intervalRef.current = setInterval(() => pollJob(newJobId), POLL_INTERVAL);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit URL');
    } finally {
      setIsSubmitting(false);
    }
  }, [pollJob, stopPolling]);

  const reset = useCallback(() => {
    stopPolling();
    setJobId(null);
    setJobStatus(null);
    setError(null);
  }, [stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  return {
    jobId,
    jobStatus,
    error,
    isSubmitting,
    submitUrl,
    reset,
  };
}
