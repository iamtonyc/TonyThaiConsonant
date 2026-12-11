import type { ConsonantClass, ThaiConsonantEntry } from '../data/thaiConsonants';

interface ConsonantMapProps {
  consonants: ThaiConsonantEntry[];
  selectedCharacter: string | null;
  activeFilter: 'All' | 'Low' | 'Mid' | 'High';
  onFilterChange: (filter: 'All' | 'Low' | 'Mid' | 'High') => void;
  onSelect: (entry: ThaiConsonantEntry) => void;
}

function getButtonClassStyles(consonantClass: ConsonantClass, isSelected: boolean): string {
  const baseRing = isSelected
    ? 'ring-2 ring-slate-900 ring-offset-2 ring-offset-slate-50 shadow-sm -translate-y-0.5'
    : 'hover:-translate-y-0.5';

  switch (consonantClass) {
    case 'Low':
      // Pale green
      return `bg-[#DCFCE7] hover:bg-[#BBF7D0] border-[#86EFAC] text-[#14532D] ${baseRing}`;
    case 'Mid':
      // Pale red
      return `bg-[#FEE2E2] hover:bg-[#FECACA] border-[#FCA5A5] text-[#7F1D1D] ${baseRing}`;
    case 'High':
      // Pale blue
      return `bg-[#DBEAFE] hover:bg-[#BFDBFE] border-[#93C5FD] text-[#1E3A8A] ${baseRing}`;
    case 'Unlisted':
    default:
      return `bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700 ${baseRing}`;
  }
}

export function ConsonantMap({
  consonants,
  selectedCharacter,
  activeFilter,
  onFilterChange,
  onSelect,
}: ConsonantMapProps) {
  const counts = {
    All: consonants.length,
    Low: consonants.filter((c) => c.consonantClass === 'Low').length,
    Mid: consonants.filter((c) => c.consonantClass === 'Mid').length,
    High: consonants.filter((c) => c.consonantClass === 'High').length,
  };

  const visibleConsonants =
    activeFilter === 'All'
      ? consonants
      : consonants.filter((c) => c.consonantClass === activeFilter);

  return (
    <section
      aria-label="Thai consonant order map"
      className="flex-1 min-h-0 overflow-y-auto consonant-scroll bg-slate-50"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        {/* Workspace Toolbar: Filter controls & Class Color Legend */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 mb-5 border-b border-slate-200">
          <div
            role="group"
            aria-label="Filter consonants by class"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start"
          >
            {(['All', 'Low', 'Mid', 'High'] as const).map((tab) => {
              const active = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onFilterChange(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab} <span className="font-mono tabular-nums opacity-75">({counts[tab]})</span>
                </button>
              );
            })}
          </div>

          {/* Unboxed Class Color Key */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-3 h-3 rounded-xs bg-[#DCFCE7] border border-[#86EFAC] inline-block" aria-hidden="true" />
              <span>Low · Pale Green</span>
            </span>
            <span aria-hidden="true" className="text-slate-300 hidden sm:inline">/</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-3 h-3 rounded-xs bg-[#FEE2E2] border border-[#FCA5A5] inline-block" aria-hidden="true" />
              <span>Mid · Pale Red</span>
            </span>
            <span aria-hidden="true" className="text-slate-300 hidden sm:inline">/</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-3 h-3 rounded-xs bg-[#DBEAFE] border border-[#93C5FD] inline-block" aria-hidden="true" />
              <span>High · Pale Blue</span>
            </span>
          </div>
        </div>

        {/* 44-Consonant Grid following exact Order.png sequence (8 columns on desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-3.5 pb-4">
          {visibleConsonants.map((item) => {
            const isSelected = selectedCharacter === item.character;
            const colorClasses = getButtonClassStyles(item.consonantClass, isSelected);

            return (
              <button
                key={item.character}
                type="button"
                onClick={() => onSelect(item)}
                aria-pressed={isSelected}
                aria-label={`Consonant ${item.character}, Class ${item.consonantClass}`}
                className={`group relative flex flex-col items-center justify-between rounded-xl border p-3 min-h-[96px] sm:min-h-[104px] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${colorClasses}`}
              >
                <div className="w-full flex items-center justify-between text-[11px] font-mono tabular-nums opacity-70">
                  <span>{String(item.order).padStart(2, '0')}</span>
                  <span className="font-sans font-medium">
                    {item.inCsv ? item.consonantClass : 'Unlisted'}
                  </span>
                </div>

                <div className="flex-1 flex items-center justify-center py-1">
                  <span
                    lang="th"
                    className={`font-[family-name:var(--font-thai)] text-4xl sm:text-[44px] leading-none font-semibold select-none ${
                      item.obsolete ? 'opacity-65' : ''
                    }`}
                  >
                    {item.character}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
