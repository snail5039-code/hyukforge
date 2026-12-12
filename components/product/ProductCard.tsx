import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { IconBox, Pill, Tag, categoryColor } from "@/components/ui";
import { AppWindow, PhoneFrame } from "./AppWindow";
import { platformLabel, shortDate } from "@/lib/format";
import { imageUrl, isPortrait, isUnoptimized } from "@/lib/images";
import type { Product } from "@/lib/queries/products";

/**
 * 제품 카드. 홈과 제품 목록이 같이 쓴다.
 *
 * 예전에는 표였다. 표는 정직했지만 스크린샷이 한 장도 안 보여서,
 * 무엇을 만든 곳인지 글을 다 읽어야 알 수 있었다. 카드 위쪽은 분류색이
 * 옅게 깔린 바탕에 실제 화면을 앱 창(또는 폰) 모양으로 담는다.
 */
export async function ProductCard({ product: p }: { product: Product }) {
  const t = await getTranslations();
  const shot = p.images[0];
  const color = categoryColor(p.category);

  return (
    <Link
      href={`/products/${p.slug}`}
      className="u-card group flex flex-col overflow-hidden transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-edge"
    >
      <div
        className="relative h-[196px] overflow-hidden border-b border-line px-[22px] pt-[22px]"
        style={{
          background: `radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, ${color} 20%, transparent), transparent 62%), var(--color-panel-2)`,
        }}
      >
        {shot ? (
          isPortrait(p.slug) ? (
            <PhoneFrame
              src={imageUrl(shot.path)}
              alt={shot.alt ?? p.name}
              unoptimized={isUnoptimized(shot.path)}
              className="mx-auto h-[240px] w-[128px] !rounded-[22px] !p-[5px] transition-transform duration-300 group-hover:-translate-y-[6px]"
            />
          ) : (
            <AppWindow
              title={p.name}
              compact
              src={imageUrl(shot.path)}
              unoptimized={isUnoptimized(shot.path)}
              alt={shot.alt ?? p.name}
              className="h-[220px] !rounded-b-none !border-b-0 transition-transform duration-300 group-hover:-translate-y-[6px]"
              imageClassName="min-h-0 w-full flex-1 object-cover object-left-top"
            />
          )
        ) : (
          <div className="grid h-full place-items-center pb-[22px]">
            <IconBox letter={p.iconLetter} category={p.category} size="lg" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 py-[18px]">
        <div className="flex flex-wrap items-center gap-2">
          <Tag
            slug={p.category}
            label={p.category ? t(`category.${p.category}`) : "—"}
          />
          <StatusPill product={p} />
        </div>
        <h3 className="mb-[5px] mt-2 text-[17px] font-bold tracking-[-0.02em]">
          {p.name}
        </h3>
        {p.tagline && (
          <p className="u-clamp-2 text-[13.5px] leading-[1.6] text-mute">
            {p.tagline}
          </p>
        )}

        {/* 설명이 짧은 카드도 아래 줄이 바닥에 붙게 남는 자리를 채운다 */}
        <div className="min-h-4 flex-1" />
        <div className="flex items-center gap-2 border-t border-dashed border-edge pt-[14px] text-[12.5px] text-dim">
          <span>
            {p.kind === "webapp" ? "Web" : platformLabel(p.platforms)}
          </span>
          <span>·</span>
          <time dateTime={p.updatedAt ?? undefined}>{shortDate(p.updatedAt)}</time>
          <span className="ml-auto inline-flex items-center gap-[5px] font-semibold text-ink transition-colors group-hover:text-amber">
            {t("product.details")}
            <span className="transition-transform group-hover:translate-x-[3px]">→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

/**
 * 상태를 알약 하나로. 배포됨 > 구현 중 > 구현 완료(미배포) 순으로 중요하다.
 * 둘 다 늘어놓으면 카드마다 알약이 세 개가 돼 분류가 묻힌다. 둘 다는 상세에서 본다.
 */
export async function StatusPill({ product: p }: { product: Product }) {
  const t = await getTranslations();
  if (p.deploymentStatus === "deployed")
    return (
      <Pill tone="ok" dot>
        {t("product.deployment.deployed")}
      </Pill>
    );
  if (p.implementationStatus === "in_progress")
    return (
      <Pill tone="amber" dot>
        {t("product.implementation.in_progress")}
      </Pill>
    );
  if (p.deploymentStatus === "suspended")
    return <Pill tone="dim">{t("product.deployment.suspended")}</Pill>;
  return <Pill>{t("product.implementation.implemented")}</Pill>;
}

/** 카드 격자. 비어 있으면 빈 칸 안내. */
export async function ProductGrid({ products }: { products: Product[] }) {
  const t = await getTranslations();

  if (!products.length) {
    return (
      <p className="u-card py-12 text-center text-[14px] text-dim">
        {t("common.empty")}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
