import type { SynthesisResult } from '../types';

interface ContentBreakdownProps {
  synthesis: SynthesisResult;
}

export function ContentBreakdown({ synthesis }: ContentBreakdownProps) {
  const { content_structure, engagement_techniques } = synthesis;

  return (
    <div className="space-y-6">
      {/* Hook */}
      <div className="bg-red-950/30 border border-red-800/50 rounded-xl p-4">
        <h4 className="text-red-400 font-semibold mb-2 flex items-center gap-2">
          Hook
          <span className="text-xs font-mono text-red-500">{content_structure.hook.timestamp}</span>
        </h4>
        <p className="text-gray-200 text-sm mb-2">"{content_structure.hook.text}"</p>
        <div className="text-xs text-gray-400 space-y-1">
          <div>Type: <span className="text-gray-300 capitalize">{content_structure.hook.type.replace('_', ' ')}</span></div>
          <div>Why it works: <span className="text-gray-300">{content_structure.hook.effectiveness_notes}</span></div>
        </div>
      </div>

      {/* Body sections */}
      <div className="space-y-3">
        <h4 className="text-gray-300 font-semibold">Body Sections</h4>
        {content_structure.body_sections.map((section, i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-blue-400 font-medium">{section.section_name}</span>
              <span className="text-xs font-mono text-gray-500">{section.timestamp}</span>
            </div>
            <ul className="text-sm text-gray-400 list-disc list-inside space-y-1 mb-2">
              {section.key_points.map((point, j) => (
                <li key={j}>{point}</li>
              ))}
            </ul>
            {section.techniques_used.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {section.techniques_used.map((tech, j) => (
                  <span key={j} className="text-xs px-2 py-0.5 rounded-full bg-blue-900/40 text-blue-300 border border-blue-700/50">
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="bg-purple-950/30 border border-purple-800/50 rounded-xl p-4">
        <h4 className="text-purple-400 font-semibold mb-2 flex items-center gap-2">
          Call to Action
          <span className="text-xs font-mono text-purple-500">{content_structure.cta.timestamp}</span>
        </h4>
        <p className="text-gray-200 text-sm mb-2">"{content_structure.cta.text}"</p>
        <div className="text-xs text-gray-400 space-y-1">
          <div>Type: <span className="text-gray-300 capitalize">{content_structure.cta.type.replace('_', ' ')}</span></div>
          <div>Strategy: <span className="text-gray-300">{content_structure.cta.placement_strategy}</span></div>
        </div>
      </div>

      {/* Narrative arc */}
      <div className="text-sm text-gray-400">
        Narrative Arc: <span className="text-gray-200 capitalize">{content_structure.narrative_arc.replace(/[-_]/g, ' ')}</span>
      </div>

      {/* Engagement Techniques */}
      <div className="space-y-4">
        <h4 className="text-gray-300 font-semibold">Engagement Techniques</h4>

        {/* Psychological triggers */}
        <div className="flex flex-wrap gap-2">
          {engagement_techniques.psychological_triggers.map((trigger, i) => (
            <span key={i} className="text-xs px-3 py-1 rounded-full bg-orange-900/40 text-orange-300 border border-orange-700/50">
              {trigger}
            </span>
          ))}
        </div>

        {/* Retention hooks */}
        {engagement_techniques.retention_hooks.length > 0 && (
          <div className="space-y-2">
            <h5 className="text-sm text-gray-400">Retention Hooks</h5>
            {engagement_techniques.retention_hooks.map((hook, i) => (
              <div key={i} className="bg-gray-900 rounded-lg p-3 text-sm">
                <span className="font-mono text-xs text-gray-500 mr-2">{hook.timestamp}</span>
                <span className="text-gray-300">{hook.technique}</span>
                <p className="text-gray-500 text-xs mt-1">{hook.purpose}</p>
              </div>
            ))}
          </div>
        )}

        {/* Pattern interrupts */}
        {engagement_techniques.pattern_interrupts.length > 0 && (
          <div className="space-y-2">
            <h5 className="text-sm text-gray-400">Pattern Interrupts</h5>
            {engagement_techniques.pattern_interrupts.map((pi, i) => (
              <div key={i} className="bg-gray-900 rounded-lg p-3 text-sm">
                <span className="font-mono text-xs text-gray-500 mr-2">{pi.timestamp}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-400 mr-2">{pi.type}</span>
                <span className="text-gray-300">{pi.description}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
