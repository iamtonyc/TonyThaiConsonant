import { useEffect, useState } from 'react';
import { ConsonantInspector } from './components/ConsonantInspector';
import { ConsonantMap } from './components/ConsonantMap';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReferenceModal } from './components/ReferenceModal';
import { fetchThaiConsonants, type ThaiConsonantEntry } from './data/thaiConsonants';

export default function App() {
  const [consonants, setConsonants] = useState<ThaiConsonantEntry[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'All' | 'Low' | 'Mid' | 'High'>('All');
  const [isReferenceOpen, setIsReferenceOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchThaiConsonants()
      .then((entries) => {
        if (!active) return;
        setConsonants(entries);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load consonant dataset.');
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedEntry =
    consonants.find((entry) => entry.character === selectedCharacter) ?? null;

  const handleStep = (direction: -1 | 1) => {
    if (consonants.length === 0) return;
    if (!selectedCharacter) {
      setSelectedCharacter(consonants[0].character);
      return;
    }
    const currentIndex = consonants.findIndex((c) => c.character === selectedCharacter);
    if (currentIndex === -1) {
      setSelectedCharacter(consonants[0].character);
      return;
    }
    const nextIndex = (currentIndex + direction + consonants.length) % consonants.length;
    setSelectedCharacter(consonants[nextIndex].character);
  };

  return (
    <div className="flex flex-col h-dvh overflow-hidden bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="shrink-0 bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Thai Consonant
          </h1>

          <div className="flex items-center gap-6 shrink-0">
            <button
              type="button"
              onClick={() => setIsReferenceOpen(true)}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Order Chart
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Main Two-Zone Split: Upper Scrollable Map + Lower Inspector */}
      <main className="flex-1 min-h-0 flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-500">
            Loading Thai consonants...
          </div>
        ) : loadError ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
            <p className="text-sm font-medium text-red-700">{loadError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <ConsonantMap
              consonants={consonants}
              selectedCharacter={selectedCharacter}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              onSelect={(entry) => setSelectedCharacter(entry.character)}
            />
            <ConsonantInspector selected={selectedEntry} onStep={handleStep} />
          </>
        )}
      </main>

      <ReferenceModal
        isOpen={isReferenceOpen}
        onClose={() => setIsReferenceOpen(false)}
      />
      <OfflineIndicator />
    </div>
  );
}
