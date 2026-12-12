import Image from "next/image";

/**
 * 제품 화면을 담는 창 프레임.
 *
 * 스크린샷이 아직 없으면 children 자리에 대신 보일 것을 넣는다.
 * 3D 렌더나 추상 도형으로 때우지 않는다.
 */
export function AppWindow({
  title,
  footLeft,
  footRight,
  src,
  unoptimized,
  alt,
  imageClassName,
  className = "",
  compact = false,
  preload = false,
  children,
}: {
  title: string;
  footLeft?: string;
  footRight?: string;
  src?: string;
  /** Storage 에서 온 이미지면 켠다 (lib/images.ts) */
  unoptimized?: boolean;
  alt?: string;
  /** 목록·대표 카드처럼 원본 비율과 무관하게 화면 자리를 고정할 때 쓴다. */
  imageClassName?: string;
  className?: string;
  /** 카드 안의 작은 창. 제목 표시줄을 낮춘다. */
  compact?: boolean;
  /** 첫 화면에 바로 보이는 큰 이미지 */
  preload?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <figure className={`u-window flex flex-col ${className}`}>
      <div
        className={`flex shrink-0 items-center gap-[6px] border-b border-line bg-panel-2 px-3 ${
          compact ? "h-[22px]" : "h-[30px]"
        }`}
      >
        {[0, 1, 2].map((i) => (
          <i
            key={i}
            className={`rounded-full border border-edge bg-panel-3 ${
              compact ? "size-[7px]" : "size-[10px]"
            }`}
          />
        ))}
        {!compact && (
          <figcaption className="ml-[10px] truncate text-[11.5px] text-dim">
            {title}
          </figcaption>
        )}
      </div>

      {src ? (
        <Image
          src={src}
          alt={alt ?? title}
          width={1280}
          height={800}
          unoptimized={unoptimized}
          preload={preload}
          className={imageClassName ?? "h-auto w-full"}
        />
      ) : (
        children
      )}

      {(footLeft || footRight) && (
        <div className="flex justify-between border-t border-line px-[14px] py-[9px] text-[12px] text-dim">
          <span>{footLeft}</span>
          <span>{footRight}</span>
        </div>
      )}
    </figure>
  );
}

/** 폰 세로 캡처를 담는 틀. 위쪽 가운데에 카메라 자리가 있다. */
export function PhoneFrame({
  src,
  alt,
  unoptimized,
  className = "",
  preload = false,
}: {
  src: string;
  alt: string;
  unoptimized?: boolean;
  className?: string;
  preload?: boolean;
}) {
  return (
    <div
      // 무대에 띄울 때는 부르는 쪽이 absolute 를 준다. relative 와 같이 붙으면 relative 가 이긴다
      className={`${className.includes("absolute") ? "" : "relative"} rounded-[30px] border border-white/15 bg-[#0c0b0a] p-[7px] shadow-[0_40px_80px_-25px_rgb(0_0_0/0.8),0_0_0_6px_rgb(255_255_255/0.03)] ${className}`}
    >
      <span className="absolute left-1/2 top-[13px] z-10 h-[15px] w-[54px] -translate-x-1/2 rounded-[10px] bg-black" />
      <Image
        src={src}
        alt={alt}
        width={600}
        height={1300}
        unoptimized={unoptimized}
        preload={preload}
        className="h-full w-full rounded-[24px] object-cover object-top"
      />
    </div>
  );
}
