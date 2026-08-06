"use client";

import { Ico } from "@/components/ui/icon";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative mb-[18px]">
      <Ico.search
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-soft"
        style={{ fontSize: 16 }}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Buscar por nombre o código..."
        className="w-full rounded-full border-[1.5px] border-line-strong bg-surface py-2.5 pr-4 pl-11 text-sm max-[640px]:text-base text-ink placeholder:text-ink-soft outline-none transition duration-150 focus:border-ink"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Limpiar búsqueda"
          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-ink-soft hover:text-ink"
        >
          <Ico.x style={{ fontSize: 14 }} />
        </button>
      )}
    </div>
  );
}
