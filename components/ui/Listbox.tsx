"use client";

import { Listbox as HeadlessListbox } from "@headlessui/react";
import { Check, ChevronDown } from "lucide-react";

// design-system.md §9.3 — the custom dropdown reserved for anything needing custom option
// rendering. Scaffolded, unwired this pass: every current screen's dropdown need (Country in
// the KYC form) is a simple list, handled by the native <select> exception instead (see
// components/ui/Select.tsx and plan §1).

export interface ListboxOption<T extends string> {
  value: T;
  label: string;
}

export interface ListboxProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: ListboxOption<T>[];
  placeholder?: string;
}

export function Listbox<T extends string>({ value, onChange, options, placeholder }: ListboxProps<T>) {
  const selected = options.find((o) => o.value === value);

  return (
    <HeadlessListbox value={value} onChange={onChange}>
      <div className="relative">
        <HeadlessListbox.Button
          className="w-full h-11 px-3.5 text-left text-[15px] bg-bg-elev text-fg
            border border-line rounded-md flex items-center justify-between
            hover:border-line-strong focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-glow"
        >
          <span>{selected?.label ?? placeholder}</span>
          <ChevronDown className="size-4 text-fg-muted" strokeWidth={1.8} />
        </HeadlessListbox.Button>
        <HeadlessListbox.Options
          className="absolute z-20 mt-1 w-full max-h-72 overflow-y-auto rounded-lg border border-line
            bg-bg-elev shadow-md focus:outline-none"
        >
          {options.map((option) => (
            <HeadlessListbox.Option
              key={option.value}
              value={option.value}
              className="flex items-center justify-between px-3.5 py-2.5 text-[15px] cursor-pointer
                data-[focus]:bg-bg-muted"
            >
              {({ selected: isSelected }) => (
                <>
                  <span>{option.label}</span>
                  {isSelected && <Check className="size-4 text-accent" strokeWidth={2.4} />}
                </>
              )}
            </HeadlessListbox.Option>
          ))}
        </HeadlessListbox.Options>
      </div>
    </HeadlessListbox>
  );
}
