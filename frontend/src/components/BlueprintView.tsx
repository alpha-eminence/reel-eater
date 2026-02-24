import { Copy, Check } from 'lucide-react';
import { useState, useCallback } from 'react';
import type { SynthesisResult } from '../types';

interface BlueprintViewProps {
  synthesis: SynthesisResult;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className="text-xs flex items-center gap-1 px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-400 transition-colors"
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export function BlueprintView({ synthesis }: BlueprintViewProps) {
  const { recreate_blueprint, production_notes } = synthesis;

  const shotListMarkdown = recreate_blueprint.shot_list
    .map(
      (shot) =>
        `${shot.shot_number}. **${shot.shot_type}** (${shot.duration})\n   Action: ${shot.action}\n   Text: ${shot.text_overlay}\n   Notes: ${shot.notes}`
    )
    .join('\n\n');

  return (
    <div className="space-y-6">
      {/* Script template */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-gray-300 font-semibold">Script Template</h4>
          <CopyButton text={recreate_blueprint.script_template} />
        </div>
        <div className="bg-gray-900 rounded-lg p-4 text-sm text-gray-300 whitespace-pre-wrap border border-gray-800">
          {recreate_blueprint.script_template}
        </div>
      </div>

      {/* Shot list */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-gray-300 font-semibold">Shot List</h4>
          <CopyButton text={shotListMarkdown} />
        </div>
        <div className="space-y-2">
          {recreate_blueprint.shot_list.map((shot, i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-blue-400 font-mono text-sm">#{shot.shot_number}</span>
                <span className="text-gray-300 font-medium text-sm">{shot.shot_type}</span>
                <span className="text-xs text-gray-500">{shot.duration}</span>
              </div>
              <div className="text-sm text-gray-400 space-y-1">
                <div>Action: <span className="text-gray-300">{shot.action}</span></div>
                {shot.text_overlay && (
                  <div>Text: <span className="text-yellow-300">{shot.text_overlay}</span></div>
                )}
                {shot.notes && (
                  <div className="text-xs text-gray-500 italic">{shot.notes}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editing instructions */}
      <div>
        <h4 className="text-gray-300 font-semibold mb-2">Editing Instructions</h4>
        <div className="bg-gray-900 rounded-lg p-4 text-sm text-gray-400 whitespace-pre-wrap border border-gray-800">
          {recreate_blueprint.editing_instructions}
        </div>
      </div>

      {/* Key success factors */}
      <div>
        <h4 className="text-gray-300 font-semibold mb-2">Key Success Factors</h4>
        <ul className="space-y-1">
          {recreate_blueprint.key_success_factors.map((factor, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span className="text-green-500 mt-1">+</span>
              <span className="text-gray-300">{factor}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Adaptation tips */}
      <div>
        <h4 className="text-gray-300 font-semibold mb-2">Adaptation Tips</h4>
        <p className="text-sm text-gray-400">{recreate_blueprint.adaptation_tips}</p>
      </div>

      {/* Production notes */}
      <div className="border-t border-gray-800 pt-4">
        <h4 className="text-gray-300 font-semibold mb-3">Production Notes</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-900 rounded-lg p-3">
            <div className="text-gray-500 text-xs mb-1">Equipment</div>
            <div className="text-gray-300">{production_notes.equipment_likely_used}</div>
          </div>
          <div className="bg-gray-900 rounded-lg p-3">
            <div className="text-gray-500 text-xs mb-1">Editing Software</div>
            <div className="text-gray-300">{production_notes.editing_software_clues}</div>
          </div>
          <div className="bg-gray-900 rounded-lg p-3">
            <div className="text-gray-500 text-xs mb-1">Captions</div>
            <div className="text-gray-300">
              {production_notes.caption_style.has_captions
                ? `${production_notes.caption_style.style} — ${production_notes.caption_style.font_style} (${production_notes.caption_style.position})`
                : 'None'}
            </div>
          </div>
          <div className="bg-gray-900 rounded-lg p-3">
            <div className="text-gray-500 text-xs mb-1">Music / Audio</div>
            <div className="text-gray-300">
              {production_notes.music_or_audio.has_background_music
                ? `${production_notes.music_or_audio.music_type} — ${production_notes.music_or_audio.music_energy} (${production_notes.music_or_audio.music_role})`
                : 'No background music'}
            </div>
          </div>
        </div>
        {production_notes.sound_effects.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {production_notes.sound_effects.map((sfx, i) => (
              <span key={i} className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-400">
                {sfx}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
