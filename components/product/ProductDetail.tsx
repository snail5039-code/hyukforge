import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Btn, IconBox, Label, Pill, SpecRow, Tag, categoryColor } from "@/components/ui";
import { ProductPreview } from "./ProductPreview";
import { RichParagraph } from "./RichText";
import { AdminLink } from "@/components/admin/AdminOnly";
import { fileSize, linkLabel, platformLabel, shortDate } from "@/lib/format";
import { isPortrait } from "@/lib/images";
import type { Product } from "@/lib/queries/products";
import type { ChangelogEntry } from "@/lib/queries/changelog";

/**
 * 제품 상세.
 *
 * 머리(아이콘·이름·상태·받기 버튼) → 갤러리와 사양 카드 → 소개와 변경 내역.
 * 파는 게 소프트웨어니까 화면이 가장 크게 들어가고, 받으려는 사람이 먼저 확인하는
 * "내 환경에서 돌아가나"(사양)는 갤러리 바로 옆에 둔다.
 */
export async function ProductDetail({
  product: p,
  history = [],
  locale,
}: {
  product: Product;
  history?: ChangelogEntry[];
  locale: string;
}) {
  const t = await getTranslations();
  const canDownload = p.kind === "download" && p.latest;
  const hasMedia = p.images.length > 0 || p.videoUrl || p.demoUrl;

  return (
    <main className="mx-auto max-w-page px-gutter pb-10">
      {/* 어디에 있는지 — 목록으로 돌아가는 길을 항상 열어둔다 */}
      <nav className="flex items-center gap-2 pt-7 text-[13px] text-dim">
        <Link href="/products" className="transition-colors hover:text-amber">
          {t("section.products")}
        </Link>
        <span>/</span>
        {p.category && (
          <>
            <Link
              href={`/products?category=${p.category}`}
              className="transition-colors hover:text-amber"
            >
              {t(`category.${p.category}`)}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-ink">{p.name}</span>
        {/* 관리자에게만 보인다 */}
        <span className="ml-auto">
          <AdminLink href={`/${locale}/admin/products/${p.id}`}>수정</AdminLink>
        </span>
      </nav>

      <header className="grid grid-cols-1 items-center gap-x-[22px] gap-y-5 pb-[30px] pt-[26px] sm:grid-cols-[auto_1fr] lg:grid-cols-[auto_1fr_auto]">
        <IconBox letter={p.iconLetter} category={p.category} size="lg" />

        <div className="min-w-0">
          <h1 className="text-[32px] font-extrabold leading-[1.15] tracking-[-0.04em] sm:text-[40px]">
            {p.name}
          </h1>
          {p.tagline && (
            <p className="mt-[6px] text-[16.5px] text-mute">{p.tagline}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-[6px]">
            <Tag
              slug={p.category}
              label={p.category ? t(`category.${p.category}`) : "—"}
              pill
            />
            <Pill tone={p.implementationStatus === "in_progress" ? "amber" : "ok"}>
              {t(`product.implementation.${p.implementationStatus}`)}
            </Pill>
            <Pill tone={p.deploymentStatus === "deployed" ? "ok" : "plain"}>
              {t(`product.deployment.${p.deploymentStatus}`)}
            </Pill>
            {p.isFree && <Pill>{t("product.free")}</Pill>}
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 sm:col-span-2 lg:col-span-1 lg:items-end">
          {p.kind === "webapp" && p.externalUrl ? (
            <Btn href={p.externalUrl} external variant="primary" size="lg">
              {t("product.open")} ↗
            </Btn>
          ) : canDownload ? (
            <Btn href={`/api/download/${p.latest!.id}`} unlocalized variant="primary" size="lg">
              {t("product.download")} ↓
            </Btn>
          ) : p.kind === "source" && p.repoUrl ? (
            /* 소스만 공개한 제품은 받을 것이 없다. "곧 공개" 라고 적으면
               오지 않을 것을 기다리게 만든다. 있는 것(저장소)으로 보낸다. */
            <Btn href={p.repoUrl} external variant="primary" size="lg">
              {t("product.viewSource")} ↗
            </Btn>
          ) : (
            <Btn size="lg">{t("product.comingSoon")}</Btn>
          )}
          <small className="text-[12px] text-dim">
            {canDownload
              ? t("product.loginRequired")
              : p.repoUrl
                ? `GitHub · ${linkLabel(p.repoUrl)}`
                : null}
          </small>
        </div>
      </header>

      <div className={`grid grid-cols-1 gap-4 ${hasMedia ? "lg:grid-cols-[minmax(0,1fr)_300px]" : ""}`}>
        {hasMedia && (
          <ProductPreview
            name={p.name}
            images={p.images}
            videoUrl={p.videoUrl}
            demoUrl={p.demoUrl}
            // 폰 세로 캡처를 쓰는 제품. 가로 틀에 그대로 넣으면 이미지가 화면 몇 배로 길어진다
            compactImages={isPortrait(p.slug)}
            tint={categoryColor(p.category)}
          />
        )}

        <aside className={hasMedia ? "" : "max-w-[420px]"}>
          <div className="u-card !rounded-[20px] px-5 py-[6px]">
            {p.latest && (
              <SpecRow label={t("product.version")}>
                {p.latest.version} · {shortDate(p.latest.releasedAt)}
              </SpecRow>
            )}
            <SpecRow label={t("product.platform")}>
              {p.kind === "webapp" ? "Web" : platformLabel(p.platforms)}
            </SpecRow>
            {p.latest?.fileSize != null && (
              <SpecRow label={t("product.size")}>
                {fileSize(p.latest.fileSize)}
              </SpecRow>
            )}
            {/* 받을 것이 있는 제품만. 0 회면 0 을 쓴다 — 숫자는 진짜만 */}
            {p.kind === "download" && p.latest && (
              <SpecRow label={t("product.downloads")}>
                {p.downloadCount.toLocaleString()}
              </SpecRow>
            )}
            <SpecRow label={t("product.status")}>
              {t(`product.implementation.${p.implementationStatus}`)} ·{" "}
              {t(`product.deployment.${p.deploymentStatus}`)}
            </SpecRow>
            <SpecRow label={t("product.updated")}>
              <span className="font-mono">{shortDate(p.updatedAt)}</span>
            </SpecRow>
            <SpecRow label={t("product.price")} accent={p.isFree}>
              {p.isFree ? t("product.free") : "—"}
            </SpecRow>
            {/* 열린 소스는 저장소로 보내고, 아니면 아니라고 적는다.
                줄을 숨기면 "안 적어둔 것"과 구분이 안 된다. */}
            <SpecRow label={t("product.source")}>
              {p.repoUrl ? (
                <a
                  href={p.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber hover:underline"
                >
                  GitHub ↗
                </a>
              ) : (
                <span className="font-normal text-dim">{t("product.sourcePrivate")}</span>
              )}
            </SpecRow>
          </div>
          {!hasMedia && (
            <p className="mt-3 text-[13px] text-dim">
              <Label>{t("preview.none")}</Label>
            </p>
          )}
        </aside>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          {p.description && (
            <section>
              <h2 className="mb-4 text-[24px] font-extrabold tracking-[-0.03em]">
                {t("section.about")}
              </h2>
              {/* 마크다운 렌더링은 나중에. 지금은 문단 나누기·줄바꿈·주소 링크만 처리한다. */}
              <div className="max-w-[64ch] space-y-4 text-[16px] leading-[1.85] text-mute">
                {p.description.split("\n\n").map((para, i) => (
                  <RichParagraph key={i} text={para} />
                ))}
              </div>
            </section>
          )}

          {p.requirements && (
            <section className={p.description ? "mt-10" : ""}>
              <h2 className="mb-4 text-[24px] font-extrabold tracking-[-0.03em]">
                {t("product.requirements")}
              </h2>
              <ul>
                {p.requirements
                  .split("\n")
                  .filter(Boolean)
                  .map((line) => (
                    <li
                      key={line}
                      className="flex gap-[10px] border-t border-line py-[10px] text-[14px] text-mute"
                    >
                      <i className="mt-2 size-[6px] shrink-0 -skew-x-[18deg] rounded-[2px] bg-amber" />
                      {line}
                    </li>
                  ))}
              </ul>
            </section>
          )}
        </div>

        {history.length > 0 && (
          <aside>
            <div className="u-card sticky top-[84px] max-h-[calc(100vh-110px)] overflow-y-auto !rounded-[20px] px-[22px] pb-[6px] pt-[22px]">
              <h3 className="mb-4 text-[18px] font-bold tracking-[-0.02em]">
                {t("product.changelog")}
              </h3>
              <ol className="relative pl-[22px] before:absolute before:bottom-2 before:left-1 before:top-2 before:w-[2px] before:rounded-[2px] before:bg-edge">
                {history.map((e) => (
                  <li
                    key={e.id}
                    className="relative pb-[18px] before:absolute before:-left-[22px] before:top-[6px] before:size-[10px] before:rounded-full before:border-2 before:border-amber before:bg-bg"
                  >
                    <time dateTime={e.date} className="text-[12px] text-dim">
                      {shortDate(e.date)}
                    </time>
                    <p className="mt-[2px] text-[13.5px] leading-[1.6] text-mute">
                      {e.body}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
