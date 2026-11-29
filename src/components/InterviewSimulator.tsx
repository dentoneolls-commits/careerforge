import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  InterviewQuestionItem,
  MockInterviewEvaluation,
  PlanTier,
} from '../types/career';

interface InterviewSimulatorProps {
  isUnlocked: boolean;
  unlockToken: string | null;
  jobTitle: string;
  questions: InterviewQuestionItem[];
  onOpenCheckout: (plan: PlanTier) => void;
}

const DEFAULT_SAMPLE_QUESTIONS: string[] = [
  'Tell me about a challenging target or deadline you met and how you measured the outcome.',
  'Walk me through a time you improved an inefficient process or solved an unexpected problem.',
  'Why are you the strongest fit for this role, and what would your first 30 days look like?',
];

export function InterviewSimulator({
  isUnlocked,
  unlockToken,
  jobTitle,
  questions,
  onOpenCheckout,
}: InterviewSimulatorProps) {
  const questionChoices =
    questions.length > 0
      ? questions.map((q) => q.question)
      : DEFAULT_SAMPLE_QUESTIONS;

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<MockInterviewEvaluation | null>(null);
  const [isListening, setIsListening] = useState(false);

  const activeQuestion = questionChoices[selectedIdx] || questionChoices[0];

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const handleSelectQuestion = (idx: number) => {
    setSelectedIdx(idx);
    setAnswer('');
    setSecondsLeft(60);
    setTimerRunning(false);
    setEvaluation(null);
    setEvalError(null);
  };

  const handleToggleMic = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setEvalError('Voice dictation is not supported in this browser. Type your response below.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';
    setIsListening(true);
    setEvalError(null);

    rec.onresult = (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  const handleEvaluate = async () => {
    if (answer.trim().length < 15) {
      setEvalError('Please write or speak at least a brief 2-sentence answer to evaluate.');
      return;
    }

    setTimerRunning(false);
    setIsEvaluating(true);
    setEvalError(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (unlockToken) {
        headers.Authorization = `Bearer ${unlockToken}`;
      }
      const res = await fetch('/api/mock-interview/evaluate', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          question: activeQuestion,
          jobTitle: jobTitle || 'Target Role',
          userAnswer: answer,
          secondsUsed: 60 - secondsLeft,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not evaluate response.');
      }
      setEvaluation(data as MockInterviewEvaluation);
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Evaluation failed.');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <section id="interview-prep" className="mt-16 scroll-mt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            Interactive AI Mock Interview Studio
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1">
            Practice Timed Answers &amp; Get Instant 1–10 Scoring
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            Rehearse role-specific questions with a 60-second interview clock and receive instant STAR feedback plus an upgraded executive response.
          </p>
        </div>
      </div>

      <div className="relative bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        {!isUnlocked && (
          <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-display text-sm font-bold text-[#0F172A]">
                  Interview Simulator Locked — Included with Full Access
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Complete payment via M-Pesa Pochi la Biashara or Card to evaluate your live answers.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenCheckout('pro')}
              className="px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Unlock Interview Studio
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question Selector List */}
          <div className="lg:col-span-4 space-y-2">
            <p className="text-xs font-semibold text-slate-500 mb-2">
              Select Practice Question
            </p>
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {questionChoices.map((q, idx) => {
                const active = idx === selectedIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectQuestion(idx)}
                    className={`w-full text-left p-3 rounded-xl border text-xs leading-relaxed transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 text-[#0F172A] font-semibold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-mono-tabular text-blue-600 mr-1.5">
                      Q{String(idx + 1).padStart(2, '0')}.
                    </span>
                    {q}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Practice Stage */}
          <div className="lg:col-span-8 space-y-5">
            <div className="p-5 rounded-xl bg-[#0F172A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-blue-300 font-medium">
                  Active Prompt · {jobTitle || 'Target Role'}
                </p>
                <p className="font-display text-base sm:text-lg font-semibold mt-1 leading-snug">
                  {activeQuestion}
                </p>
              </div>

              {/* 60-Second Timer */}
              <div className="flex items-center gap-3 shrink-0 bg-white/10 rounded-xl px-4 py-2.5">
                <Clock
                  className={`w-4 h-4 ${
                    secondsLeft <= 15 ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                />
                <span className="font-mono-tabular text-xl font-bold">
                  00:{String(secondsLeft).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1 ml-1">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((v) => !v)}
                    aria-label={timerRunning ? 'Pause timer' : 'Start 60s timer'}
                    className="px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-xs font-medium cursor-pointer"
                  >
                    {timerRunning ? 'Pause' : <Play className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(60);
                    }}
                    aria-label="Reset timer"
                    className="p-1 rounded bg-white/15 hover:bg-white/25 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="mock-answer-input"
                  className="text-xs font-semibold text-[#0F172A]"
                >
                  Your Practice Response (Aim for Situation, Task, Action, Result)
                </label>
                <button
                  type="button"
                  onClick={handleToggleMic}
                  disabled={!isUnlocked}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5 text-red-600" />
                      <span>Listening...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-blue-600" />
                      <span>Dictate Answer</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                id="mock-answer-input"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={!isUnlocked}
                rows={5}
                placeholder={
                  isUnlocked
                    ? 'Start the 60s timer and type or dictate your STAR response here...'
                    : 'Unlock the Interview Simulator to practice and score your answers...'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 disabled:opacity-60"
              />
            </div>

            {evalError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {evalError}
              </p>
            )}

            <div className="flex justify-end">
              {isUnlocked ? (
                <button
                  type="button"
                  onClick={handleEvaluate}
                  disabled={isEvaluating}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {isEvaluating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Scoring Your Response...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Score &amp; Improve My Answer</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenCheckout('pro')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Unlock AI Answer Scoring</span>
                </button>
              )}
            </div>

            {/* Instant AI Evaluation Result */}
            {evaluation && (
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <p className="text-xs font-semibold text-blue-600">
                      Confidence &amp; Clarity Score
                    </p>
                    <p className="font-mono-tabular text-3xl font-bold text-[#0F172A] mt-0.5">
                      {evaluation.confidenceClarityScore}
                      <span className="text-base font-normal text-slate-400">/10</span>
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    {(['situation', 'task', 'action', 'result'] as const).map((k) => (
                      <div key={k} className="bg-white border border-slate-200 rounded-lg px-3 py-2">
                        <span className="block font-semibold uppercase text-[10px] text-slate-400">
                          {k}
                        </span>
                        <span className="text-slate-800 font-medium">
                          {evaluation.starBreakdown[k]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40">
                    <p className="font-display font-bold text-emerald-900 mb-2 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>What Worked</span>
                    </p>
                    <ul className="space-y-1.5 text-emerald-950 list-disc pl-4">
                      {evaluation.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40">
                    <p className="font-display font-bold text-amber-900 mb-2">
                      Specific Fixes
                    </p>
                    <ul className="space-y-1.5 text-amber-950 list-disc pl-4">
                      {evaluation.improvements.map((imp, i) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40">
                  <p className="font-display text-xs font-bold text-blue-900 mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <span>Upgraded Executive Response</span>
                  </p>
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {evaluation.improvedAnswer}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
