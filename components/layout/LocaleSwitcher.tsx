"use client";

import { useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeNames, locales } from "@/i18n/routing";

/**
 * 언어 전환. 10개라 드롭다운으로 낸다.
 * 지금 경로를 유지한 채 언어만 바꾼다 (/ko/products → /ja/products).
 */
export function LocaleSwitcher() {
  const active = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function go(locale: string) {
    setOpen(false);
    startTransition(() => {
      router.replace(pathname, { locale });
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={pending}
        className="h-9 rounded-[10px] border border-line bg-panel px-[10px] font-mono text-[12px] text-mute transition-colors hover:border-edge hover:text-ink disabled:opacity-50"
      >
        {localeNames[active as keyof typeof localeNames] ?? active}
        <span className="ml-2 text-[8px]">▼</span>
      </button>

      {open && (
        <>
          {/* 바깥을 누르면 닫힌다 */}
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <ul
            role="listbox"
            className="absolute right-0 top-full z-20 mt-2 min-w-[160px] overflow-hidden rounded-[12px] border border-edge bg-panel p-1 shadow-float"
          >
            {locales.map((l) => (
              <li key={l}>
                <button
                  type="button"
                  role="option"
                  aria-selected={l === active}
                  onClick={() => go(l)}
                  className={`flex w-full items-baseline justify-between gap-4 rounded-[8px] px-3 py-2 text-left text-[13px] transition-colors hover:bg-panel-3 hover:text-ink ${
                    l === active ? "text-amber" : "text-mute"
                  }`}
                >
                  {localeNames[l]}
                  <span className="text-[9px] text-dim">{l}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
