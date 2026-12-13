import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { lead, shortDate } from "@/lib/format";
import type { Notice } from "@/lib/queries/notices";

/**
 * 공지 목록.
 *
 * 번호 열을 두지 않는다. 흔한 게시판 관례지만 방문자에게 아무 의미가 없고,
 * 정렬이 바뀌면 번호가 흔들려서 오히려 헷갈린다.
 * 대신 날짜와 고정 표시만 둔다.
 *
 * 제목 아래에 본문 첫 줄을 붙인다. 제목과 날짜만 있으면 몇 건 없을 때
 * 화면이 통째로 비어 보이고, 무엇에 대한 공지인지 열어봐야만 알 수 있었다.
 * 홈의 공지 패널과 같은 방식이다 (components/home/NoticePanel.tsx).
 */
export async function NoticesPage({ notices }: { notices: Notice[] }) {
  const t = await getTranslations();

  return (
    <main className="mx-auto max-w-page px-gutter pb-10">
      <header className="pb-7 pt-16">
        <h1 className="text-[32px] font-extrabold tracking-[-0.04em] sm:text-[40px]">
          {t("section.notices")}
        </h1>
      </header>

      {notices.length === 0 ? (
        <p className="u-card py-16 text-center text-[14px] text-dim">
          {t("common.empty")}
        </p>
      ) : (
        <ul className="u-card overflow-hidden px-6 [&>li:first-child>a]:border-t-0">
          {notices.map((n) => (
            <li key={n.id}>
              <Link
                href={`/notices/${n.slug}`}
                className="group block border-t border-line py-[18px]"
              >
                <span className="grid items-baseline gap-[18px] md:grid-cols-[1fr_104px]">
                  <span className="flex items-baseline gap-[10px]">
                    {n.isPinned && (
                      <span className="shrink-0 rounded-[5px] bg-[color-mix(in_srgb,var(--color-amber)_16%,transparent)] px-[6px] py-[2px] text-[10.5px] font-bold text-amber">
                        {t("notice.pinned")}
                      </span>
                    )}
                    <span className="text-[15px] font-semibold text-ink group-hover:text-amber">
                      {n.title}
                    </span>
                  </span>
                  <time
                    dateTime={n.publishedAt ?? undefined}
                    className="text-[12.5px] text-dim md:text-right"
                  >
                    {shortDate(n.publishedAt)}
                  </time>
                </span>

                {/* 날짜 칸(104px)과 사이 간격(18px)만큼 비워 날짜 아래로 글이 들어가지 않게 한다 */}
                <span className="mt-[7px] block text-[13.5px] leading-[1.6] text-mute md:pr-[122px]">
                  {lead(n.body, 140)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
