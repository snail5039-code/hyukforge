import { getTranslations } from "next-intl/server";
import { Btn, Tag, categoryColor } from "@/components/ui";
import { AppWindow, PhoneFrame } from "./AppWindow";
import { lead, platformLabel, shortDate } from "@/lib/format";
import { imageUrl, isPortrait, isUnoptimized } from "@/lib/images";
import type { Product } from "@/lib/queries/products";

/**
 * 대표 제품 하나만 크게. 나머지는 아래 카드 격자로 간다.
 * 모든 카드를 같은 크기로 두면 위계가 사라진다. (docs/DESIGN.md 5장)
 */
export async function Featured({
  product: p,
  shotIndex = 0,
}: {
  product: Product;
  /** 몇 번째 스크린샷을 쓸지. 홈은 히어로가 첫 장을 쓰므로 다음 장을 넘긴다. */
  shotIndex?: number;
}) {
  const t = await getTranslations();
  const shot = p.images[shotIndex] ?? p.images[0];
  const color = categoryColor(p.category);
  const about = p.description ? lead(p.description, 150) : null;

  // 네 칸 모두 DB 에 있는 값이다. 지어낸 지표를 넣지 않는다 (docs/DESIGN.md "숫자는 진짜만")
  const metrics = [
    {
      value: p.kind === "webapp" ? "Web" : platformLabel(p.platforms),
      label: t("product.platform"),
    },
    {
      value: t(`product.deployment.${p.deploymentStatus}`),
      label: t("product.deployment.label"),
    },
    { value: shortDate(p.updatedAt), label: t("product.updated") },
    p.latest
      ? { value: p.latest.version, label: t("product.version") }
      : {
          value: p.isFree ? t("product.free") : "—",
          label: t("product.price"),
        },
  ];

  return (
    <article className="u-card mb-4 grid overflow-hidden !rounded-panel lg:grid-cols-[1.35fr_1fr]">
      <div
        className="relative min-h-[300px] overflow-hidden border-b border-line pl-6 pt-6 sm:pl-[34px] sm:pt-[34px] lg:min-h-[380px] lg:border-b-0 lg:border-r"
        style={{
          background: `radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, ${color} 22%, transparent), transparent 60%), var(--color-panel-2)`,
        }}
      >
        {shot && isPortrait(p.slug) ? (
          <div className="flex h-full items-end justify-center gap-5 pr-6">
            {p.images.slice(0, 2).map((img) => (
              <PhoneFrame
                key={img.path}
                src={imageUrl(img.path)}
                alt={img.alt ?? p.name}
                unoptimized={isUnoptimized(img.path)}
                className="h-[340px] w-[164px] translate-y-6"
              />
            ))}
          </div>
        ) : (
          <AppWindow
            title={p.name}
            src={shot ? imageUrl(shot.path) : undefined}
            unoptimized={shot ? isUnoptimized(shot.path) : undefined}
            alt={shot?.alt ?? p.name}
            className="h-[300px] w-[118%] !rounded-b-none !rounded-tr-none !border-b-0 !border-r-0 lg:h-[360px]"
            imageClassName="min-h-0 w-full flex-1 object-cover object-left-top"
          >
            <div className="grid flex-1 place-items-center px-6 py-10 text-center">
              <span className="u-label">{t("preview.none")}</span>
            </div>
          </AppWindow>
        )}
      </div>

      <div className="flex flex-col p-6 sm:p-[34px] sm:pb-[30px]">
        <div className="flex items-center gap-2">
          <Tag
            slug={p.category}
            label={p.category ? t(`category.${p.category}`) : "—"}
          />
          <span className="text-[12.5px] text-dim">· {t("home.featured")}</span>
        </div>
        <h3 className="mb-[10px] mt-3 text-[28px] font-extrabold leading-[1.2] tracking-[-0.035em] sm:text-[30px]">
          {p.name}
        </h3>
        {p.tagline && (
          <p className="text-[15px] font-medium leading-[1.6] text-ink">
            {p.tagline}
          </p>
        )}
        {about && about !== p.tagline && (
          <p className="u-clamp-3 mt-2 text-[14.5px] leading-[1.7] text-mute">
            {about}
          </p>
        )}

        <div className="my-[22px] grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line bg-line">
          {metrics.map((m) => (
            <div key={m.label} className="bg-panel px-[15px] py-[13px]">
              <b className="block truncate text-[19px] font-bold tracking-[-0.03em]">
                {m.value}
              </b>
              <small className="text-[12px] text-dim">{m.label}</small>
            </div>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2">
          <Btn href={`/products/${p.slug}`} variant="primary">
            {t("product.details")} <span>→</span>
          </Btn>
          {p.kind === "webapp" && p.externalUrl ? (
            <Btn href={p.externalUrl} external>
              {t("product.open")} ↗
            </Btn>
          ) : p.repoUrl ? (
            <Btn href={p.repoUrl} external>
              {t("product.source")} ↗
            </Btn>
          ) : null}
        </div>
      </div>
    </article>
  );
}
