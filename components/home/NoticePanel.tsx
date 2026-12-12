import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { lead, shortDate } from "@/lib/format";
import type { Notice } from "@/lib/queries/notices";

/** 홈의 공지 목록. 판은 부르는 쪽(HomeSections)이 씌운다. */
export async function NoticePanel({ notices }: { notices: Notice[] }) {
  const t = await getTranslations();

  if (!notices.length) {
    return (
      <p className="py-10 text-center text-[14px] text-dim">
        {t("common.empty")}
      </p>
    );
  }

  return (
    <ul>
      {notices.map((n) => (
        <li key={n.id} className="border-t border-line first:border-t-0">
          <Link href={`/notices/${n.slug}`} className="group block py-[14px]">
            <b className="flex items-center gap-2 text-[14.5px] font-semibold transition-colors group-hover:text-amber">
              {n.isPinned && (
                <span className="shrink-0 rounded-[5px] bg-[color-mix(in_srgb,var(--color-amber)_16%,transparent)] px-[6px] py-[2px] text-[10.5px] font-bold text-amber">
                  {t("notice.pinned")}
                </span>
              )}
              <span className="truncate">{n.title}</span>
            </b>
            <p className="u-clamp-1 mt-[3px] text-[13px] text-mute">
              {lead(n.body)}
            </p>
            <time
              dateTime={n.publishedAt ?? undefined}
              className="text-[12px] text-dim"
            >
              {shortDate(n.publishedAt)}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}
