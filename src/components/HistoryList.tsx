import React, { useState } from 'react';
import { RelatoEntry } from '../types';
import {
  BookOpen,
  RefreshCw,
  Search,
  Trash2,
  Copy,
  Check,
  Calendar,
  FileDown,
  ChevronDown,
  ChevronUp,
  Tag,
  Edit3,
  Heart
} from 'lucide-react';

interface HistoryListProps {
  history: RelatoEntry[];
  loading: boolean;
  onRefresh: () => void;
  onDelete: (id: string) => Promise<void>;
  onLoadIntoEditor: (entry: RelatoEntry) => void;
}

const SCALE_BADGES: Record<
  number,
  { bg: string; text: string; border: string; label: string; emoji: string }
> = {
  1: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', label: 'Crise', emoji: '🌧️' },
  2: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', label: 'Muito Difícil', emoji: '🥀' },
  3: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200', label: 'Desconforto', emoji: '🍂' },
  4: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200', label: 'Baixa Energia', emoji: '☁️' },
  5: { bg: 'bg-teal-50', text: 'text-teal-800', border: 'border-teal-200', label: 'Equilibrado', emoji: '🌱' },
  6: { bg: 'bg-teal-50', text: 'text-teal-800', border: 'border-teal-200', label: 'Tranquilo', emoji: '🌿' },
  7: { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200', label: 'Disposto', emoji: '☀️' },
  8: { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200', label: 'Muito Bem', emoji: '💫' },
  9: { bg: 'bg-indigo-50', text: 'text-indigo-800', border: 'border-indigo-200', label: 'Inspirado', emoji: '🌸' },
  10: { bg: 'bg-sky-50', text: 'text-sky-800', border: 'border-sky-200', label: 'Radiante', emoji: '✨' }
};

export const HistoryList: React.FC<HistoryListProps> = ({
  history,
  loading,
  onRefresh,
  onDelete,
  onLoadIntoEditor
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMood, setFilterMood] = useState<'all' | 'low' | 'mid' | 'high'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const formatDate = (item: RelatoEntry) => {
    try {
      const ts = item.timestamp;
      let date: Date;
      if (ts?.toDate) {
        date = ts.toDate();
      } else if (item.data) {
        date = new Date(item.data);
      } else {
        date = new Date();
      }
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Data recente';
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `diario_sentimentos_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filter items
  const filteredList = history.filter((item) => {
    const scale = item.escala || 5;
    if (filterMood === 'low' && scale > 3) return false;
    if (filterMood === 'mid' && (scale < 4 || scale > 6)) return false;
    if (filterMood === 'high' && scale < 7) return false;

    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const matchText = (item.texto || '').toLowerCase().includes(term);
    const matchTag = (item.tags || []).some((t) => t.toLowerCase().includes(term));
    return matchText || matchTag;
  });

  return (
    <div id="history-list-card" className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/80 shadow-sm shadow-stone-200/50 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-800">
              Seus Relatos Anteriores ({history.length})
            </h2>
            <p className="text-xs text-stone-500">
              Revise suas anotações e identifique padrões de regulação
            </p>
          </div>
        </div>

        {/* Top actions */}
        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <button
              id="export-journal-btn"
              type="button"
              onClick={handleExportJSON}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-stone-100 hover:bg-stone-200/80 text-stone-700 transition"
              title="Baixar backup dos dados em JSON"
            >
              <FileDown className="w-3.5 h-3.5 text-stone-500" />
              <span>Exportar</span>
            </button>
          )}

          <button
            id="refresh-history-btn"
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-800 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* Search & Filter pills */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="search-relatos-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar nos relatos ou tags..."
            className="w-full bg-stone-50 border border-stone-200/80 rounded-2xl pl-9 pr-3 py-2 text-xs sm:text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:border-teal-500 focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { key: 'all', label: 'Todos' },
              { key: 'low', label: 'Desafios (1-3)' },
              { key: 'mid', label: 'Neutros (4-6)' },
              { key: 'high', label: 'Positivos (7-10)' }
            ] as const
          ).map((filter) => (
            <button
              key={filter.key}
              id={`filter-${filter.key}`}
              type="button"
              onClick={() => setFilterMood(filter.key)}
              className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition ${
                filterMood === filter.key
                  ? 'bg-teal-700 text-white shadow-2xs font-semibold'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="text-center py-10 text-stone-500 text-sm space-y-2">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-teal-600" />
          <p>Carregando seus relatos...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredList.length === 0 && (
        <div className="text-center py-12 px-4 rounded-3xl bg-stone-50/60 border border-dashed border-stone-200 text-stone-500 text-sm space-y-2">
          <p className="font-semibold text-stone-700">
            {searchTerm || filterMood !== 'all'
              ? 'Nenhum relato encontrado com esses filtros.'
              : 'Nenhum relato salvo ainda.'}
          </p>
          <p className="text-xs text-stone-400 max-w-sm mx-auto">
            {searchTerm || filterMood !== 'all'
              ? 'Tente ajustar os termos de pesquisa ou selecionar "Todos".'
              : 'Escreva como foi o seu dia e registre seu humor no painel principal acima.'}
          </p>
        </div>
      )}

      {/* Items list */}
      <div className="space-y-3">
        {filteredList.map((doc) => {
          const badge = SCALE_BADGES[doc.escala] || SCALE_BADGES[5];
          const isExpanded = !!expandedIds[doc.id];
          const isLong = (doc.texto || '').length > 220;
          const isDeleting = deletingId === doc.id;

          return (
            <div
              key={doc.id}
              id={`relato-item-${doc.id}`}
              className="p-4 sm:p-5 rounded-2xl bg-stone-50/70 hover:bg-stone-50 border border-stone-200/70 hover:border-stone-300/80 transition-all duration-200 space-y-2.5"
            >
              {/* Item Top Bar */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.bg} ${badge.border} ${badge.text}`}
                  >
                    <span>{badge.emoji}</span>
                    <span>{doc.escala}/10 · {badge.label}</span>
                  </span>

                  <span className="text-xs text-stone-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-stone-400" />
                    {formatDate(doc)}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleCopy(doc.texto, doc.id)}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-white border border-transparent hover:border-stone-200 transition"
                    title="Copiar texto"
                  >
                    {copiedId === doc.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    onClick={() => onLoadIntoEditor(doc)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-teal-800 bg-white hover:bg-teal-50 border border-stone-200 font-medium transition"
                    title="Carregar relato no editor"
                  >
                    <Edit3 className="w-3 h-3 text-teal-600" />
                    <span>Editar</span>
                  </button>

                  <button
                    onClick={async () => {
                      if (window.confirm('Deseja realmente apagar este relato?')) {
                        setDeletingId(doc.id);
                        await onDelete(doc.id);
                        setDeletingId(null);
                      }
                    }}
                    disabled={isDeleting}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition"
                    title="Excluir relato"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Tags */}
              {doc.tags && doc.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {doc.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="inline-flex items-center gap-1 text-[11px] bg-white text-stone-600 border border-stone-200 px-2.5 py-0.5 rounded-full"
                    >
                      <Tag className="w-2.5 h-2.5 text-stone-400" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Text */}
              <div className="text-stone-700 text-sm leading-relaxed whitespace-pre-wrap font-normal">
                {isLong && !isExpanded ? `${doc.texto.slice(0, 220)}...` : doc.texto}
              </div>

              {isLong && (
                <button
                  type="button"
                  onClick={() => toggleExpand(doc.id)}
                  className="inline-flex items-center gap-1 text-xs text-teal-700 hover:text-teal-800 font-semibold"
                >
                  {isExpanded ? (
                    <>
                      <span>Mostrar menos</span>
                      <ChevronUp className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      <span>Ler relato completo</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
