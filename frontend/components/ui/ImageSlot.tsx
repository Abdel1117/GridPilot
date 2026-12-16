import Image from 'next/image';

type Props = { src?: string; alt?: string; label: string; height?: number | string; rounded?: boolean };

/**
 * Image with the Nocturne "lighten" blend. Without `src` it renders a labelled placeholder.
 * Put files in /public/images and pass e.g. src="/images/hero.jpg".
 */
export default function ImageSlot({ src, alt = '', label, height = '100%', rounded = false }: Props) {
  const radius = rounded ? 'var(--radius-lg)' : undefined;
  if (!src) {
    return (
      <div className="image-slot image-slot--empty" style={{ height, borderRadius: radius }}>
        {label}
      </div>
    );
  }
  return (
    <div className="image-slot lighten" style={{ height, borderRadius: radius }}>
      <Image src={src} alt={alt || label} fill sizes="(max-width: 960px) 100vw, 50vw" style={{ objectFit: 'cover' }} />
    </div>
  );
}
