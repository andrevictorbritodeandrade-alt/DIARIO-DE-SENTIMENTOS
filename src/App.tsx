import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Brain,
  Sparkles,
  Save,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Mic,
  MicOff,
  Wind,
  Check,
  X,
  HelpCircle,
  Cloud,
  CloudOff,
  BookOpen,
  TrendingUp,
  Heart,
  Edit3,
  Calendar
} from 'lucide-react';

import { RelatoEntry, GrammarCheckResult } from './types';
import { salvarRelato, buscarRelatos, excluirRelato } from './firebase';
import { checkGrammar } from './services/languageTool';
import { MoodScaleSelector } from './components/MoodScaleSelector';
import { QuickEmotionTags } from './components/QuickEmotionTags';
import { MoodChart } from './components/MoodChart';
import { HistoryList } from './components/HistoryList';
import { BreathingExercise } from './components/BreathingExercise';
import { DailyAffirmationBanner } from './components/DailyAffirmationBanner';
import { HeaderHero } from './components/HeaderHero';

export default function App() {
  // Navigation tab state for focused workflow
  const [activeTab, setActiveTab] = useState<'journal' | 'chart' | 'history'>('journal');

  // Journal form state
  const [scale, setScale] = useState<number>(6);
  const [text, setText] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  // History & cloud sync state
  const [history, setHistory] = useState<RelatoEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);
  const [isConnectedToCloud, setIsConnectedToCloud] = useState<boolean>(true);

  // Grammar check state
  const [grammarResult, setGrammarResult] = useState<GrammarCheckResult | null>(null);
  const [checkingGrammar, setCheckingGrammar] = useState<boolean>(false);
  const [showCorrectionsBox, setShowCorrectionsBox] = useState<boolean>(false);

  // Speech to text state
  const [isListening, setIsListening] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  // Breathing Modal & Self-Care Modal
  const [showBreathingModal, setShowBreathingModal] = useState<boolean>(false);
  const [showTipsModal, setShowTipsModal] = useState<boolean>(false);

  // Draft auto-save indicator
  const [lastAutoSaved, setLastAutoSaved] = useState<string>('');

  // 1. Load draft and scale from local storage on mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem('diario_rascunho');
      if (savedDraft) {
        setText(savedDraft);
      }
      const savedScale = localStorage.getItem('diario_escala');
      if (savedScale) {
        setScale(Number(savedScale) || 6);
      }
      const savedTags = localStorage.getItem('diario_tags');
      if (savedTags) {
        setSelectedTags(JSON.parse(savedTags));
      }
    } catch (e) {
      console.warn('Erro ao carregar rascunho:', e);
    }
  }, []);

  // 2. Autosave draft on text change
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('diario_rascunho', text);
        localStorage.setItem('diario_escala', String(scale));
        localStorage.setItem('diario_tags', JSON.stringify(selectedTags));
        if (text.trim()) {
          const now = new Date();
          setLastAutoSaved(
            `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
          );
        }
      } catch (e) {
        console.warn('Erro no autosave:', e);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [text, scale, selectedTags]);

  // 3. Load history records
  const loadHistoryData = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await buscarRelatos();
      setHistory(res.relatos);
      setIsConnectedToCloud(res.fromFirebase);
    } catch (err: any) {
      console.error('Erro ao buscar histórico:', err);
      setStatusMessage({
        text: `Aviso no histórico: ${err.message || 'Exibindo dados locais'}`,
        type: 'info'
      });
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadHistoryData();
  }, [loadHistoryData]);

  // 4. Voice dictation setup
  const toggleSpeechRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatusMessage({
        text: 'Reconhecimento de voz não é suportado pelo seu navegador.',
        type: 'info'
      });
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'pt-BR';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setStatusMessage({ text: '🎙️ Ouvindo... Fale com tranquilidade.', type: 'info' });
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Erro no microfone:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error('Erro ao iniciar voz:', e);
      setIsListening(false);
    }
  };

  // 5. Handle Tag toggle
  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // 6. Manual Grammar check trigger
  const handleCheckGrammarOnly = async () => {
    if (!text.trim()) {
      setStatusMessage({ text: 'Escreva um relato antes de verificar a ortografia.', type: 'info' });
      return;
    }

    setCheckingGrammar(true);
    setStatusMessage({ text: 'Revisando ortografia e pontuação...', type: 'info' });

    try {
      const result = await checkGrammar(text);
      setGrammarResult(result);
      setShowCorrectionsBox(true);

      if (!result.hasIssues) {
        setStatusMessage({ text: '✨ Ortografia e pontuação sem erros encontrados!', type: 'success' });
      } else {
        setStatusMessage({
          text: `Encontramos ${result.matches.length} sugestão(ões) de melhoria.`,
          type: 'info'
        });
      }
    } catch {
      setStatusMessage({ text: 'Não foi possível verificar a ortografia no momento.', type: 'info' });
    } finally {
      setCheckingGrammar(false);
    }
  };

  // 7. Apply suggested text correction
  const handleApplyGrammarCorrection = () => {
    if (grammarResult?.correctedText) {
      setText(grammarResult.correctedText);
      setShowCorrectionsBox(false);
      setStatusMessage({ text: 'Correções ortográficas aplicadas com sucesso!', type: 'success' });
    }
  };

  // 8. Save Record
  const handleSave = async () => {
    if (saving) return;
    if (!text.trim()) {
      setStatusMessage({ text: 'Por favor, escreva algumas palavras antes de salvar.', type: 'error' });
      return;
    }

    setSaving(true);
    setStatusMessage({ text: 'Salvando no seu diário com segurança...', type: 'info' });

    try {
      let finalText = text;
      try {
        const check = await checkGrammar(text);
        if (check.hasIssues && check.correctedText) {
          finalText = check.correctedText;
        }
      } catch {
        finalText = text;
      }

      const saveResult = await salvarRelato(finalText, scale, selectedTags);

      if (saveResult.success) {
        // Serene celebratory confetti
        try {
          confetti({
            particleCount: 35,
            spread: 50,
            origin: { y: 0.7 },
            colors: ['#0d9488', '#10b981', '#06b6d4', '#6366f1', '#f59e0b']
          });
        } catch {
          // Ignore
        }

        setStatusMessage({
          text:
            saveResult.storageType === 'firebase'
              ? 'Relato salvo com sucesso e sincronizado!'
              : 'Relato salvo com segurança no seu dispositivo!',
          type: 'success'
        });

        // Reset fields
        setText('');
        setScale(6);
        setSelectedTags([]);
        setShowCorrectionsBox(false);
        setGrammarResult(null);

        localStorage.removeItem('diario_rascunho');
        localStorage.removeItem('diario_escala');
        localStorage.removeItem('diario_tags');
        setLastAutoSaved('');

        await loadHistoryData();
      }
    } catch (err: any) {
      console.error('Erro ao salvar:', err);
      setStatusMessage({
        text: `Erro ao salvar: ${err.message || 'Tente novamente'}`,
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  // 9. Clear draft
  const handleClearDraft = () => {
    if (text.trim() && !window.confirm('Deseja descartar este rascunho?')) {
      return;
    }
    setText('');
    setScale(6);
    setSelectedTags([]);
    setShowCorrectionsBox(false);
    setGrammarResult(null);
    localStorage.removeItem('diario_rascunho');
    localStorage.removeItem('diario_escala');
    localStorage.removeItem('diario_tags');
    setLastAutoSaved('');
    setStatusMessage({ text: 'Rascunho descartado.', type: 'info' });
  };

  // 10. Delete entry
  const handleDeleteEntry = async (id: string) => {
    try {
      await excluirRelato(id);
      setHistory((prev) => prev.filter((r) => r.id !== id));
      setStatusMessage({ text: 'Relato removido com sucesso.', type: 'info' });
    } catch (e: any) {
      setStatusMessage({ text: `Erro ao excluir: ${e.message}`, type: 'error' });
    }
  };

  // 11. Load into editor
  const handleLoadIntoEditor = (entry: RelatoEntry) => {
    setText(entry.texto);
    setScale(entry.escala || 6);
    if (entry.tags) {
      setSelectedTags(entry.tags);
    }
    setActiveTab('journal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setStatusMessage({ text: 'Relato carregado no editor para revisão.', type: 'info' });
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  const todayFormattedDate = React.useMemo(() => {
    const now = new Date();
    const raw = now.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }, []);

  return (
    <div className="min-h-screen bg-[#f7faf9] text-stone-800 flex flex-col items-center justify-start p-3 sm:p-6 pb-24 relative overflow-x-hidden">
      {/* Soothing background wellness auras */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-teal-100/40 rounded-full blur-3xl pointer-events-none -z-10 animate-float-slow" />
      <div className="fixed top-1/3 right-1/4 w-[28rem] h-[28rem] bg-emerald-100/30 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-10 left-1/3 w-80 h-80 bg-sky-100/40 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Main Container: Expanded to utilize full screen from edge to edge on desktop */}
      <main id="app-container" className="w-full max-w-7xl 2xl:max-w-[1700px] px-2 sm:px-4 lg:px-8 space-y-6">
        
        {/* Prominent High-Impact Header Hero with Date, GPS Weather & Regulation Tools */}
        <HeaderHero
          isConnectedToCloud={isConnectedToCloud}
          lastAutoSaved={lastAutoSaved}
          onOpenBreathing={() => setShowBreathingModal(true)}
          onOpenTips={() => setShowTipsModal(true)}
        />

        {/* Daily Affirmation & Compassion Banner */}
        <DailyAffirmationBanner />

        {/* Navigation Tabs */}
        <nav
          id="main-navigation-tabs"
          className="flex items-center justify-center p-1.5 bg-stone-200/60 rounded-2xl gap-1 max-w-md mx-auto"
        >
          <button
            id="tab-journal"
            type="button"
            onClick={() => setActiveTab('journal')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
              activeTab === 'journal'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Registrar Hoje</span>
          </button>

          <button
            id="tab-chart"
            type="button"
            onClick={() => setActiveTab('chart')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
              activeTab === 'chart'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Evolução</span>
          </button>

          <button
            id="tab-history"
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
              activeTab === 'history'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Histórico ({history.length})</span>
          </button>
        </nav>

        {/* TAB 1: JOURNAL ENTRY */}
        {activeTab === 'journal' && (
          <section
            id="journal-input-card"
            className="bg-white rounded-3xl p-5 sm:p-7 border border-stone-200/80 shadow-sm shadow-stone-200/50 space-y-6 animate-in fade-in duration-200"
          >
            {/* Mood Scale */}
            <MoodScaleSelector value={scale} onChange={setScale} />

            {/* Quick Context & Sensory Tags */}
            <QuickEmotionTags selectedTags={selectedTags} onToggleTag={handleToggleTag} />

            {/* Text Entry & Dictation */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="relato-textarea"
                  className="text-sm font-semibold text-stone-800 flex items-center gap-1.5"
                >
                  <span>Como foi seu dia? Desabafe ou anote o que quiser</span>
                </label>

                {/* Voice & Grammar utilities */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleSpeechRecognition}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${
                      isListening
                        ? 'bg-rose-500 text-white animate-pulse shadow-xs shadow-rose-300'
                        : 'bg-stone-100 hover:bg-stone-200/80 text-stone-700 border border-stone-200'
                    }`}
                    title="Ditar relato por voz"
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-3.5 h-3.5" />
                        <span>Ouvindo...</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5 text-teal-600" />
                        <span>Ditar por voz</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCheckGrammarOnly}
                    disabled={checkingGrammar || !text.trim()}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 hover:bg-stone-200/80 text-stone-700 border border-stone-200 disabled:opacity-40 transition"
                    title="Revisar ortografia e pontuação"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>{checkingGrammar ? 'Revisando...' : 'Ortografia'}</span>
                  </button>
                </div>
              </div>

              <textarea
                id="relato-textarea"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escreva livremente... Que estímulos chamaram sua atenção hoje? Houve hiperfoco, cansaço ou momentos bons? Sem julgamentos, este espaço é seu..."
                rows={6}
                className="w-full bg-stone-50/70 border border-stone-200/90 focus:border-teal-600 focus:bg-white rounded-2xl p-4 text-sm sm:text-base text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition resize-y leading-relaxed"
              />

              <div className="flex items-center justify-between text-xs text-stone-500 px-1">
                <span>{wordCount} palavras · {charCount} caracteres</span>
                {scale <= 3 && text.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowBreathingModal(true)}
                    className="text-amber-700 hover:text-amber-800 underline font-semibold flex items-center gap-1"
                  >
                    <Wind className="w-3 h-3" />
                    Sentindo sobrecarga? Respire um pouco.
                  </button>
                )}
              </div>
            </div>

            {/* Grammar suggestions box */}
            {showCorrectionsBox && grammarResult && grammarResult.hasIssues && (
              <div
                id="grammar-suggestions-box"
                className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-900 text-xs font-bold">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>Sugestão de ortografia e pontuação (LanguageTool)</span>
                  </div>
                  <button
                    onClick={() => setShowCorrectionsBox(false)}
                    className="text-amber-700 hover:text-amber-900 p-0.5"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-white p-3 rounded-xl border border-amber-200/80 text-xs text-stone-800 leading-relaxed font-sans">
                  {grammarResult.correctedText}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleApplyGrammarCorrection}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 text-white font-bold text-xs hover:bg-amber-700 transition shadow-2xs"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Aplicar correção</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCorrectionsBox(false)}
                    className="px-3 py-1.5 rounded-xl bg-stone-100 text-stone-700 text-xs hover:bg-stone-200 transition font-medium"
                  >
                    Manter como está
                  </button>
                </div>
              </div>
            )}

            {/* Feedback notification message */}
            {statusMessage && (
              <div
                id="status-feedback-banner"
                className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center justify-between transition-all ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : statusMessage.type === 'error'
                    ? 'bg-rose-50 border border-rose-200 text-rose-800'
                    : 'bg-teal-50 border border-teal-200 text-teal-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  {statusMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  ) : statusMessage.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-teal-600 flex-shrink-0" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
                <button
                  onClick={() => setStatusMessage(null)}
                  className="opacity-70 hover:opacity-100 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                id="save-relato-btn"
                type="button"
                onClick={handleSave}
                disabled={saving || !text.trim()}
                className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md shadow-teal-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Gravando no diário...' : 'Guardar Relato'}</span>
              </button>

              <button
                id="clear-draft-btn"
                type="button"
                onClick={handleClearDraft}
                className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-stone-100 hover:bg-stone-200/80 text-stone-600 hover:text-stone-900 border border-stone-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <Trash2 className="w-3.5 h-3.5 text-stone-400" />
                <span>Limpar</span>
              </button>
            </div>
          </section>
        )}

        {/* TAB 2: MOOD EVOLUTION CHART */}
        {activeTab === 'chart' && (
          <div className="animate-in fade-in duration-200">
            <MoodChart history={history} />
          </div>
        )}

        {/* TAB 3: HISTORY LIST */}
        {activeTab === 'history' && (
          <div className="animate-in fade-in duration-200">
            <HistoryList
              history={history}
              loading={loadingHistory}
              onRefresh={loadHistoryData}
              onDelete={handleDeleteEntry}
              onLoadIntoEditor={handleLoadIntoEditor}
            />
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-xs text-stone-500 space-y-1 pt-6 pb-8">
          <p className="flex items-center justify-center gap-1.5">
            <span>Desenvolvido com carinho para mentes neurodivergentes</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </p>
          <p className="text-[11px] text-stone-600">
            Dados protegidos na nuvem com Firestore e cópia local offline de emergência.
          </p>
        </footer>
      </main>

      {/* Sensory Box Breathing Modal */}
      <BreathingExercise
        isOpen={showBreathingModal}
        onClose={() => setShowBreathingModal(false)}
      />

      {/* Self-Care & Neurodivergent Strategies Modal */}
      {showTipsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-md">
          <div className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2 text-teal-800 font-bold text-base">
                <Brain className="w-5 h-5 text-teal-600" />
                <span>Estratégias de Acolhimento & Regulação</span>
              </div>
              <button
                onClick={() => setShowTipsModal(false)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-stone-700 leading-relaxed">
              <div className="p-3.5 bg-rose-50/80 rounded-2xl border border-rose-100 space-y-1">
                <h4 className="font-bold text-rose-900">🎧 Sobrecarga Sensorial (Meltdown / Shutdown)</h4>
                <p>Diminua as luzes, coloque fones com cancelamento de ruído ou som de chuva, e permita-se um tempo longe de exigências sociais.</p>
              </div>

              <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-100 space-y-1">
                <h4 className="font-bold text-amber-900">⏳ Paralisia por Tarefa (TDAH)</h4>
                <p>Divida o próximo passo na menor ação possível (ex: apenas abrir o arquivo ou pegar o caderno). O impulso inicial é o mais pesado.</p>
              </div>

              <div className="p-3.5 bg-teal-50/80 rounded-2xl border border-teal-100 space-y-1">
                <h4 className="font-bold text-teal-900">⚡ Transição de Hiperfoco</h4>
                <p>Ao encerrar um hiperfoco longo, beba um copo d’água, alongue o corpo e dê 5 minutos antes de começar outra tarefa.</p>
              </div>

              <div className="p-3.5 bg-indigo-50/80 rounded-2xl border border-indigo-100 space-y-1">
                <h4 className="font-bold text-indigo-900">💖 Autoaceitação & Validação</h4>
                <p>Dias de baixa energia não diminuem o seu valor. O diário serve para compreender seus ritmos naturais com gentileza.</p>
              </div>
            </div>

            <button
              onClick={() => setShowTipsModal(false)}
              className="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition shadow-sm"
            >
              Compreendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
