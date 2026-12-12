import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { shortDate } from "@/lib/format";
import type { ChangelogEntry } from "@/lib/queries/changelog";

/**
 * 개발 기록. 제품 첫 글자 + 제품 이름 + 한 줄 + 날짜.
 * 진짜 정보라 신뢰가 생긴다. (docs/DESIGN.md 1장)
 *
 * 홈은 둥근 판 안에, 개발 기록 화면은 그대로 쓴다 — 판은 부르는 쪽이 씌운다.
 */
export async function ChangelogList({
  entries,
}: {
  entries: ChangelogEntry[];
}) {
  const t = await getTranslations();

  if (!entries.length) {
    return (
      <p className="py-10 text-center text-[14px] text-dim">
        {t("common.empty")}
      </p>
    );
  }

  return (
    <div>
      {entries.map((e) => (
        <div
          key={e.id}
          className="grid grid-cols-[36px_1fr] items-start gap-[14px] border-t border-line py-[14px] first:border-t-0 sm:grid-cols-[36px_1fr_auto]"
        >
          <span className="grid size-9 place-items-center rounded-[10px] border border-edge bg-panel-3 text-[14px] font-extrabold">
            {e.productName ? e.productName.slice(0, 1) : "·"}
          </span>

          <div className="min-w-0">
            {e.productSlug ? (
              <Link
                href={`/products/${e.productSlug}`}
                className="text-[14px] font-semibold transition-colors hover:text-amber"
              >
                {e.productName}
              </Link>
            ) : (
              <b className="text-[14px] font-semibold">HyukForge</b>
            )}
            <p className="mt-[2px] text-[13.5px] leading-[1.55] text-mute">
              {e.body}
            </p>
          </div>

          <time
            dateTime={e.date}
            className="col-start-2 whitespace-nowrap text-[12px] text-dim sm:col-start-3"
          >
            {shortDate(e.date)}
          </time>
        </div>
      ))}
    </div>
  );
}
