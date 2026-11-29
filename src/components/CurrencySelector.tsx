import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Globe, Search, Check } from 'lucide-react';
import type { CountryCurrency } from '../types/career';
import { WORLD_COUNTRIES } from '../data/currencies';

interface CurrencySelectorProps {
  selected: CountryCurrency;
  onSelect: (currency: CountryCurrency) => void;
  compact?: boolean;
  align?: 'left' | 'right';
}

export function CurrencySelector({
  selected,
  onSelect,
  compact = false,
  align = 'right',
}: CurrencySelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORLD_COUNTRIES;
    return WORLD_COUNTRIES.filter(
      (c) =>
        c.country.toLowerCase().includes(q) ||
        c.currencyCode.toLowerCase().includes(q) ||
        c.currencyName.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Select country and currency"
        className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
          compact ? 'px-2.5 py-1.5 text-xs font-medium' : 'px-3 py-2 text-xs sm:text-sm font-medium'
        }`}
      >
        <span aria-hidden="true" className="text-sm leading-none">
          {selected.flag}
        </span>
        <span className="font-mono-tabular font-semibold text-slate-900">
          {selected.currencyCode}
        </span>
        {!compact && (
          <span className="hidden lg:inline text-slate-500">({selected.symbol})</span>
        )}
        <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-2 w-72 sm:w-80 rounded-xl border border-slate-200 bg-white shadow-xl ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="p-2.5 border-b border-slate-100">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or currency (e.g. Kenya, KES, EUR)..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500">
                <Globe className="w-4 h-4 mx-auto mb-1.5 text-slate-400" />
                No matching country or currency found.
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected =
                  item.countryCode === selected.countryCode &&
                  item.currencyCode === selected.currencyCode;
                return (
                  <button
                    key={`${item.countryCode}-${item.currencyCode}`}
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs hover:bg-slate-50 transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/70 text-blue-700 font-semibold' : 'text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base leading-none shrink-0" aria-hidden="true">
                        {item.flag}
                      </span>
                      <div className="truncate">
                        <span className="block truncate text-slate-900 font-medium">
                          {item.country}
                        </span>
                        <span className="block truncate text-[11px] text-slate-500">
                          {item.currencyName}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono-tabular text-xs font-semibold text-slate-800">
                        {item.currencyCode} · {item.symbol}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-blue-600" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
