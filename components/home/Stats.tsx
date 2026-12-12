import { getTranslations } from "next-intl/server";
import { monthDay } from "@/lib/format";
import type { Stats as StatsData } from "@/lib/queries/products";

/**
 * 히어로 아래 숫자 띠 4칸.
 * 진짜 값만 쓴다 — 0이면 0을 보여준다. (docs/DESIGN.md "글쓰기 규칙")
 */
export async function Stats({ data }: { data: StatsData }) {
  const t = await getTranslations();

  const cells = [
    {
      label: t("stats.products"),
      value: String(data.productCount),
      unit: t("home.unitProducts"),
    },
    {
      label: t("stats.downloads"),
      value: data.monthlyDownloads.toLocaleString(),
    },
    { label: t("stats.updated"), value: monthDay(data.lastUpdated), mono: true },
    // 총합이 아니라 오늘 값이다. 몇 달치가 쌓인 수는 어제와 오늘이 같아 보여서
    // 보고 나서 알게 되는 것이 없었다. 하루치는 변하는 게 눈에 보인다.
    { label: t("stats.today"), value: data.todayVisitors.toLocaleString() },
  ];

  return (
    <div className="border-y border-line bg-[color-mix(in_srgb,var(--color-panel)_50%,transparent)]">
      <div className="mx-auto grid max-w-page grid-cols-2 px-gutter sm:grid-cols-4">
        {cells.map((c, i) => (
          <div
            key={c.label}
            className={`py-6 sm:border-l sm:border-line sm:pl-7 ${
              i === 0 ? "sm:border-l-0 sm:pl-0" : ""
            } ${i >= 2 ? "border-t border-line sm:border-t-0" : ""}`}
          >
            <b
              className={`block font-extrabold leading-[1.1] tracking-[-0.04em] ${
                c.mono ? "font-mono text-[28px] sm:text-[30px]" : "text-[30px] sm:text-[34px]"
              }`}
            >
              {c.value}
              {c.unit && (
                <em className="ml-[3px] text-[15px] font-semibold not-italic tracking-normal text-dim">
                  {c.unit}
                </em>
              )}
            </b>
            <span className="text-[13px] text-dim">{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
