import { useState } from "react";
import { images, imageUrl, smallUrl } from "@/lib/images";

type Props = {
  name: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

export default function Img({ name, alt, className = "", priority = false, sizes }: Props) {
  const [loaded, setLoaded] = useState(false);
  const meta = images[name];
  const small = smallUrl(name);

  return (
    <img
      src={imageUrl(name)}
      srcSet={small && sizes ? `${small} 480w, ${imageUrl(name)} ${meta.width}w` : undefined}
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
