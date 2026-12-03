"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { heroIntro } from "@/lib/motion";
import { ArrowRight, Check, Download } from "lucide-react";
import { GlowButton } from "@/components/site/GlowButton";
import { Magnetic } from "@/components/motion/Magnetic";
import { CompanyLogos } from "@/components/site/CompanyLogos";
import type { Campus } from "./campuses";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const VIMEO = "https://player.vimeo.com";

/** split a title into two lines of about the same length, at a space */
function twoLines(text: string): [string, string] {
  const words = text.split(" ");
  let best = 1;
  let gap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(
      words.slice(0, i).join(" ").length - words.slice(i).join(" ").length,
    );
    if (d < gap) {
      gap = d;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

/**
 * The campus page's hero, laid out after Scaler School of Technology's: the
 * whole first screen, the copy low in it. On the left, the programme as the
 * headline, its three tracks (the text is sot.upgrad.com's), the home hero's
 * two calls exactly (Apply Now with its moving border, the frosted-glass
 * Download Brochure, both magnetic) and the UGC and AICTE approvals as one quiet line; on the right,
 * the university and "Built by people who've worked at" with the company
 * logos running. Stacked and centred below lg. Behind it, the university's
 * own Virtual Tour (its first video, the one its About section plays),
 * silent and looping: its opening served from this site when the campus has
 * one (heroVideo, so it plays at once), otherwise as a Vimeo background over
 * the campus photo; under a dark overlay so the copy reads.
 * Then the facts (duration, campus, eligibility, age) as a strip under it.
 *
 * Motion (GSAP, lib/motion heroIntro): the film settles out of the dark,
 * the headline rises in word by word and the rest out of a soft blur, then
 * the facts strip comes up; on scroll the copy lifts away over the film.
 * Reduced motion: shown as it is.
 */
export function CampusHero({ campus }: { campus: Campus }) {
  const root = useRef<HTMLElement>(null);
  // the tour starts loading with the page (its player is in the server
  // HTML, and the connections to Vimeo are opened early); the campus photo
  // stays in front until Vimeo says the film is actually playing, so there
  // is never an empty grey player on screen
  // (only for a campus without its own hero video)
  if (!campus.heroVideo) {
    preconnect(VIMEO);
    preconnect("https://i.vimeocdn.com");
    preconnect("https://f.vimeocdn.com");
    preconnect("https://vod-adaptive-ak.vimeocdn.com");
  }
  const film = campus.videos[0];
  const filmRef = useRef<HTMLIFrameElement>(null);
  const [filmOn, setFilmOn] = useState(false);

  useEffect(() => {
    const frame = filmRef.current;
    if (!frame) return;
    // ask the player to report playback (Vimeo's postMessage API). The
    // player may load before or after this runs, and a request sent before
    // it is listening is lost, so ask on "ready" and keep asking every half
    // second until it answers
    const listen = () =>
      ["play", "timeupdate", "playProgress"].forEach((value) =>
        frame.contentWindow?.postMessage(
          JSON.stringify({ method: "addEventListener", value }),
          VIMEO,
        ),
      );
    let heard = false;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== VIMEO || e.source !== frame.contentWindow) return;
      let data: { event?: string; data?: { seconds?: number } } = {};
      try {
        data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      heard = true;
      if (data.event === "ready") listen();
      else if (
        data.event === "play" ||
        ((data.event === "timeupdate" || data.event === "playProgress") &&
          (data.data?.seconds ?? 0) > 0)
      )
        setFilmOn(true);
    };
    window.addEventListener("message", onMessage);
    listen();
    const retry = window.setInterval(() => {
      if (heard) window.clearInterval(retry);
      else listen();
    }, 500);
    return () => {
      window.clearInterval(retry);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  // the facts strip sits across the hero's foot, half on the hero and half
  // below it: its half height, kept as --half, sets how far it is pulled up
  // and how much room the hero keeps for it
  useEffect(() => {
    const sec = root.current;
    const strip = sec?.querySelector<HTMLElement>("[data-facts]");
    if (!sec || !strip) return;
    const ro = new ResizeObserver(() =>
      sec.style.setProperty("--half", `${strip.offsetHeight / 2}px`),
    );
    ro.observe(strip);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        heroIntro(root.current!);
        // on scroll the copy lifts away over the film
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          })
          .to("[data-hero-copy]", { yPercent: -18, autoAlpha: 0 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="campus-hero"
      aria-labelledby="campus-title"
      className="relative bg-canvas"
    >
      {/* the first screen, edge to edge */}
      <div className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-[#0b0b0c] pb-[calc(var(--half,52px)+40px)] pt-[132px] lg:pb-[calc(var(--half,52px)+56px)]">
        {/* the university's Virtual Tour, behind everything: the campus
            photo until the film starts, then the film, sized to cover the
            hero whatever its shape. It fills the hero from its top edge,
            running behind the see-through nav bar (no dark strip above it) */}
        <div
          aria-hidden
          data-hero-bg
          className="pointer-events-none absolute inset-0 -z-20 [container-type:size]"
        >
          {campus.heroVideo ? (
            // the film's opening, served from this site: a 30-second, 4 MB
            // loop that starts playing as soon as its first frames arrive,
            // on its own first frame until then
            <video
              src={campus.heroVideo}
              poster={campus.filmPoster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              tabIndex={-1}
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <Image
              src={campus.poster}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          )}
          {film && !campus.heroVideo && (
            <iframe
              src={`https://player.vimeo.com/video/${film.vimeo}?background=1&autoplay=1&loop=1&muted=1&dnt=1`}
              title={`${film.title} (background)`}
              allow="autoplay; fullscreen; picture-in-picture"
              tabIndex={-1}
              ref={filmRef}
              // scaled up a little: the tour has black letterbox bars cut into
              // its 16:9 frame, which this pushes out of view
              className={`absolute left-1/2 top-1/2 h-[max(100cqh,56.25cqw)] w-[max(100cqw,177.78cqh)] -translate-x-1/2 -translate-y-1/2 scale-[1.2] border-0 transition-opacity duration-1000 ${
                filmOn ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
        </div>
        {/* the overlay, as on Scaler's: an even dark tint over the whole
            film, deepening toward the foot (where the copy and the facts
            strip sit), and a little more toward the left edge (the
            headline) */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(11,11,12,0.4)_0%,rgba(11,11,12,0.38)_45%,rgba(11,11,12,0.7)_80%,#0b0b0c_100%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,11,12,0.45)_0%,rgba(11,11,12,0.1)_55%,rgba(11,11,12,0.25)_100%)]"
        />

        {/* the copy, low in the hero, as on Scaler's: the programme, its
            tracks, the calls and the approvals on the left; the university
            and who builds the programme, with the logos running, on the
            right. Stacked and centred below lg */}
        <div
          data-hero-copy
          className="container-page grid w-full items-end gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-16"
        >
          <div className="text-center lg:text-left">
            <h1
              id="campus-title"
              data-hero-line
              className="font-display text-[clamp(1.3rem,6.2vw,2.6rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-white lg:text-[clamp(2.1rem,3.6vw,3.5rem)]"
            >
              {/* always two even lines, each kept whole; the size scales
                  with the screen so both fit */}
              {twoLines(
                [campus.programme.lead, campus.programme.accent, campus.programme.tail]
                  .filter(Boolean)
                  .join(" "),
              ).map((line) => (
                <span key={line} className="block whitespace-nowrap">
                  {line}
                </span>
              ))}
            </h1>

            <p
              data-hero-line
              className="mx-auto mt-4 max-w-[36rem] text-[15px] lg:mx-0 leading-relaxed text-white/75 lg:text-[16px]"
            >
              {campus.tracks.join(" | ")}
            </p>

            {/* the home hero's two calls, exactly: Apply Now (with its
                moving border) and the frosted-glass Download Brochure, both
                leaning toward the pointer (Magnetic) */}
            <div
              data-hero-line
              className="mt-7 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center"
            >
              <Magnetic>
                <GlowButton
                  href="/apply"
                  className="[&>span:last-child]:py-[11px] max-sm:w-full max-sm:[&>span:last-child]:w-full max-sm:[&>span:last-child]:justify-center max-sm:[&>span:last-child]:py-3 max-sm:[&>span:last-child]:text-[16px]"
                >
                  Apply Now
                  <ArrowRight
                    size={16}
                    strokeWidth={2.2}
                    aria-hidden
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </GlowButton>
              </Magnetic>
              <Magnetic strength={0.25}>
                <Link
                  href="#brochure"
                  className="inline-flex items-center justify-center gap-2.5 rounded-[6px] border border-white/25 bg-white/[0.08] px-6 py-[11.5px] text-[15px] font-semibold text-white backdrop-blur-md transition-colors hover:border-white/50 hover:bg-white/[0.14] max-sm:w-full max-sm:py-[12.5px] max-sm:text-[16px]"
                >
                  <Download size={16} strokeWidth={2} aria-hidden />
                  Download Brochure
                </Link>
              </Magnetic>
            </div>

            {/* the approvals, as sot.upgrad.com lists them, as one quiet line
                under the calls */}
            <ul
              data-hero-line
              className="mt-4 flex flex-wrap justify-center gap-x-4 lg:justify-start gap-y-1.5 text-[13.5px] font-medium text-white/80"
            >
              {campus.approvals.slice(0, 2).map((a) => (
                <li key={a} className="inline-flex items-center gap-1.5">
                  <Check
                    size={14}
                    strokeWidth={2.6}
                    aria-hidden
                    className="text-accent"
                  />
                  {a}
                </li>
              ))}
            </ul>
          </div>

          {/* the university, then who builds the programme, logos running */}
          <div data-hero-line className="w-full min-w-0 lg:justify-self-end text-center lg:max-w-[520px] lg:text-right">
            <p className="text-[15px] font-medium leading-snug text-white lg:text-[17px]">
              At {campus.name}
            </p>
            <CompanyLogos
              tone="dark"
              compact
              markHeight={36}
              trackWidth="lg:w-full"
              className="mt-1 [&>p]:text-[15px] [&>p]:font-medium [&>p]:text-white [&>p]:text-center lg:[&>p]:text-right lg:[&>p]:text-[17px] [&>div]:mt-4"
            />
          </div>
        </div>
      </div>

      {/* the facts, as a strip at the hero's foot, on the page's own
          near-black, pulled up a little into the hero */}
      <div className="container-page relative z-10 mt-[calc(var(--half,52px)*-1-16px)] lg:mt-[calc(var(--half,52px)*-1-28px)]">
        <dl
          data-facts
          data-hero-late
          className="grid grid-cols-2 mx-auto max-w-[1200px] rounded-[4px] border border-white/[0.1] bg-[#0b0b0c] lg:grid-cols-4"
        >
          {campus.facts.map((f, i) => (
            <div
              key={f.label}
              className={`px-4 py-3 sm:px-6 sm:py-4 ${i % 2 === 1 ? "border-l border-white/[0.1]" : ""} ${
                i > 1 ? "max-lg:border-t max-lg:border-white/[0.1]" : ""
              } ${i === 2 ? "lg:border-l lg:border-white/[0.1]" : ""}`}
            >
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                {f.label}
              </dt>
              <dd className="mt-1">
                <span className="block font-display text-[clamp(1.05rem,1.8vw,1.5rem)] font-medium leading-tight tracking-[-0.02em] text-white">
                  {f.value}
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-body">
                  {f.note}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
