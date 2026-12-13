"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { imageUrl, isUnoptimized } from "@/lib/images";

/**
 * 받기 전에 확인하는 자리.
 *
 * 소프트웨어는 설명을 읽어도 감이 안 온다. 실제로 움직이는 걸 봐야 받을지 정한다.
 * 그래서 스크린샷 · 영상 · 브라우저에서 바로 체험을 한곳에 묶었다.
 *
 * 있는 탭만 보여준다. 세 개를 다 만들어놓고 "준비 중"으로 채우지 않는다.
 * 상세 화면 맨 위 갤러리 자리다. 큰 화면 + 설명 + 썸네일 줄.
 */

type Img = { path: string; alt: string | null };

/** YouTube 주소는 임베드 형태로 바꾼다. */
function youtubeEmbed(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/,
  );
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

export function ProductPreview({
  name,
  images,
  videoUrl,
  demoUrl,
  compactImages = false,
  tint = "var(--color-amber)",
}: {
  name: string;
  images: Img[];
  videoUrl: string | null;
  demoUrl: string | null;
  /** 세로형 모바일 캡처. 가로 창 대신 폰 틀에 담는다. */
  compactImages?: boolean;
  /** 갤러리 바탕을 옅게 물들일 색 (분류색) */
  tint?: string;
}) {
  const t = useTranslations("preview");

  const tabs = [
    images.length > 0 && { key: "shots", label: t("screenshots") },
    videoUrl && { key: "video", label: t("video") },
    demoUrl && { key: "demo", label: t("demo") },
  ].filter(Boolean) as { key: string; label: string }[];

  const [tab, setTab] = useState(tabs[0]?.key);
  const [shot, setShot] = useState(0);

  // 보여줄 게 하나도 없으면 아무것도 그리지 않는다
  if (tabs.length === 0) return null;

  const embed = videoUrl ? youtubeEmbed(videoUrl) : null;
  const current = images[shot];

  return (
    <div>
      {/* 탭이 하나뿐이면 탭 줄을 그리지 않는다 */}
      {tabs.length > 1 && (
        <div
          role="tablist"
          className="mb-3 inline-flex gap-[2px] rounded-[12px] border border-line bg-panel p-1"
        >
          {tabs.map((x) => (
            <button
              key={x.key}
              role="tab"
              aria-selected={tab === x.key}
              onClick={() => setTab(x.key)}
              className={`rounded-[9px] px-[13px] py-[7px] text-[13.5px] font-medium transition-colors ${
                tab === x.key ? "bg-panel-3 text-ink" : "text-mute hover:text-ink"
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}

      {tab === "shots" && current && (
        <div>
          <div
            className="overflow-hidden rounded-[20px] border border-edge px-5 pt-5 shadow-card sm:px-7 sm:pt-7"
            style={{
              background: `radial-gradient(100% 80% at 0% 0%, color-mix(in srgb, ${tint} 18%, transparent), transparent 60%), var(--color-panel-2)`,
            }}
          >
            {compactImages ? (
              <div className="flex justify-center pb-7">
                <div className="relative h-[520px] w-[250px] rounded-[34px] border border-white/15 bg-[#0c0b0a] p-2 shadow-window sm:h-[600px] sm:w-[288px]">
                  <span className="absolute left-1/2 top-[15px] z-10 h-[16px] w-[60px] -translate-x-1/2 rounded-[10px] bg-black" />
                  <Image
                    src={imageUrl(current.path)}
                    alt={current.alt ?? name}
                    width={600}
                    height={1300}
                    className="h-full w-full rounded-[27px] object-cover object-top"
                    unoptimized={isUnoptimized(current.path)}
                  />
                </div>
              </div>
            ) : (
              <figure className="u-window !rounded-b-none !border-b-0">
                <div className="flex h-[30px] items-center gap-[6px] border-b border-line bg-panel-2 px-3">
                  {[0, 1, 2].map((i) => (
                    <i key={i} className="size-[10px] rounded-full border border-edge bg-panel-3" />
                  ))}
                  <span className="ml-[10px] truncate text-[11.5px] text-dim">{name}</span>
                </div>
                <Image
                  src={imageUrl(current.path)}
                  alt={current.alt ?? name}
                  width={1280}
                  height={800}
                  className="h-auto w-full"
                  unoptimized={isUnoptimized(current.path)}
                />
              </figure>
            )}
          </div>

          <div className="flex justify-between gap-4 pb-1 pt-3 text-[13px] text-mute">
            <span className="truncate">{current.alt ?? name}</span>
            {images.length > 1 && (
              <span className="shrink-0 font-mono text-dim">
                {String(shot + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2">
              {images.map((img, i) => (
                <button
                  key={img.path}
                  onClick={() => setShot(i)}
                  aria-label={img.alt ?? `${i + 1}`}
                  aria-current={i === shot || undefined}
                  className={`h-16 overflow-hidden rounded-[10px] border bg-panel-2 transition-all ${
                    i === shot
                      ? "border-amber opacity-100 shadow-[0_0_0_2px_color-mix(in_srgb,var(--color-amber)_35%,transparent)]"
                      : "border-edge opacity-65 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={imageUrl(img.path)}
                    alt=""
                    width={168}
                    height={104}
                    className="h-full w-full object-cover object-left-top"
                    unoptimized={isUnoptimized(img.path)}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "video" && videoUrl && (
        <div className="overflow-hidden rounded-[20px] border border-edge bg-panel shadow-card">
          {embed ? (
            <iframe
              src={embed}
              title={`${name} — ${t("video")}`}
              allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
              className="aspect-video w-full"
            />
          ) : (
            <video
              src={videoUrl}
              controls
              preload="metadata"
              className="aspect-video w-full"
            />
          )}
        </div>
      )}

      {tab === "demo" && demoUrl && (
        <div>
          <p className="mb-3 text-[13px] text-dim">{t("demoNote")}</p>
          <div className="overflow-hidden rounded-[20px] border border-edge bg-panel shadow-card">
            <iframe
              src={demoUrl}
              title={`${name} — ${t("demo")}`}
              // 남의 페이지를 우리 창에 띄우는 것이라 권한을 최소로 준다
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-[560px] w-full"
            />
          </div>
          <p className="mt-2 text-right">
            <a
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] font-semibold text-amber hover:underline"
            >
              {t("openInNewTab")} ↗
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
