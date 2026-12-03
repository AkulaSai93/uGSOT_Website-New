"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Play, Quote } from "lucide-react";
import { SectionHeading } from "@/components/site/SectionHeading";
import { VideoPlayer, type Video } from "@/components/site/VideoPlayer";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * "1000+ Students Have Already Attempted uGNET": student videos and the
 * students' own words in one bento grid (after polariscampus.com's "Hear it
 * from the students").
 *
 * Desktop, four columns:
 *   row 1–2  big video (2×2) · red quote card over a small video · tall video
 *   row 3    quote · video · quote · quote
 * Phones and tablets two columns, as Polaris does on phones: a pair of
 * videos, then a pair of quotes, and so on; videos are 3:4 there.
 *
 * The quotes and photos are sot.upgrad.com's four students, verbatim. The
 * videos are the campus Shorts (thumbnails in public/images/journey) and
 * open in the pop-up player in their upright 9:16 frame.
 *
 * Motion (GSAP): the tiles rise in one after another as the grid scrolls in.
 */
type Student = {
  name: string;
  img: string;
  lead: string;
  tags: [string, string, string];
};

const STUDENTS: Record<string, Student> = {
  sanskriti: {
    name: "Sanskriti Singh",
    img: "Sanskriti",
    lead: "I was confused between BITS, VIT, SRM, Manipal and state exams. uGNET introduced me to a more modern, AI-focused B.Tech and gave me clarity on what to choose.",
    tags: ["Clear Direction", "AI-Focused Path", "Reduced Confusion"],
  },
  ishan: {
    name: "Ishan Kumar",
    img: "Ishan",
    lead: "I chose uGSOT for its future-ready curriculum, coding from Day 1, and its strong support for paid internships and placements with companies like Internshala and Rekrut.",
    tags: ["Strong Ecosystem", "Startup Support", "Coding from Day 1"],
  },
  mahadeb: {
    name: "Mahadeb",
    img: "Mahadeb",
    lead: "The curriculum, practical learning approach, and the chance to learn from industry-background teachers really stood out to me.",
    tags: ["Strong Curriculum Fit", "Practical Focus", "Industry-Relevant Learning"],
  },
  aditya: {
    name: "Aditya Anand",
    img: "Aditya",
    lead: "I discovered uGNET through YouTube and got interested in the curriculum and newer fields like Quantum Computing. The scholarship test and interview were smooth.",
    tags: ["Clear Curriculum", "Smooth Process", "Future-Focused Learning"],
  },
};

const short = (id: string, name: string): Video => ({
  id,
  name,
  thumb: `/images/journey/${id}.webp`,
  vertical: true,
});

const VIDEOS = {
  batch: short("LUiEPZiMc6M", "Founding Batch 2026–30 kicks off"),
  battle: short("rnMH5swIn94", "A real student coding battle"),
  orientation: short("hC4YxBgeQ0E", "Orientation day on campus"),
  firstWeek: short("heOBtPAl24w", "First week of college survival guide"),
};

/** the call to action's backdrop: red fluted glass — deep maroon at the
 *  edges brightening to a hot red in the middle, cut into vertical ribs of
 *  uneven width */
const FLUTED = [
  "repeating-linear-gradient(90deg, rgba(0,0,0,0.24) 0 10px, rgba(255,30,60,0.14) 28px 34px, rgba(0,0,0,0.18) 52px)",
  "repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 34px, rgba(255,40,70,0.16) 46px, rgba(0,0,0,0.16) 62px, rgba(0,0,0,0) 78px)",
  "repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 90px, rgba(0,0,0,0.22) 110px, rgba(255,50,80,0.14) 130px, rgba(0,0,0,0) 152px)",
  "linear-gradient(90deg, #1f0006 0%, #5c0014 16%, #b8001f 34%, #ff1f3d 50%, #b8001f 66%, #5c0014 84%, #1f0006 100%)",
].join(", ");

const TILE = "relative overflow-hidden rounded-[6px]";

/** every tile's border: the site's line colour (--line), drawn as an inset
 *  frame above the tile's photo or fill so it shows all the way round,
 *  corners included */
function TileFrame() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 rounded-[6px] shadow-[inset_0_0_0_1px_var(--line)] group-focus-visible:shadow-[inset_0_0_0_2px_var(--accent)]"
    />
  );
}

/** a video tile: the thumbnail filling it, dark at the foot, its title and a
 *  red play button there; opens the video in the pop-up player */
function VideoTile({
  v,
  label,
  className,
  big = false,
  onOpen,
}: {
  v: Video;
  label: string;
  className: string;
  big?: boolean;
  onOpen: (v: Video) => void;
}) {
  return (
    <button
      type="button"
      data-tile
      onClick={() => onOpen(v)}
      aria-label={`Play: ${v.name}`}
      className={`group ${TILE} bg-[#141416] text-left outline-none ${className}`}
    >
      <Image
        src={v.thumb}
        alt=""
        fill
        sizes={big ? "(min-width: 1024px) 640px, 100vw" : "(min-width: 1024px) 320px, 100vw"}
        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0)_40%,rgba(11,11,12,0.55)_70%,rgba(11,11,12,0.92)_100%)]"
      />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:gap-3 sm:p-4 lg:p-5">
        <span className="min-w-0">
          <span className="block text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#ff5a6e] sm:text-[11px]">
            {label}
          </span>
          <span
            className={`mt-1 block font-medium leading-[1.15] tracking-[-0.02em] text-white ${
              big ? "text-[13.5px] sm:text-[16px] lg:text-[clamp(1.25rem,2vw,1.75rem)]" : "text-[13.5px] sm:text-[16px]"
            }`}
          >
            {v.name}
          </span>
        </span>
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-[4px] bg-accent sm:size-10 text-white transition-transform duration-300 group-hover:scale-110"
        >
          <Play size={15} fill="currentColor" strokeWidth={0} className="translate-x-[1px]" />
        </span>
      </span>
      <TileFrame />
    </button>
  );
}

/** a quote tile: the student's words, then their photo, name and takeaways */
function QuoteTile({
  s,
  red = false,
  className = "",
}: {
  s: Student;
  red?: boolean;
  className?: string;
}) {
  return (
    <figure
      data-tile
      className={`${TILE} flex flex-col justify-between gap-4 p-3.5 sm:gap-5 sm:p-5 lg:p-6 ${
        red ? "bg-accent text-white" : "bg-[#141416] text-white"
      } ${className}`}
    >
      <blockquote>
        <Quote
          aria-hidden
          size={18}
          fill="currentColor"
          strokeWidth={0}
          className={red ? "text-white/70" : "text-accent"}
        />
        <p className="mt-2 text-[12.5px] leading-[1.45] sm:mt-3 sm:text-[14.5px] sm:leading-[1.5]">{s.lead}</p>
      </blockquote>
      <figcaption className="flex items-center gap-2 sm:gap-3">
        <Image
          src={`/images/students/${s.img}.png`}
          alt=""
          width={44}
          height={44}
          className="size-8 shrink-0 rounded-[4px] object-cover sm:size-11"
        />
        <span className="min-w-0">
          <span className="block text-[12.5px] font-semibold leading-tight sm:text-[14.5px]">{s.name}</span>
          <span
            className={`hidden truncate text-[12.5px] sm:block ${red ? "text-white/80" : "text-white/55"}`}
          >
            {s.tags.join(" · ")}
          </span>
        </span>
      </figcaption>
      <TileFrame />
    </figure>
  );
}

export function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState<Video | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-tile]", {
          y: 40,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-bento]", start: "top 85%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="testimonials"
      className="overflow-x-clip bg-canvas py-8 lg:py-16"
    >
      <div className="container-page">
        <SectionHeading
          title="1000+ Students Have Already Attempted"
          accent="uGNET"
          intro={
            // one line from sm up: widened past the intro's cap, evenly, so it stays centred
            <span className="sm:-mx-12 sm:block sm:whitespace-nowrap">
              From confusion to clarity, here&rsquo;s how uGNET enabled career
              decisions for some of them
            </span>
          }
        />

        <div
          data-bento
          className="mt-10 grid grid-cols-2 gap-2.5 sm:gap-3 lg:mt-14 lg:grid-cols-4 lg:grid-rows-[repeat(3,minmax(250px,auto))] lg:gap-4"
        >
          {/* rows 1–2 */}
          <VideoTile
            v={VIDEOS.batch}
            label="On campus"
            big
            onOpen={setPlaying}
            className="order-1 aspect-[3/4] lg:order-none lg:col-span-2 lg:row-span-2 lg:aspect-auto"
          />
          <QuoteTile s={STUDENTS.sanskriti} red className="order-3 lg:order-none lg:col-start-3 lg:row-start-1" />
          <VideoTile
            v={VIDEOS.battle}
            label="Building"
            onOpen={setPlaying}
            className="order-5 aspect-[3/4] lg:order-none lg:col-start-3 lg:row-start-2 lg:aspect-auto"
          />
          <VideoTile
            v={VIDEOS.orientation}
            label="Orientation"
            onOpen={setPlaying}
            className="order-2 aspect-[3/4] lg:order-none lg:col-start-4 lg:row-span-2 lg:row-start-1 lg:aspect-auto"
          />

          {/* row 3 */}
          <QuoteTile s={STUDENTS.ishan} className="order-4 lg:order-none" />
          <VideoTile
            v={VIDEOS.firstWeek}
            label="First year"
            onOpen={setPlaying}
            className="order-6 aspect-[3/4] lg:order-none lg:aspect-auto"
          />
          <QuoteTile s={STUDENTS.mahadeb} className="order-7 lg:order-none" />
          <QuoteTile s={STUDENTS.aditya} className="order-8 lg:order-none" />
        </div>
      </div>

      {playing && (
        <VideoPlayer video={playing} onClose={() => setPlaying(null)} />
      )}
    </section>
  );
}

/**
 * The call to action after the testimonials: a full-width band of red fluted
 * glass, as newtonschool.co closes its page: the line on the left, a white
 * Apply Now (with the hero CTA's sweeping glow) on the right; stacked on
 * phones. A light passes across the band now and then.
 */
export function GetStarted() {
  return (
    <section id="get-started" className="bg-canvas py-8 lg:py-16">
      <div
        className="relative overflow-hidden py-12 lg:py-14"
        style={{ background: FLUTED }}
      >
        <span
          aria-hidden
          className="light-pass pointer-events-none absolute inset-y-0 left-0 w-[16%] bg-[linear-gradient(90deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.22)_50%,rgba(255,255,255,0)_100%)]"
        />
        <div className="container-page relative flex flex-col items-center gap-7 text-center md:flex-row md:items-center md:justify-between md:text-left">
          <div className="max-w-[560px]">
            <h3 className="font-display text-[clamp(1.375rem,2.2vw,1.875rem)] font-medium leading-[1.2] tracking-[-0.02em] text-white">
              Get started on your journey towards your dream tech career
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-white/80">
              Appear for uGNET scholarship test, interview, and admission in one
              streamlined flow.
            </p>
          </div>
          <Link
            href="/apply"
            className="group/cta relative inline-flex shrink-0 overflow-hidden rounded-[6px] p-[1.5px]"
          >
            <span
              aria-hidden
              style={{
                backgroundImage: "conic-gradient(transparent 200deg, #0b0d12)",
              }}
              className="cta-glow absolute left-1/2 top-1/2 aspect-square w-[160%]"
            />
            <span className="relative z-[2] inline-flex items-center gap-2 whitespace-nowrap rounded-[5px] bg-white px-6 py-3.5 text-[15px] font-semibold text-[#0b0d12] transition-colors group-hover/cta:bg-white/90">
              Apply Now
              <ArrowRight
                size={16}
                strokeWidth={2.2}
                aria-hidden
                className="transition-transform duration-300 group-hover/cta:translate-x-1"
              />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
