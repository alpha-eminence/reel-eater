import { useState, useCallback } from 'react';
import { Link2, Loader2 } from 'lucide-react';

const PLATFORM_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  x: 'X / Twitter',
  facebook: 'Facebook',
};

function detectPlatform(url: string): string | null {
  if (/instagram\.com/i.test(url)) return 'instagram';
  if (/tiktok\.com|vm\.tiktok/i.test(url)) return 'tiktok';
  if (/youtube\.com|youtu\.be/i.test(url)) return 'youtube';
  if (/x\.com|twitter\.com/i.test(url)) return 'x';
  if (/facebook\.com|fb\.watch/i.test(url)) return 'facebook';
  return null;
}

interface URLInputProps {
  onSubmit: (url: string) => void;
  isSubmitting: boolean;
}

export function URLInput({ onSubmit, isSubmitting }: URLInputProps) {
  const [url, setUrl] = useState('');
  const platform = url ? detectPlatform(url) : null;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (url.trim()) {
        onSubmit(url.trim());
      }
    },
    [url, onSubmit]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      const pasted = e.clipboardData.getData('text').trim();
      if (pasted && /^https?:\/\//i.test(pasted)) {
        setUrl(pasted);
      }
    },
    []
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Link2 className="w-5 h-5 text-gray-500" />
          </div>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onPaste={handlePaste}
            placeholder="Paste a video URL (Instagram, TikTok, YouTube, X, Facebook)"
            className="w-full pl-12 pr-4 py-4 bg-gray-900 border border-gray-700 rounded-xl text-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            disabled={isSubmitting}
          />
        </div>

        {platform && (
          <div className="text-sm text-gray-400">
            Detected platform: <span className="text-blue-400 font-medium">{PLATFORM_LABELS[platform] || platform}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!url.trim() || isSubmitting}
          className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-xl text-lg font-semibold transition-colors flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Submitting...
            </>
          ) : (
            'Analyze Video'
          )}
        </button>
      </form>
    </div>
  );
}
