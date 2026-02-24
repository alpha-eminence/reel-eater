import { describe, it, expect } from 'vitest';
import { FRAME_ANALYSIS_SYSTEM_PROMPT } from '../prompts/frame-analysis.js';
import { SYNTHESIS_SYSTEM_PROMPT } from '../prompts/synthesis.js';

describe('Frame Analysis Prompt', () => {
  it('should be a non-empty string', () => {
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toBeTypeOf('string');
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT.length).toBeGreaterThan(100);
  });

  it('should mention JSON output format', () => {
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('JSON');
  });

  it('should mention frames analysis structure', () => {
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('frames');
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('frame_index');
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('timestamp');
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('scene_description');
  });

  it('should mention text overlays', () => {
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('text_overlays');
  });

  it('should mention content phases', () => {
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('hook');
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('cta');
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('main_content');
  });

  it('should instruct JSON-only output', () => {
    expect(FRAME_ANALYSIS_SYSTEM_PROMPT).toContain('Respond ONLY with valid JSON');
  });
});

describe('Synthesis Prompt', () => {
  it('should be a non-empty string', () => {
    expect(SYNTHESIS_SYSTEM_PROMPT).toBeTypeOf('string');
    expect(SYNTHESIS_SYSTEM_PROMPT.length).toBeGreaterThan(100);
  });

  it('should mention all major output sections', () => {
    const sections = [
      'overview',
      'transcript',
      'visual_breakdown',
      'content_structure',
      'engagement_techniques',
      'production_notes',
      'recreate_blueprint',
    ];

    for (const section of sections) {
      expect(SYNTHESIS_SYSTEM_PROMPT).toContain(section);
    }
  });

  it('should mention the hook analysis', () => {
    expect(SYNTHESIS_SYSTEM_PROMPT).toContain('hook');
    expect(SYNTHESIS_SYSTEM_PROMPT).toContain('effectiveness_notes');
  });

  it('should mention the recreate blueprint as most valuable', () => {
    expect(SYNTHESIS_SYSTEM_PROMPT).toContain('recreate_blueprint');
    expect(SYNTHESIS_SYSTEM_PROMPT).toContain('MOST VALUABLE');
  });

  it('should mention shot list', () => {
    expect(SYNTHESIS_SYSTEM_PROMPT).toContain('shot_list');
    expect(SYNTHESIS_SYSTEM_PROMPT).toContain('shot_number');
  });

  it('should instruct JSON-only output', () => {
    expect(SYNTHESIS_SYSTEM_PROMPT).toContain('Respond ONLY with valid JSON');
  });
});
