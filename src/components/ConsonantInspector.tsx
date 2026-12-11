import { ArrowLeft, ArrowRight, Loader2, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ConsonantClass, ThaiConsonantEntry } from '../data/thaiConsonants';

interface ConsonantInspectorProps {
  selected: ThaiConsonantEntry | null;
  onStep: (direction: -1 | 1) => void;
}

type PlaybackState = 'idle' | 'loading' | 'playing' | 'error';

function getSwatchStyle(consonantClass: ConsonantClass): string {
  switch (consonantClass) {
    case 'Low':
      return 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]';
    case 'Mid':
      return 'bg-[#FEE2E2] border-[#FCA5A5] text-[#7F1D1D]';
    case 'High':
      return 'bg-[#DBEAFE] border-[#93C5FD] text-[#1E3A8A]';
    case 'Unlisted':
    default:
      return 'bg-slate-100 border-slate-300 text-slate-700';
  }
}

function getClassColorDescriptor(consonantClass: ConsonantClass): string {
  switch (consonantClass) {
    case 'Low':
      return 'Pale Green';
    case 'Mid':
      return 'Pale Red';
    case 'High':
      return 'Pale Blue';
    case 'Unlisted':
    default:
      return 'Not in CSV';
  }
}

function buildGoogleTtsUrl(text: string): string {
  const params = new URLSearchParams({
    ie: 'UTF-8',
    tl: 'th',
    client: 'tw-ob',
    q: text,
  });
  return `https://translate.google.com/translate_tts?${params.toString()}`;
}

export function ConsonantInspector({ selected, onStep }: ConsonantInspectorProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');

  const stopActiveAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlaybackState('idle');
  };

  useEffect(() => {
    stopActiveAudio();
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [selected?.character]);

  const speakWithWebSpeechFallback = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setPlaybackState('error');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'th-TH';
      utterance.rate = 0.85;
      utterance.onstart = () => setPlaybackState('playing');
      utterance.onend = () => setPlaybackState('idle');
      utterance.onerror = () => setPlaybackState('error');
      window.speechSynthesis.speak(utterance);
    } catch {
      setPlaybackState('error');
    }
  };

  const handleListen = async () => {
    if (!selected) return;

    if (playbackState === 'playing' || playbackState === 'loading') {
      stopActiveAudio();
      return;
    }

    const ttsUrl = buildGoogleTtsUrl(selected.character);
    const audio = audioRef.current;

    if (!audio) {
      speakWithWebSpeechFallback(selected.character);
      return;
    }

    setPlaybackState('loading');
    audio.src = ttsUrl;
    audio.load();

    try {
      await audio.play();
      setPlaybackState('playing');
    } catch {
      speakWithWebSpeechFallback(selected.character);
    }
  };

  return (
    <section
      aria-label="Selected consonant details"
      aria-live="polite"
      className="shrink-0 border-t border-slate-200 bg-white max-h-[44dvh] overflow-y-auto sm:max-h-none"
    >
      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => setPlaybackState('idle')}
        onError={() => {
          if (selected && playbackState === 'loading') {
            speakWithWebSpeechFallback(selected.character);
          } else {
            setPlaybackState('idle');
          }
        }}
      />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-5">
        {!selected ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 py-2 sm:py-3 text-slate-600">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                Select a consonant to inspect
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Click any consonant button in the map above to display its Sound, Class, Initial, Final, and Listen audio.
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-400 whitespace-nowrap shrink-0">
              44 consonants · Order.png sequence
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:gap-4">
            {/* Selected Header Row */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                <div
                  className={`w-12 h-12 sm:w-16 sm:h-16 rounded-xl border flex items-center justify-center shrink-0 ${getSwatchStyle(
                    selected.consonantClass
                  )}`}
                >
                  <span
                    lang="th"
                    className="font-[family-name:var(--font-thai)] text-3xl sm:text-[42px] leading-none font-semibold"
                  >
                    {selected.character}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                    <span>#{String(selected.order).padStart(2, '0')} of 44</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans truncate">{selected.readingName}</span>
                    {selected.obsolete && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans text-slate-500">Obsolete</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight mt-0.5">
                    Consonant <span lang="th" className="font-[family-name:var(--font-thai)]">{selected.character}</span>
                  </h2>
                </div>
              </div>

              {/* Prev / Next Navigation */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onStep(-1)}
                  aria-label="Previous consonant"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStep(1)}
                  aria-label="Next consonant"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 5 Fields: Sound, Class, Initial, Final, Link (Listen) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
              {/* Sound */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 sm:px-4 sm:py-3">
                <div className="text-xs font-medium text-slate-500 mb-1">Sound</div>
                <div className="text-sm sm:text-base font-medium text-slate-900 whitespace-pre-line leading-snug">
                  {selected.sound ?? 'Not available in CSV'}
                </div>
              </div>

              {/* Class */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 sm:px-4 sm:py-3">
                <div className="text-xs font-medium text-slate-500 mb-1">Class</div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`w-4 h-4 rounded-xs border shrink-0 ${getSwatchStyle(
                      selected.consonantClass
                    )}`}
                    aria-hidden="true"
                  />
                  <span className="text-sm sm:text-base font-semibold text-slate-900">
                    {selected.inCsv ? selected.consonantClass : 'Unlisted'}
                  </span>
                  <span className="text-xs text-slate-500">
                    ({getClassColorDescriptor(selected.consonantClass)})
                  </span>
                </div>
              </div>

              {/* Initial */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 sm:px-4 sm:py-3">
                <div className="text-xs font-medium text-slate-500 mb-1">Initial</div>
                <div className="text-sm sm:text-base font-semibold font-mono text-slate-900">
                  {selected.initial ?? '—'}
                </div>
              </div>

              {/* Final */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 sm:px-4 sm:py-3">
                <div className="text-xs font-medium text-slate-500 mb-1">Final</div>
                <div className="text-sm sm:text-base font-semibold font-mono text-slate-900">
                  {selected.final ?? '—'}
                </div>
              </div>

              {/* Listen (Google TTS) */}
              <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col justify-between">
                <div className="text-xs font-medium text-slate-500 mb-1">Link</div>
                <button
                  type="button"
                  onClick={handleListen}
                  aria-label={`Listen to ${selected.character} via Google TTS`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-4 decoration-blue-300 hover:decoration-blue-700 transition-colors whitespace-nowrap shrink-0 w-fit cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  {playbackState === 'loading' ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Volume2 className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {playbackState === 'loading'
                      ? 'Loading...'
                      : playbackState === 'playing'
                      ? 'Playing...'
                      : playbackState === 'error'
                      ? 'Audio unavailable'
                      : 'Listen'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
