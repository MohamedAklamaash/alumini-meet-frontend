import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { galleryNames } from "@/lib/images";

const names = galleryNames.slice(0, 14);
const shapes = ["h-[52vh] w-[34vh]", "h-[40vh] w-[56vh]", "h-[56vh] w-[40vh]", "h-[44vh] w-[44vh]"];

export default function GalleryPin() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  useEffect(() => {
    const measure = () => {
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const cards = names.map((n, i) => (
    <div key={n} className={`${shapes[i % shapes.length]} shrink-0 overflow-hidden rounded-3xl border border-ink/10`}>
      <Img name={n} alt={`Alumni meet photo ${i + 1}`} sizes="50vh" className="h-full w-full object-cover" />
    </div>
  ));

  return (
    <section id="gallery" ref={section} style={reduce ? undefined : { height: `calc(100vh + ${distance}px)` }} className="relative border-t border-ink/10">
      <div className={reduce ? "py-24" : "sticky top-0 flex h-screen flex-col justify-center overflow-hidden"}>
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand-deep">05 / Gallery</p>
          <h2 className="mt-5 font-display text-5xl leading-[0.98] text-ink sm:text-7xl">
            Faces you will <span className="italic text-brand-deep">recognise.</span>
          </h2>
        </div>
        {reduce ? (
          <div className="mt-10 flex gap-4 overflow-x-auto px-5 pb-4 sm:px-8">{cards}</div>
        ) : (
          <motion.div ref={track} style={{ x }} className="mt-10 flex w-max items-center gap-5 px-5 will-change-transform sm:px-8">
            {cards}
          </motion.div>
        )}
      </div>
    </section>
  );
}
