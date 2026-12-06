"use client";

import { useEffect } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

/**
 * שומר טיוטה של הטופס ב-sessionStorage בלבד (נמחקת כשסוגרים את הלשונית).
 * שום דבר לא נשלח לשרת. אם האחסון לא זמין, הטופס פשוט עובד בלי טיוטה.
 */
export function useSessionDraft<T extends FieldValues>(key: string, form: UseFormReturn<T>) {
  const { reset, watch } = form;
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) reset({ ...form.getValues(), ...JSON.parse(raw) });
    } catch {
      /* אין גישה לאחסון */
    }
    const sub = watch((values) => {
      try {
        sessionStorage.setItem(key, JSON.stringify(values));
      } catch {
        /* אין גישה לאחסון */
      }
    });
    return () => sub.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
