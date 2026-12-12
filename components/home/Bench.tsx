import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { StatusPill } from "@/components/product/ProductCard";
import { shortDate } from "@/lib/format";
import { imageUrl, isUnoptimized } from "@/lib/images";
import type { Product } from "@/lib/queries/products";
import type { ChangelogEntry } from "@/lib/queries/changelog";

/**
 * "지금 작업대 위에" — 최근에 손댄 제품 세 개와 그 제품의 마지막 개발 기록.
 *
 * 다 만든 것만 진열하면 멈춘 가게처럼 보인다. 혼자 만드는 곳이라 더 그렇다.
 * 진행률이나 지표를 따로 지어내지 않고, 개발 기록에 이미 있는 최신 한 줄을 쓴다.
 */
export async function Bench({
  items,
}: {
  items: { product: Product; entry: ChangelogEntry }[];
}) {
  if (!items.length) return null;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {items.map(({ product: p, entry }) => {
        const shot = p.images[0];
        return (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="u-card group relative flex flex-col overflow-hidden p-[22px] transition-[transform,border-color] duration-200 hover:-translate-y-[2px] hover:border-edge"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <StatusPill product={p} />
              <time dateTime={entry.date} className="text-[12px] text-dim">
                {shortDate(entry.date)}
              </time>
            </div>
            <h3 className="mb-[6px] text-[19px] font-bold tracking-[-0.02em] transition-colors group-hover:text-amber">
              {p.name}
            </h3>
            <p className="u-clamp-3 text-[14px] leading-[1.6] text-mute">
              {entry.body}
            </p>

            {shot && (
              <div className="relative -mx-[22px] -mb-[22px] mt-[18px] h-[150px] overflow-hidden border-t border-line">
                <Image
                  src={imageUrl(shot.path)}
                  alt=""
                  width={800}
                  height={500}
                  unoptimized={isUnoptimized(shot.path)}
                  className="h-full w-full object-cover object-top"
                />
                <span className="absolute inset-0 bg-[linear-gradient(transparent_45%,var(--color-panel))]" />
              </div>
            )}
          </Link>
        );
      })}
    </div>
  );
}
