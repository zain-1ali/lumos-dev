'use client'

import { X } from 'lucide-react';

interface ResultItem {
  symbol: string;
  name: string;
  category: string;
  color: string; // tailwind class or hex
}

interface Props {
  results: ResultItem[];
  onClose: () => void;
}

export default function SearchResultsModal({ results, onClose }: Props) {
  if (results.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-start justify-center p-6">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={onClose}
      />

      {/* panel */}
      <div className="relative w-full max-w-xl mt-20 bg-[#18181c]/70 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl">
        <div className="flex items-center justify-between p-4">
          <h3 className="text-white font-semibold">Search Results</h3>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="divide-y divide-zinc-700">
          {results.map((r) => (
            <div key={r.symbol} className="flex items-center justify-between px-4 py-3 hover:bg-white/[0.05] cursor-pointer">
              <div>
                <span className="font-bold text-white mr-2">{r.symbol}</span>
                <span className="text-zinc-400 text-sm">— {r.name}</span>
              </div>
              <span className={`text-[11px] font-bold py-1 px-2 rounded-full ${r.color}`}>{r.category}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}