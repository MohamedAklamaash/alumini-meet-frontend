import { useState } from "react";
import { images, imageUrl, mediumUrl, smallUrl } from "@/lib/images";

type Props = {
  name: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  medium?: boolean;
};

export default function Img({ name, alt, className = "", priority = false, sizes, medium = false }: Props) {
  const [loaded, setLoaded] = useState(false);
  const meta = images[name];
  const small = smallUrl(name);
  const mid = mediumUrl(name);
  const src = medium && mid ? mid : imageUrl(name);

  return (
    <img
      src={src}
      srcSet={!medium && small && sizes ? `${small} 480w, ${mid ? `${mid} 960w, ` : ""}${imageUrl(name)} ${meta.width}w` : undefined}
      alt={alt}
      width={meta.width}
      height={meta.height}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onLoad={() => setLoaded(true)}
      style={{ backgroundImage: `url(${meta.blur})`, backgroundSize: "cover", ...(loaded ? null : { opacity: 0 }) }}
      className={`transition-opacity duration-700 ${className}`}
    />
  );
}
