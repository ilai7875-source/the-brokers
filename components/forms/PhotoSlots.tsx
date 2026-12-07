"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Lang } from "@/lib/whatsapp";

export type PhotoSlot = { key: string; label: string; hint?: string; required?: boolean };
export type PhotoMap = Record<string, File | undefined>;

const T = {
  he: {
    add: "צילום או בחירה",
    replace: "החלפה",
    remove: "הסרה",
    required: "חובה",
    optional: "רשות",
    notImage: "הקובץ שנבחר אינו תמונה.",
  },
  en: {
    add: "Take or choose",
    replace: "Replace",
    remove: "Remove",
    required: "Required",
    optional: "Optional",
    notImage: "The selected file is not an image.",
  },
};

function Thumb({ file, alt }: { file: File; alt: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} className="h-full w-full object-cover" /> : null;
}

function Slot({ slot, file, onChange, lang, invalid }: { slot: PhotoSlot; file?: File; onChange: (f?: File) => void; lang: Lang; invalid: boolean }) {
  const t = T[lang];
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState("");
  return (
    <div className={`flex flex-col rounded-sm border bg-white ${invalid && !file ? "border-error" : "border-line"}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-paper">
        {file ? (
          <Thumb file={file} alt={slot.label} />
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-1 p-3 text-center text-sm text-muted hover:text-ink"
            aria-describedby={`${id}-label`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
            {t.add}
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p id={`${id}-label`} className="text-sm font-medium">
          {slot.label}
          <span className={`ms-2 text-xs ${slot.required ? "text-ink" : "text-muted"}`}>({slot.required ? t.required : t.optional})</span>
        </p>
        {slot.hint && <p className="text-xs text-muted">{slot.hint}</p>}
        {err && <p className="field-error">{err}</p>}
        {file && (
          <div className="mt-auto flex gap-3 pt-1 text-sm">
            <button type="button" className="underline underline-offset-4" onClick={() => input.current?.click()}>{t.replace}<span className="sr-only">: {slot.label}</span></button>
            <button type="button" className="underline underline-offset-4" onClick={() => onChange(undefined)}>{t.remove}<span className="sr-only">: {slot.label}</span></button>
          </div>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          if (!f.type.startsWith("image/") && !/\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)) {
            setErr(t.notImage);
            return;
          }
          setErr("");
          onChange(f);
        }}
      />
    </div>
  );
}

export function PhotoSlots({ slots, value, onChange, lang, showErrors }: { slots: PhotoSlot[]; value: PhotoMap; onChange: (v: PhotoMap) => void; lang: Lang; showErrors: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {slots.map((s) => (
        <Slot key={s.key} slot={s} lang={lang} file={value[s.key]} invalid={showErrors && !!s.required} onChange={(f) => onChange({ ...value, [s.key]: f })} />
      ))}
    </div>
  );
}
