import type { CSSProperties, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { categoryVar } from "@/lib/format";

/**
 * 화면 곳곳에서 반복되는 조각들.
 * 규칙은 docs/DESIGN.md 6장. 둥근 면 + 은은한 그늘 + 로고 사선.
 */

/** 섹션 머리. 작은 앰버 글씨(kicker) → 큰 제목 → 한 줄 설명, 오른쪽에 링크. */
export function Section({
  title,
  kicker,
  lead,
  action,
  children,
  className = "",
}: {
  title: string;
  kicker?: string;
  lead?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`pt-[88px] ${className}`}>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          {kicker && <div className="u-kicker mb-[10px]">{kicker}</div>}
          <h2 className="text-[26px] font-extrabold leading-[1.2] tracking-[-0.035em] sm:text-[32px]">
            {title}
          </h2>
          {lead && (
            <p className="mt-2 max-w-[38em] text-[15px] text-mute">{lead}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function SectionLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-[6px] whitespace-nowrap text-[14px] text-mute transition-colors hover:text-amber"
    >
      {children}
      <span className="transition-transform group-hover:translate-x-[3px]">→</span>
    </Link>
  );
}

/** 작은 설명 라벨. 값 위에 붙는다. */
export function Label({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={`u-label ${className}`}>{children}</span>;
}

type BtnProps = {
  href?: string;
  external?: boolean;
  /**
   * 언어 접두사를 붙이지 않는다. `[locale]` 밖에 있는 주소에 쓴다.
   *
   * next-intl 의 Link 는 내부 주소로 보이는 건 전부 접두사를 붙인다.
   * `/api/download/...` 가 `/ko/api/download/...` 가 되면서 404 가 났다.
   * 라우트를 직접 curl 하면 통과하니 화면에서만 깨져 찾기 어렵다.
   */
  unlocalized?: boolean;
  variant?: "primary" | "ghost";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
};

const BTN_SIZE = {
  sm: "h-9 px-[14px] text-[13.5px] rounded-[10px]",
  md: "h-10 px-4 text-[14px] rounded-btn",
  lg: "h-12 px-[22px] text-[15px] rounded-[13px]",
};

export function Btn({
  href,
  external,
  unlocalized,
  variant = "ghost",
  size = "md",
  children,
}: BtnProps) {
  const base = `inline-flex items-center gap-2 whitespace-nowrap font-semibold transition-all ${BTN_SIZE[size]}`;
  const style =
    variant === "primary"
      ? `${base} bg-amber text-on-amber shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_20px_-6px_color-mix(in_srgb,var(--color-amber)_60%,transparent)] hover:-translate-y-px hover:bg-amber-hi`
      : `${base} border border-edge bg-panel text-ink hover:border-dim`;

  if (!href) return <span className={style}>{children}</span>;
  if (unlocalized)
    return (
      <a href={href} className={style}>
        {children}
      </a>
    );
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={style}>
        {children}
      </a>
    );
  return (
    <Link href={href} className={style}>
      {children}
    </Link>
  );
}

/** 분류색 CSS 변수. 분류가 없으면 흐린 글자색. */
export function categoryColor(slug: string | null): string {
  const v = slug ? categoryVar[slug] : null;
  return v ? `var(${v})` : "var(--color-dim)";
}

/** 분류 표시. 로고와 같은 각도로 기운 네모 하나 + 분류 이름. */
export function Tag({
  slug,
  label,
  pill = false,
}: {
  slug: string | null;
  label: string;
  /** 알약 바탕을 깐다. 다른 상태 알약과 나란히 놓일 때 쓴다. */
  pill?: boolean;
}) {
  const color = categoryColor(slug);
  return (
    <span
      className={`inline-flex items-center gap-[7px] whitespace-nowrap text-[12.5px] font-semibold ${
        pill ? "rounded-[7px] px-2 py-[3px]" : ""
      }`}
      style={{
        color,
        background: pill
          ? `color-mix(in srgb, ${color} 13%, transparent)`
          : undefined,
      }}
    >
      <i
        className="size-2 -skew-x-[18deg] rounded-[2px]"
        style={{ background: color }}
      />
      {label}
    </span>
  );
}

/** 상태 알약. tone 에 따라 바탕을 옅게 물들인다. */
export function Pill({
  children,
  tone = "plain",
  dot = false,
}: {
  children: ReactNode;
  tone?: "plain" | "ok" | "amber" | "dim";
  /** 앞에 작은 점을 찍는다. 살아 있는 상태(운영 중·만드는 중)에 쓴다. */
  dot?: boolean;
}) {
  const style: CSSProperties =
    tone === "ok"
      ? {
          color: "var(--color-office)",
          background: "color-mix(in srgb, var(--color-office) 14%, transparent)",
        }
      : tone === "amber"
        ? {
            color: "var(--color-amber)",
            background: "color-mix(in srgb, var(--color-amber) 14%, transparent)",
          }
        : tone === "dim"
          ? { color: "var(--color-dim)", background: "var(--color-panel-3)" }
          : { color: "var(--color-mute)", background: "var(--color-panel-3)" };

  return (
    <span
      className="inline-flex items-center gap-[6px] whitespace-nowrap rounded-[7px] px-2 py-[3px] text-[12px] font-medium"
      style={style}
    >
      {dot && <i className="size-[6px] rounded-full bg-current" />}
      {children}
    </span>
  );
}

/** 제품 아이콘 자리. 실제 아이콘이 없을 때 한 글자를 넣는다. 분류색으로 물들인다. */
export function IconBox({
  letter,
  category = null,
  size = "sm",
}: {
  letter: string | null;
  category?: string | null;
  size?: "sm" | "lg";
}) {
  const color = categoryColor(category);
  return (
    <span
      className={`grid shrink-0 place-items-center font-extrabold ${
        size === "lg"
          ? "size-[76px] rounded-[20px] text-[30px]"
          : "size-9 rounded-[10px] text-[14px]"
      }`}
      style={{
        color,
        background: `color-mix(in srgb, ${color} 16%, var(--color-panel-2))`,
        border: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
      }}
    >
      {letter ?? "·"}
    </span>
  );
}

/** 사양 한 줄. 왼쪽 이름, 오른쪽 값. */
export function SpecRow({
  label,
  children,
  accent,
}: {
  label: string;
  children: ReactNode;
  accent?: boolean;
}) {
  return (
    <dl className="flex items-baseline justify-between gap-4 border-t border-line py-3 text-[13.5px] first:border-t-0">
      <dt className="shrink-0 text-dim">{label}</dt>
      <dd
        className={`min-w-0 text-right font-semibold ${
          accent ? "text-amber" : "text-ink"
        }`}
      >
        {children}
      </dd>
    </dl>
  );
}
