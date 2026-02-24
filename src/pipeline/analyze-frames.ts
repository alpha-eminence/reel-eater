import fs from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { FRAME_ANALYSIS_SYSTEM_PROMPT } from '../prompts/frame-analysis.js';

export interface FrameAnalysis {
  frame_index: number;
  timestamp: string;
  scene_description: string;
  text_overlays: string[];
  people: {
    count: number;
    description: string;
    facial_expression: string;
    body_language: string;
  };
  setting: string;
  camera_details: {
    shot_type: string;
    angle: string;
    movement: string;
  };
  visual_elements: {
    lighting: string;
    colors_dominant: string[];
    graphics_or_effects: string;
    b_roll: boolean;
  };
  transition_from_previous: string;
  estimated_content_phase: string;
}

export interface FrameAnalysisResult {
  frames: FrameAnalysis[];
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

async function analyzeFrameBatch(
  client: Anthropic,
  framePaths: string[],
  timestamps: string[],
  startIndex: number
): Promise<FrameAnalysis[]> {
  const content: (Anthropic.Messages.TextBlockParam | Anthropic.Messages.ImageBlockParam)[] = [
    {
      type: 'text',
      text: `Analyze these frames extracted from a social media video. Frame timestamps: [${timestamps.join(', ')}]. Frame indices start at ${startIndex}.`,
    },
  ];

  for (const framePath of framePaths) {
    const imageData = fs.readFileSync(framePath).toString('base64');
    content.push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: 'image/jpeg',
        data: imageData,
      },
    });
  }

  const response = await client.messages.create({
    model: config.claudeModel,
    max_tokens: 4096,
    system: FRAME_ANALYSIS_SYSTEM_PROMPT,
    messages: [{ role: 'user', content }],
  });

  const textBlock = response.content.find((b) => b.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Claude for frame analysis');
  }

  let parsed: { frames: FrameAnalysis[] };
  try {
    parsed = JSON.parse(textBlock.text);
  } catch {
    // Retry with a JSON fix request
    const fixResponse = await client.messages.create({
      model: config.claudeModel,
      max_tokens: 4096,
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
      throw new Error('Claude returned invalid JSON for frame analysis even after fix attempt');
    }
  }

  return parsed.frames;
}

export async function analyzeFrames(
  framePaths: string[],
  timestamps: string[]
): Promise<FrameAnalysisResult> {
  const client = new Anthropic({ apiKey: config.anthropicApiKey });

  const batchSize = config.claudeMaxFramesPerBatch;
  const frameChunks = chunkArray(framePaths, batchSize);
  const timestampChunks = chunkArray(timestamps, batchSize);

  const allFrames: FrameAnalysis[] = [];

  for (let i = 0; i < frameChunks.length; i++) {
    const startIndex = i * batchSize;
    const batchFrames = await analyzeFrameBatch(
      client,
      frameChunks[i],
      timestampChunks[i],
      startIndex
    );
    allFrames.push(...batchFrames);
  }

  return { frames: allFrames };
}
