import Image from "next/image";

// A product screenshot inside a simple browser frame.
export function ShotFrame({
  src,
  alt,
  label,
  ratio = "aspect-[16/10]",
  priority = false,
}: {
  src: string;
  alt: string;
  label?: string;
  ratio?: string;
  priority?: boolean;
}) {
  return (
    <figure className="overflow-hidden border border-navy-600 bg-cream-50 shadow-[6px_6px_0_0_rgba(171,127,60,0.4)]">
      <div className="flex items-center gap-1.5 border-b border-navy-600 bg-navy-800 px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-brass-500/70" />
        <span className="h-2 w-2 rounded-full bg-brass-400/50" />
        <span className="h-2 w-2 rounded-full bg-brass-300/40" />
        {label && <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.14em] text-cream-300">{label}</span>}
      </div>
      <div className={`relative w-full ${ratio}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 560px, 92vw"
          className="object-cover object-left-top"
          priority={priority}
        />
      </div>
    </figure>
  );
}
