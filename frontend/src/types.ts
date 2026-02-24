export interface JobProgress {
  step: string;
  percent: number;
}

export interface JobStatus {
  id: string;
  url: string;
  platform: string | null;
  status: string;
  progress: JobProgress;
  error?: string;
  createdAt: string;
  updatedAt: string;
  result?: AnalysisResult;
}

export interface AnalysisResult {
  videoMetadata: VideoMetadata | null;
  transcript: TranscriptionResult | null;
  framesAnalysis: FrameAnalysisResult | null;
  synthesis: SynthesisResult | null;
}

export interface VideoMetadata {
  title?: string;
  description?: string;
  uploader?: string;
  duration?: number;
  view_count?: number;
  like_count?: number;
  upload_date?: string;
  thumbnail?: string;
  original_url?: string;
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface TranscriptionResult {
  text: string;
  segments: TranscriptSegment[];
  language?: string;
}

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

export interface SynthesisResult {
  overview: {
    one_line_summary: string;
    content_category: string;
    target_audience: string;
    estimated_production_level: string;
    platform_optimization_notes: string;
  };
  transcript: {
    full_text: string;
    segments: Array<{
      timestamp_start: string;
      timestamp_end: string;
      text: string;
      purpose: string;
    }>;
    word_count: number;
    words_per_minute: number;
    speaking_style: string;
  };
  visual_breakdown: {
    scenes: Array<{
      scene_number: number;
      timestamp_range: string;
      description: string;
      frames_included: number[];
      text_on_screen: string[];
      visual_technique: string;
      editing_notes: string;
    }>;
    total_scenes: number;
    avg_scene_duration_seconds: number;
    editing_pace: string;
    visual_style_summary: string;
  };
  content_structure: {
    hook: {
      timestamp: string;
      type: string;
      text: string;
      effectiveness_notes: string;
    };
    body_sections: Array<{
      section_name: string;
      timestamp: string;
      key_points: string[];
      techniques_used: string[];
    }>;
    cta: {
      timestamp: string;
      type: string;
      text: string;
      placement_strategy: string;
    };
    narrative_arc: string;
  };
  engagement_techniques: {
    psychological_triggers: string[];
    retention_hooks: Array<{
      timestamp: string;
      technique: string;
      purpose: string;
    }>;
    pattern_interrupts: Array<{
      timestamp: string;
      type: string;
      description: string;
    }>;
    audience_interaction_prompts: string[];
  };
  production_notes: {
    equipment_likely_used: string;
    editing_software_clues: string;
    caption_style: {
      has_captions: boolean;
      style: string;
      font_style: string;
      position: string;
    };
    music_or_audio: {
      has_background_music: boolean;
      music_type: string;
      music_energy: string;
      music_role: string;
    };
    sound_effects: string[];
  };
  recreate_blueprint: {
    script_template: string;
    shot_list: Array<{
      shot_number: number;
      duration: string;
      shot_type: string;
      action: string;
      text_overlay: string;
      notes: string;
    }>;
    editing_instructions: string;
    key_success_factors: string[];
    adaptation_tips: string;
  };
}
