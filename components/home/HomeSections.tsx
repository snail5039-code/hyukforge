import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Btn, Section, SectionLink } from "@/components/ui";
import { Featured } from "@/components/product/Featured";
import { ProductGrid } from "@/components/product/ProductCard";
import { Bench } from "./Bench";
import { ChangelogList } from "./ChangelogList";
import { Hero } from "./Hero";
import { NoticePanel } from "./NoticePanel";
import { Stats } from "./Stats";
import type { Product, Stats as StatsData } from "@/lib/queries/products";
import type { ChangelogEntry } from "@/lib/queries/changelog";
import type { Notice } from "@/lib/queries/notices";

// 홈 격자에 거는 제품 수. 나머지는 "전체 보기" 로 넘긴다.
const GRID_SIZE = 6;
// 개발 기록 판에 보여 줄 줄 수
const LOG_SIZE = 5;

/**
 * 홈 화면 본문.
 *
 * 데이터를 인자로 받는다. 그래야 실제 DB(app/[locale]/page.tsx)와
 * 디자인 확인용 예시(app/[locale]/preview)가 같은 화면을 공유한다.
 */
export async function HomeSections({
  products,
  stats,
  changelog,
  notices = [],
}: {
  products: Product[];
  stats: StatsData;
  /** 최근 기록. 작업대가 제품별 최신 한 줄을 고르므로 넉넉히 받는다. */
  changelog: ChangelogEntry[];
  notices?: Notice[];
}) {
  const t = await getTranslations();

  // 큰 자리에 먼저 걸리는 제품. 지정된 게 없으면 첫 번째를 쓴다.
  const featured = products.find((p) => p.isFeatured) ?? products[0] ?? null;

  // 작업대: 개발 기록을 최신순으로 훑으며 제품마다 첫 줄(=최신)만 남긴다.
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const bench: { product: Product; entry: ChangelogEntry }[] = [];
  for (const entry of changelog) {
    const product = entry.productSlug ? bySlug.get(entry.productSlug) : null;
    if (!product || bench.some((b) => b.product.id === product.id)) continue;
    bench.push({ product, entry });
    if (bench.length === 3) break;
  }

  // 히어로 무대에 겹쳐 세울 두 번째 제품 — 최근에 손댄 것 중 화면이 있는 것
  const second =
    bench.map((b) => b.product).find((p) => p.id !== featured?.id && p.images.length) ??
    products.find((p) => p.id !== featured?.id && p.images.length) ??
    null;

  const rest = products.filter((p) => p.id !== featured?.id).slice(0, GRID_SIZE);
  const sourceCount = products.filter((p) => p.repoUrl).length;

  return (
    <main>
      <Hero
        featured={featured}
        second={second}
        latest={changelog[0] ?? null}
        stats={stats}
        sourceCount={sourceCount}
      />
      <Stats data={stats} />

      <div className="mx-auto max-w-page px-gutter">
        {bench.length > 0 && (
          <Section
            kicker={t("home.benchKicker")}
            title={t("home.benchTitle")}
            lead={t("home.benchLead")}
            action={
              <SectionLink href="/changelog">{t("home.allChangelog")}</SectionLink>
            }
          >
            <Bench items={bench} />
          </Section>
        )}

        <Section
          kicker={t("section.products")}
          title={t("home.productsTitle", { count: products.length })}
          action={
            <SectionLink href="/products">
              {t("common.viewAll")}
              {products.length > 0 && ` (${products.length})`}
            </SectionLink>
          }
        >
          {/* 히어로가 대표 제품의 첫 장을 이미 썼다. 두 장 이상 있으면 다음 장을 쓴다 —
              같은 화면에 같은 이미지가 두 번 걸리면 스크린샷이 하나뿐인 것처럼 보인다 */}
          {featured && (
            <Featured
              product={featured}
              shotIndex={featured.images.length > 1 ? 1 : 0}
            />
          )}
          <ProductGrid products={rest} />
        </Section>

        <section className="grid grid-cols-1 gap-4 pt-[88px] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Panel
            title={t("section.changelog")}
            action={<SectionLink href="/changelog">{t("common.viewAll")}</SectionLink>}
          >
            <ChangelogList entries={changelog.slice(0, LOG_SIZE)} />
          </Panel>
          <Panel
            title={t("section.notices")}
            action={<SectionLink href="/notices">{t("common.viewAll")}</SectionLink>}
          >
            <NoticePanel notices={notices} />
          </Panel>
        </section>

        <Maker
          title={t("home.makerTitle")}
          body={t("home.makerBody")}
          cta={t("home.makerCta")}
        />
      </div>
    </main>
  );
}

/** 둥근 판 하나. 제목 줄 + 내용. */
function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="u-card !rounded-[20px] px-6 pb-[14px] pt-6 sm:px-[26px] sm:pt-[26px]">
      <h3 className="mb-[10px] flex items-center justify-between gap-4 text-[18px] font-bold tracking-[-0.02em]">
        {title}
        {action}
      </h3>
      {children}
    </div>
  );
}

/** 만드는 사람 소개 띠. 로고 마크 + 한마디 + 게시판으로 가는 길. */
function Maker({ title, body, cta }: { title: string; body: string; cta: string }) {
  return (
    <div className="relative mt-[88px] grid items-center gap-7 overflow-hidden rounded-[24px] border border-edge bg-[linear-gradient(120deg,color-mix(in_srgb,var(--color-amber)_10%,var(--color-panel)),var(--color-panel)_55%)] px-7 py-8 shadow-card sm:grid-cols-[auto_1fr_auto] sm:px-9">
      <span className="pointer-events-none absolute -top-[30px] right-[220px] h-[200px] w-[46px] -skew-x-[18deg] bg-amber opacity-[0.12]" />
      <span className="grid size-16 place-items-center rounded-[18px] border border-edge bg-bg">
        <span className="brand-pic" data-brand-img="dark">
          <Image src="/brand/mark.png" alt="" width={458} height={331} className="w-10" />
        </span>
        <span className="brand-pic" data-brand-img="light">
          <Image src="/brand/mark.light.png" alt="" width={458} height={331} className="w-10" />
        </span>
      </span>
      <div className="relative">
        <h3 className="text-[22px] font-bold tracking-[-0.03em]">{title}</h3>
        <p className="mt-1 text-[15px] text-mute">{body}</p>
      </div>
      <span className="relative">
        <Btn href="/board/free">{cta} →</Btn>
      </span>
    </div>
  );
}
