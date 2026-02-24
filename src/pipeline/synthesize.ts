import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { SYNTHESIS_SYSTEM_PROMPT } from '../prompts/synthesis.js';
import type { VideoMetadata } from './download.js';
import type { TranscriptionResult } from './transcribe.js';
import type { FrameAnalysisResult } from './analyze-frames.js';

export interface SynthesisResult {
  overview: Record<string, unknown>;
  transcript: Record<string, unknown>;
  visual_breakdown: Record<string, unknown>;
  content_structure: Record<string, unknown>;
  engagement_techniques: Record<string, unknown>;
  production_notes: Record<string, unknown>;
  recreate_blueprint: Record<string, unknown>;
}

export async function synthesize(
  videoMetadata: VideoMetadata,
  transcript: TranscriptionResult | null,
  framesAnalysis: FrameAnalysisResult
): Promise<SynthesisResult> {
  const client = new Anthropic({ apiKey: config.anthropicApiKey });

  const userMessage = `## Video Metadata
${JSON.stringify(videoMetadata, null, 2)}

## Transcript
${transcript ? JSON.stringify(transcript, null, 2) : 'No audio/transcript available for this video.'}

## Frame-by-Frame Visual Analysis
${JSON.stringify(framesAnalysis, null, 2)}

Produce the full structured content breakdown.`;

  const response = await client.messages.create({
    model: config.claudeModel,
    max_tokens: 8192,
    system: SYNTHESIS_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage }],
  });

  const textBlock = response.content.find((b) => b.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Claude for synthesis');
  }

  let parsed: SynthesisResult;
  try {
    parsed = JSON.parse(textBlock.text);
  } catch {
    // Retry with a JSON fix request
    const fixResponse = await client.messages.create({
      model: config.claudeModel,
      max_tokens: 8192,
      messages: [
        {
          role: 'user',
          content: `The following text was supposed to be valid JSON but has syntax errors. Fix it and return ONLY the corrected JSON, no explanation:\n\n${textBlock.text}`,
        },
      ],
    });

    const fixBlock = fixResponse.content.find((b) => b.type === 'text');
    if (!fixBlock || fixBlock.type !== 'text') {
      throw new Error('Failed to fix JSON from Claude');
    }

    try {
      parsed = JSON.parse(fixBlock.text);
    } catch {
      throw new Error('Claude returned invalid JSON for synthesis even after fix attempt');
    }
  }

  return parsed;
}
