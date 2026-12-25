"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, Check, Plus } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

export default function SearchableSelect({
  id,
  value,
  options,
  onChange,
  placeholder = "Pilih opsi…",
  searchPlaceholder = "Cari opsi…",
  emptyText = "Tidak ada opsi yang cocok.",
  mono = false,
  disabled = false,
  allowCustom = false,
  customLabel = "Gunakan sebagai nilai custom",
}: {
  id?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  mono?: boolean;
  disabled?: boolean;
  allowCustom?: boolean;
  customLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.hint ?? "").toLowerCase().includes(q)
    );
  }, [options, query]);

  const showCustomCreate =
    allowCustom &&
    query.trim().length > 0 &&
    !options.some((o) => o.value.toLowerCase() === query.trim().toLowerCase());

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setHighlight(0);
    const t = setTimeout(() => searchRef.current?.focus(), 15);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const totalCount = filtered.length + (showCustomCreate ? 1 : 0);

  function commitIndex(idx: number) {
    if (idx < filtered.length && filtered[idx]) {
      onChange(filtered[idx].value);
      setOpen(false);
    } else if (showCustomCreate && idx === filtered.length) {
      onChange(query.trim());
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`sc-input flex items-center justify-between gap-2 text-left cursor-pointer ${mono ? "font-mono text-[12.5px]" : ""}`}
        style={{
          borderColor: open ? "var(--accent-primary)" : undefined,
          boxShadow: open ? "0 0 0 2px var(--accent-soft)" : undefined,
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <span
          className="truncate flex-1"
          style={{ color: selected || value ? "var(--ink-primary)" : "var(--ink-muted)" }}
        >
          {selected ? selected.label : value || placeholder}
        </span>
        <ChevronDown
          className="w-4 h-4 shrink-0 transition-transform"
          style={{
            color: "var(--ink-muted)",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
          strokeWidth={1.5}
        />
      </button>

      {open && (
        <div
          className="absolute z-40 mt-1.5 w-full overflow-hidden shadow-popover"
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-strong)",
            borderRadius: 8,
          }}
          role="listbox"
        >
          {/* Sticky search input inside dropdown */}
          <div
            className="flex items-center gap-2 px-3 py-2 border-b"
            style={{ background: "var(--bg-subtle)", borderColor: "var(--border-default)" }}
          >
            <Search className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--ink-muted)" }} strokeWidth={1.5} />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlight(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setHighlight((h) => Math.min(Math.max(0, totalCount - 1), h + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setHighlight((h) => Math.max(0, h - 1));
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (totalCount > 0) commitIndex(highlight);
                }
              }}
              placeholder={searchPlaceholder}
              className="flex-1 bg-transparent text-[13px] outline-none"
              style={{ color: "var(--ink-primary)" }}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
                className="font-mono text-[10.5px] px-1.5 py-0.5 rounded-tag hover:bg-hover"
                style={{ color: "var(--ink-muted)" }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Options list */}
          <div className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 && !showCustomCreate ? (
              <p className="px-3.5 py-5 text-center text-[12.5px]" style={{ color: "var(--ink-muted)" }}>
                {emptyText}
              </p>
            ) : (
              <>
                {filtered.map((opt, idx) => {
                  const isSel = opt.value === value;
                  const isHi = idx === highlight;
                  return (
                    <button
                      key={opt.value || "__empty__"}
                      type="button"
                      role="option"
                      aria-selected={isSel}
                      onMouseEnter={() => setHighlight(idx)}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-colors ${mono ? "font-mono text-[12px]" : "text-[13px]"}`}
                      style={{
                        background: isHi ? "var(--bg-subtle)" : isSel ? "var(--accent-soft)" : "transparent",
                        color: isSel ? "var(--accent-primary)" : "var(--ink-primary)",
                      }}
                    >
                      <span className="flex-1 min-w-0 truncate">
                        {opt.label}
                        {opt.hint && (
                          <span className="ml-2 font-mono text-[10.5px]" style={{ color: "var(--ink-muted)" }}>
                            {opt.hint}
                          </span>
                        )}
                      </span>
                      {isSel && <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />}
                    </button>
                  );
                })}

                {showCustomCreate && (
                  <button
                    type="button"
                    onMouseEnter={() => setHighlight(filtered.length)}
                    onClick={() => {
                      onChange(query.trim());
                      setOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-[12.5px] border-t"
                    style={{
                      borderColor: "var(--border-subtle)",
                      background: highlight === filtered.length ? "var(--info-soft)" : "transparent",
                      color: "var(--info-ink)",
                    }}
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">
                      {customLabel}: <strong className="font-mono">{query.trim()}</strong>
                    </span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
