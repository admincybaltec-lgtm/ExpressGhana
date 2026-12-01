interface PageImageBannerProps {
  src: string;
  alt: string;
  caption: string;
}

export function PageImageBanner({ src, alt, caption }: PageImageBannerProps) {
  return (
    <figure className="relative isolate mx-auto mb-8 h-52 w-[calc(100%-2rem)] max-w-7xl overflow-hidden rounded-3xl bg-slate-950 shadow-lg shadow-slate-900/10 sm:mx-6 sm:h-64 sm:w-auto lg:mx-auto lg:h-72">
      <img
        src={src}
        alt={alt}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/35 to-transparent" aria-hidden="true" />
      <figcaption className="absolute inset-x-5 bottom-5 z-10 max-w-2xl text-lg font-semibold leading-snug text-white drop-shadow sm:inset-x-8 sm:bottom-8 sm:text-2xl">
        {caption}
      </figcaption>
    </figure>
  );
}
