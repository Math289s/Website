'use client';

import React, { useState, useEffect, useRef } from 'react';

export interface CommandItem {
  id: string;
  label: string;
  category: string;
  shortcut?: string;
  hidden?: boolean;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands: CommandItem[];
}

export default function CommandPalette({
  isOpen,
  onClose,
  commands,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const filtered = commands.filter((cmd) => {
    const q = query.trim().toLowerCase();
    if (!q) return !cmd.hidden;
    return (
      cmd.label.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  const safeActiveIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;
  const activeOptionId =
    filtered.length > 0 ? `palette-opt-${filtered[safeActiveIndex].id}` : undefined;

  useEffect(() => {
    if (isOpen) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      const timer = setTimeout(() => {
        setQuery('');
        setActiveIndex(0);
        inputRef.current?.focus();
      }, 0);
      return () => clearTimeout(timer);
    } else if (prevFocusRef.current) {
      prevFocusRef.current.focus();
      prevFocusRef.current = null;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((safeActiveIndex + 1) % filtered.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((safeActiveIndex - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === 'Enter' && filtered[safeActiveIndex]) {
      e.preventDefault();
      filtered[safeActiveIndex].action();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-slate-950/50 dark:bg-black/75 backdrop-blur-sm animate-fadeIn"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#a69e8e] dark:border-slate-700 bg-[#d8d3c7] dark:bg-[#111827] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#a69e8e] dark:border-slate-800 bg-[#c1baa9] dark:bg-[#0d1320]">
          <span className="font-mono text-xs text-[#0b4c75] dark:text-sky-400 font-semibold" aria-hidden="true">
            &gt;
          </span>
          <label htmlFor="palette-search" className="sr-only">
            Type a command
          </label>
          <input
            id="palette-search"
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-listbox"
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Type a command or jump to section..."
            className="flex-1 bg-transparent border-none outline-none text-sm font-mono text-[#181c24] dark:text-white placeholder-[#636873] dark:placeholder-slate-500"
          />
          <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#d8d3c7] dark:bg-slate-800 border border-[#a69e8e] dark:border-slate-700 text-[#3b414c] dark:text-slate-400">
            ESC
          </kbd>
        </div>

        <ul
          id="palette-listbox"
          role="listbox"
          aria-label="Available commands"
          className="max-h-72 overflow-y-auto divide-y divide-[#a69e8e]/50 dark:divide-slate-800/70 p-1.5"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-xs font-mono text-[#3b414c] dark:text-slate-400">
              No matching commands
            </li>
          ) : (
            filtered.map((cmd, idx) => {
              const selected = idx === safeActiveIndex;
              return (
                <li
                  key={cmd.id}
                  id={`palette-opt-${cmd.id}`}
                  role="option"
                  aria-selected={selected}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      cmd.action();
                      onClose();
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#181c24] text-[#d8d3c7] dark:bg-sky-500/20 dark:text-white'
                        : 'text-[#181c24] dark:text-slate-300 hover:bg-[#c1baa9] dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`font-mono text-[10px] uppercase px-1.5 py-0.5 rounded ${
                          selected
                            ? 'bg-white/15 text-[#d8d3c7] dark:text-sky-300'
                            : 'bg-[#c1baa9] dark:bg-slate-800 text-[#3b414c] dark:text-slate-400'
                        }`}
                      >
                        {cmd.category}
                      </span>
                      <span className="font-medium truncate">{cmd.label}</span>
                    </div>
                    {cmd.shortcut && (
                      <span className="font-mono text-[10px] opacity-75 shrink-0">
                        {cmd.shortcut}
                      </span>
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
