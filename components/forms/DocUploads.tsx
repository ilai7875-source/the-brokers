"use client";

import { useId, useRef } from "react";
import type { Lang } from "@/lib/whatsapp";

export type DocCategory = { key: string; label: string; hint?: string };
export type DocMap = Record<string, File[]>;

const T = {
  he: { add: "הוספת קבצים", remove: "הסרה", none: "לא נבחרו קבצים", tooBig: "קובץ PDF גדול מ-1.8MB. אפשר לצלם את הדפים במקום." },
  en: { add: "Add files", remove: "Remove", none: "No files selected", tooBig: "PDF is larger than 1.8MB. You can photograph the pages instead." },
};

function Category({ cat, files, onChange, lang }: { cat: DocCategory; files: File[]; onChange: (f: File[]) => void; lang: Lang }) {
  const t = T[lang];
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="rounded-sm border border-line bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p id={`${id}-l`} className="font-medium">{cat.label}</p>
          {cat.hint && <p className="mt-1 text-sm text-muted">{cat.hint}</p>}
        </div>
        <button type="button" className="min-h-[44px] rounded-sm border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper" aria-describedby={`${id}-l`} onClick={() => input.current?.click()}>
          {t.add}
        </button>
      </div>
      {files.length > 0 ? (
        <ul className="mt-3 grid gap-1 text-sm">
          {files.map((f, i) => (
            <li key={i} className="flex items-center justify-between gap-3 border-t border-line pt-1">
              <span className="truncate" dir="ltr">{f.name}</span>
              <button type="button" className="shrink-0 underline underline-offset-4" onClick={() => onChange(files.filter((_, j) => j !== i))}>
                {t.remove}<span className="sr-only">: {f.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">{t.none}</p>
      )}
      {files.some((f) => /pdf$/i.test(f.type || f.name) && f.size > 1_800_000) && <p className="field-error">{t.tooBig}</p>}
      <input
        ref={input}
        type="file"
        accept="image/*,application/pdf"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const list = Array.from(e.target.files || []);
          e.target.value = "";
          if (list.length) onChange([...files, ...list].slice(0, 6));
        }}
      />
    </div>
  );
}

export function DocUploads({ categories, value, onChange, lang }: { categories: DocCategory[]; value: DocMap; onChange: (v: DocMap) => void; lang: Lang }) {
  return (
    <div className="grid gap-3">
      {categories.map((c) => (
        <Category key={c.key} cat={c} lang={lang} files={value[c.key] || []} onChange={(f) => onChange({ ...value, [c.key]: f })} />
      ))}
    </div>
  );
}
