import React from 'react';
import { Tag, Sparkles } from 'lucide-react';

interface QuickEmotionTagsProps {
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
}

const PRESET_TAGS = [
  { id: 'hiperfoco', label: 'Hiperfoco Criativo', emoji: '⚡', color: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100' },
  { id: 'sobrecarga', label: 'Sobrecarga Sensorial', emoji: '🎧', color: 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100' },
  { id: 'bateria_baixa', label: 'Bateria Social Baixa', emoji: '🪫', color: 'bg-orange-50 text-orange-800 border-orange-200 hover:bg-orange-100' },
  { id: 'ansiedade', label: 'Inquietação / Ansiedade', emoji: '🌪️', color: 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100' },
  { id: 'regulacao', label: 'Momento de Calma', emoji: '🧘', color: 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100' },
  { id: 'foco', label: 'Foco & Produtividade', emoji: '🎯', color: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100' },
  { id: 'procrastinacao', label: 'Paralisia por Decisão', emoji: '⏳', color: 'bg-yellow-50 text-yellow-800 border-yellow-200 hover:bg-yellow-100' },
  { id: 'sono', label: 'Cansaço / Pouco Sono', emoji: '💤', color: 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100' },
  { id: 'vitoria', label: 'Pequena Conquista', emoji: '🌱', color: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100' },
  { id: 'medicacao', label: 'Medicação Tomada', emoji: '💊', color: 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100' },
  { id: 'estimulo', label: 'Busca de Estímulo', emoji: '🎨', color: 'bg-pink-50 text-pink-800 border-pink-200 hover:bg-pink-100' },
  { id: 'gratidao', label: 'Sentimento Bom', emoji: '✨', color: 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100' },
];

export const QuickEmotionTags: React.FC<QuickEmotionTagsProps> = ({
  selectedTags,
  onToggleTag
}) => {
  return (
    <div id="quick-emotion-tags" className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
          <Tag className="w-3.5 h-3.5 text-teal-600" />
          <span>Tags Rápidas de Contexto (TDAH & TEA)</span>
        </div>
        <span className="text-[11px] text-stone-600 font-normal">
          {selectedTags.length > 0 ? `${selectedTags.length} selecionada(s)` : 'Opcional'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESET_TAGS.map((tag) => {
          const isSelected = selectedTags.includes(tag.label);
          return (
            <button
              key={tag.id}
              id={`tag-btn-${tag.id}`}
              type="button"
              onClick={() => onToggleTag(tag.label)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border shadow-2xs ${
                isSelected
                  ? 'bg-teal-600 border-teal-600 text-white shadow-sm shadow-teal-600/25 scale-[1.03]'
                  : `${tag.color} text-stone-700`
              }`}
            >
              <span className="text-xs leading-none">{tag.emoji}</span>
              <span>{tag.label}</span>
              {isSelected && <span className="text-[10px] opacity-90 ml-0.5">✓</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
