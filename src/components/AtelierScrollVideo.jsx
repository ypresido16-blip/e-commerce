import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Scissors } from "lucide-react";
import tailorPoster from "../assets/tailor.jpg";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const CHAPTERS = [
  {
    step: "01",
    eyebrow: "Chapter 01 · Pattern & Cut",
    title: "Shaped From Raw Fabric",
    copy: "Every garment begins with measured chalk lines, hand-cut panels, and balanced drape.",
  },
  {
    step: "02",
    eyebrow: "Chapter 02 · Precision Stitching",
    title: "Sewn Stitch by Stitch",
    copy: "Guided through the needle with steady tension so every seam holds its structure.",
  },
  {
    step: "03",
    eyebrow: "Chapter 03 · Finished Piece",
    title: "Ready for Your Wardrobe",
    copy: "Pressed, inspected, and tailored to wear from day to evening.",
  },
];

const AtelierScrollVideo = () => {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const progressBarRef = useRef(null);
  const targetTimeRef = useRef(0);
  const unlockedRef = useRef(false);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    // Mobile browsers (iOS Safari / Chrome) require a touch/pointer gesture
    // before programmatic video.currentTime scrubbing updates frames reliably.
    const unlockVideo = () => {
      if (unlockedRef.current) return;
      unlockedRef.current = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            video.pause();
          })
          .catch(() => {
            unlockedRef.current = false;
          });
      }
    };

    window.addEventListener("touchstart", unlockVideo, { passive: true, once: true });
    window.addEventListener("pointerdown", unlockVideo, { passive: true, once: true });

    let rafId = 0;
    const syncVideoFrame = () => {
      if (
        video.readyState >= 1 &&
        Number.isFinite(video.duration) &&
        video.duration > 0 &&
        !video.seeking
      ) {
        const diff = Math.abs(video.currentTime - targetTimeRef.current);
        if (diff > 0.025) {
          video.currentTime = targetTimeRef.current;
        }
      }
      rafId = requestAnimationFrame(syncVideoFrame);
    };
    rafId = requestAnimationFrame(syncVideoFrame);

    const onLoadedMetadata = () => {
      video.pause();
      ScrollTrigger.refresh();
    };
    video.addEventListener("loadedmetadata", onLoadedMetadata);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => (window.innerWidth < 768 ? "+=160%" : "+=200%"),
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = self.progress;
          if (Number.isFinite(video.duration) && video.duration > 0) {
            targetTimeRef.current = progress * Math.max(video.duration - 0.05, 0);
          }

          if (progressBarRef.current) {
            gsap.set(progressBarRef.current, { scaleX: progress });
          }

          const nextChapter =
            progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
          setActiveChapter((prev) => (prev === nextChapter ? prev : nextChapter));
        },
      });
    }, sectionRef);

    return () => {
      cancelAnimationFrame(rafId);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      window.removeEventListener("touchstart", unlockVideo);
      window.removeEventListener("pointerdown", unlockVideo);
      ctx.revert();
    };
  }, []);

  const current = CHAPTERS[activeChapter];

  return (
    <section
      ref={sectionRef}
      className="relative flex h-[85vh] min-h-[520px] w-full items-end overflow-hidden bg-black text-white md:h-screen"
    >
      {/* Scroll-scrubbed sewing video */}
      <video
        ref={videoRef}
        src="/videos/sewing-story.mp4"
        poster={tailorPoster}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Editorial dark scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/45"
      />

      {/* Top Atelier Header + Step Indicator */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-6 md:px-14 md:pt-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 backdrop-blur-md">
          <Scissors size={13} className="text-gold" />
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F8EEDF]">
            Scroll to Sew
          </span>
        </div>

        <span className="font-mono text-xs tracking-[0.2em] text-gold">
          {current.step} / 03
        </span>
      </div>

      {/* Bottom Story Content + Gold Scroll Progress */}
      <div className="relative z-10 w-full px-5 pb-10 md:px-14 md:pb-16">
        <div className="max-w-xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold md:text-xs">
            {current.eyebrow}
          </p>

          <h2
            className="mt-2 text-3xl font-semibold leading-[1.06] text-[#F8EEDF] sm:text-4xl md:text-6xl"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            {current.title}
          </h2>

          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-stone-300 md:text-sm">
            {current.copy}
          </p>

          {/* 3-stage progress bar */}
          <div className="mt-5 flex items-center gap-4">
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/20">
              <div
                ref={progressBarRef}
                style={{ transform: "scaleX(0)" }}
                className="h-full w-full origin-left bg-gold"
              />
            </div>

            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-black transition hover:bg-gold active:scale-95"
            >
              Shop Pieces
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AtelierScrollVideo;
