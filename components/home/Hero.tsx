import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Btn } from "@/components/ui";
import { AppWindow, PhoneFrame } from "@/components/product/AppWindow";
import { monthDay } from "@/lib/format";
import { imageUrl, isPortrait, isUnoptimized } from "@/lib/images";
import type { Product, Stats } from "@/lib/queries/products";
import type { ChangelogEntry } from "@/lib/queries/changelog";

/**
 * 히어로. 왼쪽은 말, 오른쪽은 실제로 만든 것.
 *
 * 오른쪽 무대에는 대표 제품의 실제 화면을 원근감 있게 세우고, 다른 제품 하나를
 * 폰(세로 캡처) 또는 작은 창으로 겹친다. 떠 있는 카드 두 장의 숫자도 DB 값이다.
 * 지어낸 제품이나 수치를 첫 화면에 걸지 않는다 (docs/DESIGN.md "숫자는 진짜만").
 */
export async function Hero({
  featured,
  second,
  latest,
  stats,
  sourceCount,
}: {
  featured: Product | null;
  /** 무대에 겹쳐 세울 두 번째 제품. 스크린샷이 있는 것만 온다. */
  second: Product | null;
  /** 가장 최근 개발 기록 */
  latest: ChangelogEntry | null;
  stats: Stats;
  /** 소스를 공개한 제품 수 */
  sourceCount: number;
}) {
  const t = await getTranslations();
  const shot = featured?.images[0];
  const secondShot = second?.images[0];

  const trust = [
    t("home.trustFree"),
    t("home.trustNoAds"),
    ...(sourceCount > 0 ? [t("home.trustSource", { count: sourceCount })] : []),
  ];

  return (
    <section className="relative overflow-hidden pb-10 pt-16 lg:pt-[84px]">
      <div className="u-grid-bg pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid max-w-page grid-cols-1 items-center gap-12 px-gutter lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)]">
        <div>
          {latest && (
            <Link
              href={latest.productSlug ? `/products/${latest.productSlug}` : "/changelog"}
              className="inline-flex max-w-full items-center gap-[10px] rounded-full lg:max-w-[560px] border border-edge bg-panel py-[6px] pl-2 pr-[14px] text-[13px] text-mute shadow-card transition-colors hover:border-dim"
            >
              <span className="inline-flex shrink-0 items-center gap-[6px] rounded-full bg-[color-mix(in_srgb,var(--color-office)_18%,transparent)] px-[9px] py-[3px] text-[11.5px] font-bold text-office">
                <i className="u-pulse" />
                {t("home.latest")} · {monthDay(latest.date)}
              </span>
              <span className="truncate">
                {latest.productName && (
                  <b className="font-semibold text-ink">{latest.productName} — </b>
                )}
                {latest.body}
              </span>
            </Link>
          )}

          <h1 className="mb-[22px] mt-[26px] text-[clamp(38px,5.4vw,64px)] font-extrabold leading-[1.08] tracking-[-0.045em]">
            {t.rich("home.headline", {
              br: () => <br />,
              accent: (chunks) => <span className="u-underline">{chunks}</span>,
            })}
          </h1>
          <p className="max-w-[30em] text-[17px] leading-[1.75] text-mute">
            {t("home.lead")}
          </p>

          <div className="mb-[22px] mt-8 flex flex-wrap gap-[10px]">
            <Btn href="/products" variant="primary" size="lg">
              {t("home.ctaProducts")} <span>→</span>
            </Btn>
            <Btn href="/changelog" size="lg">
              {t("home.ctaChangelog")}
            </Btn>
          </div>

          <ul className="flex flex-wrap gap-x-[18px] gap-y-2 text-[13px] text-dim">
            {trust.map((item) => (
              <li key={item} className="flex items-center gap-[6px]">
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  className="text-amber"
                  aria-hidden
                >
                  <path d="m3 7.5 2.5 2.5L11 4" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {featured && shot ? (
          <div className="relative hidden h-[500px] [perspective:1600px] lg:block">
            {/* 로고의 앰버 사선 두 줄 */}
            <div className="u-slash absolute -top-10 right-[120px] h-[560px] w-[90px] opacity-[0.16]" />
            <div className="u-slash absolute -top-10 right-10 h-[560px] w-[26px] opacity-10" />

            <AppWindow
              title={featured.name}
              src={imageUrl(shot.path)}
              unoptimized={isUnoptimized(shot.path)}
              alt={shot.alt ?? featured.name}
              preload
              className="absolute left-0 top-[30px] h-[350px] w-[540px] origin-left [transform:rotateY(-9deg)_rotateX(3deg)]"
              imageClassName="min-h-0 w-full flex-1 object-cover object-left-top"
            />

            {second && secondShot &&
              (isPortrait(second.slug) ? (
                <PhoneFrame
                  src={imageUrl(secondShot.path)}
                  alt={secondShot.alt ?? second.name}
                  unoptimized={isUnoptimized(secondShot.path)}
                  className="absolute right-[10px] top-[120px] h-[380px] w-[182px]"
                />
              ) : (
                <AppWindow
                  title={second.name}
                  compact
                  src={imageUrl(secondShot.path)}
                  unoptimized={isUnoptimized(secondShot.path)}
                  alt={secondShot.alt ?? second.name}
                  className="absolute right-0 top-[200px] h-[230px] w-[320px]"
                  imageClassName="min-h-0 w-full flex-1 object-cover object-left-top"
                />
              ))}

            <FloatCard className="-left-5 bottom-[30px] w-[210px]">
              <small>{t("stats.updated")}</small>
              <b className="font-mono">{monthDay(stats.lastUpdated)}</b>
              {latest?.productName && (
                <span className="mt-1 block truncate text-dim">
                  {latest.productName}
                </span>
              )}
            </FloatCard>

            <FloatCard className="-top-[6px] left-[360px]">
              <small>{t("stats.products")}</small>
              <b>{stats.productCount}</b>
              <span className="text-dim"> {t("home.unitProducts")}</span>
            </FloatCard>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function FloatCard({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`absolute rounded-[14px] border border-edge bg-[color-mix(in_srgb,var(--color-panel)_88%,transparent)] px-[14px] py-3 text-[12.5px] shadow-float backdrop-blur-[10px] [&_b]:text-[20px] [&_b]:font-bold [&_b]:tracking-[-0.02em] [&_small]:mb-[3px] [&_small]:block [&_small]:text-[11.5px] [&_small]:text-dim ${className}`}
    >
      {children}
    </div>
  );
}
