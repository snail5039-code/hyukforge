import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ProductGrid } from "./ProductCard";
import { SearchBox } from "@/components/search/SearchBox";
import { categoryVar } from "@/lib/format";
import { AdminLink } from "@/components/admin/AdminOnly";
import type { CategorySlug, Product } from "@/lib/queries/products";

const CATEGORIES: CategorySlug[] = [
  "office",
  "games",
  "utilities",
  "webapps",
  "labs",
];

/**
 * 제품 목록.
 *
 * 분류는 카드 타일로 늘어놓지 않고 알약 모양 필터 한 줄로 낸다.
 * 목록 자체는 스크린샷이 보이는 카드 격자다 (ProductCard).
 */
export async function ProductsPage({
  products,
  active,
  basePath = "/products",
  locale,
  search = "",
}: {
  products: Product[];
  active?: CategorySlug;
  basePath?: string;
  locale: string;
  /** 검색어. 목록은 이미 걸러진 채로 온다 — 여기서는 표시와 링크에만 쓴다 */
  search?: string;
}) {
  const t = await getTranslations();

  // 분류를 바꿔도 검색어가 풀리면 안 된다 (게시판의 쪽 넘기기와 같은 이유)
  const href = (category?: CategorySlug) => {
    const p = new URLSearchParams();
    if (category) p.set("category", category);
    if (search) p.set("q", search);
    const qs = p.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const counts = CATEGORIES.map((c) => ({
    slug: c,
    count: products.filter((p) => p.category === c).length,
  }));

  const shown = active
    ? products.filter((p) => p.category === active)
    : products;

  return (
    <main className="mx-auto max-w-page px-gutter pb-10">
      <header className="pt-16">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <div className="u-kicker mb-[10px]">HyukForge</div>
            <h1 className="text-[32px] font-extrabold tracking-[-0.04em] sm:text-[40px]">
              {t("section.products")}
            </h1>
          </div>
          {/* 관리자에게만 보인다 */}
          <span className="ml-auto flex gap-2">
            <AdminLink href={`/${locale}/admin/products/new`}>+ 새 제품</AdminLink>
            <AdminLink href={`/${locale}/admin`}>관리</AdminLink>
          </span>
        </div>
        <p className="mt-3 max-w-[40em] text-[16px] leading-[1.7] text-mute">
          {t("home.lead")}
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pb-7 pt-8">
        <nav className="inline-flex flex-wrap gap-[2px] rounded-[12px] border border-line bg-panel p-1">
          <FilterLink
            href={href()}
            label={t("category.all")}
            count={products.length}
            on={!active}
          />
          {counts.map(({ slug, count }) => (
            <FilterLink
              key={slug}
              href={href(slug)}
              label={t(`category.${slug}`)}
              count={count}
              on={active === slug}
              color={categoryVar[slug]}
            />
          ))}
        </nav>

        <span className="ml-auto">
          <SearchBox
            path={basePath}
            initial={search}
            keep={{ category: active }}
          />
        </span>
      </div>

      {search && shown.length === 0 ? (
        <p className="u-card py-12 text-center text-[14px] text-dim">
          {t("search.none", { term: search })}
        </p>
      ) : (
        <ProductGrid products={shown} />
      )}
    </main>
  );
}

function FilterLink({
  href,
  label,
  count,
  on,
  color,
}: {
  href: string;
  label: string;
  count: number;
  on: boolean;
  color?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-[6px] rounded-[9px] px-[13px] py-[7px] text-[13.5px] font-medium transition-colors ${
        on
          ? "bg-panel-3 text-ink shadow-[inset_0_1px_0_rgb(255_240_220/0.05)]"
          : "text-mute hover:text-ink"
      }`}
    >
      {color && (
        <i
          className="size-[7px] -skew-x-[18deg] rounded-[2px]"
          style={{ background: `var(${color})` }}
        />
      )}
      {label}
      <sup className="text-[11px] font-medium text-dim">{count}</sup>
    </Link>
  );
}
