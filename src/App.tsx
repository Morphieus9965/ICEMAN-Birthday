import { useEffect, useMemo, useRef, useState } from "react";

/* ============================================================
   ICEMAN // BIRTHDAY — Tunji · August 13, 2026
   Premium frost-luxury single-page experience
   ============================================================ */

const TARGET = useMemo(() => new Date("2026-08-13T00:00:00"), []);

const PRELOADED_WISHES: Array<{ text: string; ts: number }> = [
  {
    text: "To the calmest mind I know — may this year bring you the stillness, the wins, and the warmth you deserve. Happy birthday, Tunji. 🧊",
    ts: Date.now() - 1000 * 60 * 60 * 26,
  },
  {
    text: "Another trip around the sun with the Iceman himself. Proud of you, bro. Let's make this one legendary.",
    ts: Date.now() - 1000 * 60 * 60 * 9,
  },
  {
    text: "Wishing you a year of clear skies, sharp focus, and the kind of joy that doesn't need an announcement. ✨",
    ts: Date.now() - 1000 * 60 * 33,
  },
];

const STORAGE_KEY = "iceman.wishes.v1";

interface Wish { text: string; ts: number; }

function pad(n: number) { return n.toString().padStart(2, "0"); }

function loadWishes(): Wish[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...PRELOADED_WISHES].sort((a, b) => b.ts - a.ts);
    const parsed: Wish[] = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [...PRELOADED_WISHES].sort((a, b) => b.ts - a.ts);
    }
    return parsed.sort((a, b) => b.ts - a.ts);
  } catch {
    return [...PRELOADED_WISHES].sort((a, b) => b.ts - a.ts);
  }
}

function saveWishes(w: Wish[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(w)); } catch { /* ignore */ }
}

function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const diff = Math.max(0, target.getTime() - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  const totalForYear = 1000 * 60 * 60 * 24 * 365;
  const elapsed = Math.max(0, totalForYear - diff);
  const progress = Math.min(1, Math.max(0, elapsed / totalForYear));
  return { days, hours, minutes, seconds, progress, done: diff === 0 };
}

function formatTimeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function App() {
  /* ---------- Countdown ---------- */
  const { days, hours, minutes, seconds, progress, done } = useCountdown(TARGET);

  /* ---------- Music ---------- */
  const [musicOn, setMusicOn] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [volume, setVolume] = useState(0.55);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  /* ---------- Guestbook ---------- */
  const [wishes, setWishes] = useState<Wish[]>(() => loadWishes());
  const [draft, setDraft] = useState("");
  const wishListRef = useRef<HTMLDivElement | null>(null);

  /* ---------- Finale ---------- */
  const [finale, setFinale] = useState(false);
  const finaleFiredRef = useRef(false);

  /* ---------- Easter eggs ---------- */
  const [snowActive, setSnowActive] = useState(false);

  /* Trigger finale when countdown hits 0 */
  useEffect(() => {
    if (done && !finaleFiredRef.current) {
      finaleFiredRef.current = true;
      triggerFinale();
    }
  }, [done]);

  /* ---------- Audio ---------- */
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = muted ? 0 : volume;
  }, [volume, muted]);

  const startMusic = () => {
    if (!audioRef.current) return;
    audioRef.current.play().then(() => {
      setMusicOn(true);
    }).catch(() => {
      /* Autoplay blocked — user gesture should always allow this since it's a click. */
    });
    setOverlayVisible(false);
  };

  /* ---------- Wish submit ---------- */
  const submitWish = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const next: Wish = { text, ts: Date.now() };
    const updated = [next, ...wishes];
    setWishes(updated);
    saveWishes(updated);
    setDraft("");
    /* auto-scroll to newest after a tick */
    setTimeout(() => {
      wishListRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }, 60);
  };

  /* ---------- Finale ---------- */
  const triggerFinale = () => {
    if (finale) return;
    setFinale(true);
    /* flash */
    const flash = document.createElement("div");
    flash.className = "flash";
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 1000);
    /* confetti */
    launchConfetti();
    /* intensify aurora */
    document.querySelector(".aurora")?.classList.add("intense");
    /* hide finale after 7s */
    setTimeout(() => {
      setFinale(false);
      document.querySelector(".aurora")?.classList.remove("intense");
    }, 7000);
  };

  /* ---------- Easter egg: ICEMAN keyboard ---------- */
  useEffect(() => {
    let buf = "";
    const target = "ICEMAN";
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.length !== 1) return;
      buf = (buf + e.key.toUpperCase()).slice(-target.length);
      if (buf === target) {
        triggerSnow();
        buf = "";
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const triggerSnow = () => {
    if (snowActive) return;
    setSnowActive(true);
    setTimeout(() => setSnowActive(false), 3100);
  };

  /* ---------- Progress ring geometry ---------- */
  const ringRadius = 132;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progress);

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden">
      {/* Background layers */}
      <div className="aurora" />
      <div className="grain" />
      <div className="snowflake-stage" aria-hidden="true">
        <img src="/snowflake.svg" alt="" className="snowflake" />
      </div>

      {/* Compass easter egg */}
      <div className="compass" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <polygon points="16,8 13,12 12,13 11,12 8,16 12,13 13,12 16,8" fill="currentColor" stroke="none" />
        </svg>
        <span className="compass-tooltip">NIGHT OPS</span>
      </div>

      {/* Volume control */}
      <div
        className="fixed z-40"
        style={{ right: 18, bottom: 18 }}
        aria-label="Music volume"
      >
        <div className="vol-wrap">
          <button
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute" : "Mute"}
            style={{
              background: "transparent",
              border: "none",
              color: muted ? "#6B7FA3" : "#00E5FF",
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
            }}
          >
            {muted ? <SpeakerMutedIcon /> : <SpeakerIcon />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => { setMuted(false); setVolume(parseFloat(e.target.value)); }}
            className="vol-slider"
            style={{ ["--vol" as string]: `${(muted ? 0 : volume) * 100}%` }}
            aria-label="Volume"
          />
        </div>
      </div>

      {/* Music entry overlay */}
      {overlayVisible && (
        <div className={`music-overlay ${finale ? "hidden" : ""}`}>
          <div
            className="music-card"
            onClick={startMusic}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") startMusic(); }}
          >
            <div style={{ fontSize: 38, marginBottom: 14 }}>🎵</div>
            <div className="name2">TAP TO START</div>
            <div className="artist" style={{ marginTop: 18 }}>DRAKE — FIREWORKS</div>
            <div className="tap" style={{ marginTop: 22, fontSize: ".65rem", letterSpacing: ".4em" }}>
              enter the night
            </div>
          </div>
        </div>
      )}

      {/* Main scene */}
      <main className="scene relative z-10 flex flex-col items-center px-5 pt-14 pb-28"
        style={{ opacity: overlayVisible ? 0 : 1, transition: "opacity .9s ease" }}
      >
        {/* Owl symbol */}
        <div className="mb-8" aria-hidden="true">
          <img src="/owl.svg" alt="" className="owl" />
        </div>

        {/* Name */}
        <h1 className="name text-center">TUNJI</h1>
        <div className="subtitle mt-5 text-center">The Iceman // Saber</div>

        {/* Visualizer bars */}
        <div className="mt-10 flex items-end justify-center h-10" aria-hidden="true">
          <span className="bar" />
          <span className="bar" />
          <span className="bar" />
        </div>

        {/* Birthday message */}
        <div className="bday-msg mt-8 text-center">
          Celebrating another trip around the sun
        </div>
        <div className="divider mt-8" />

        {/* Countdown with progress ring */}
        <section className="mt-12 relative flex items-center justify-center" aria-label="Countdown">
          <svg
            width="300"
            height="300"
            viewBox="0 0 300 300"
            className="absolute"
            style={{ transform: "rotate(-90deg)" }}
          >
            <defs>
              <linearGradient id="icemanRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00E5FF" />
                <stop offset="100%" stopColor="#FFD700" />
              </linearGradient>
            </defs>
            <circle
              cx="150" cy="150" r={ringRadius}
              fill="none"
              className="ring-bg"
              strokeWidth="1.5"
            />
            <circle
              cx="150" cy="150" r={ringRadius}
              fill="none"
              className="ring-fg"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
          </svg>

          <div className="relative flex items-start justify-center gap-3 px-6 py-8">
            <TimeBlock value={pad(days)} label="Days" />
            <Sep />
            <TimeBlock value={pad(hours)} label="Hours" />
            <Sep />
            <TimeBlock value={pad(minutes)} label="Minutes" />
            <Sep />
            <TimeBlock value={pad(seconds)} label="Seconds" />
          </div>
        </section>

        <div className="divider mt-12" />

        {/* The single photo */}
        <section className="mt-14 flex flex-col items-center">
          <div className="photo-frame">
            <img src="/photo.jpg" alt="Tunji" className="photo-img" />
            <div className="photo-vignette" />
          </div>
          <div className="bday-msg mt-8 text-center" style={{ fontSize: ".7rem" }}>
            Tunji · est. the year of focus
          </div>
        </section>

        {/* Guestbook */}
        <section className="mt-20 w-full max-w-xl">
          <div className="frost p-7 sm:p-9">
            <div className="subtitle text-center" style={{ textIndent: 0, letterSpacing: ".4em" }}>
              Leave a Wish
            </div>
            <p
              className="text-center mt-3 mb-7"
              style={{ color: "#8B9DC3", fontSize: ".75rem", letterSpacing: ".18em", textTransform: "uppercase" }}
            >
              Wishes from the nest
            </p>

            <form onSubmit={submitWish} className="flex flex-col sm:flex-row gap-3">
              <input
                className="input flex-1"
                placeholder="Write your birthday wish for Tunji..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={280}
                aria-label="Birthday wish"
              />
              <button type="submit" className="btn-pill" disabled={!draft.trim()}>
                Send
              </button>
            </form>

            <div
              ref={wishListRef}
              className="mt-7 flex flex-col gap-3 max-h-96 overflow-y-auto pr-1"
              style={{ scrollbarWidth: "thin" }}
            >
              {wishes.map((w, i) => (
                <div key={`${w.ts}-${i}`} className="wish">
                  {w.text}
                  <span className="ts">{formatTimeAgo(w.ts)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Celebrate button */}
        <section className="mt-16 flex flex-col items-center">
          <button className="btn-celebrate" onClick={triggerFinale}>
            🎆 Celebrate
          </button>
          <p
            className="mt-4 text-center"
            style={{ color: "#6B7FA3", fontSize: ".7rem", letterSpacing: ".3em", textTransform: "uppercase" }}
          >
            Press when the moment feels right
          </p>
        </section>

        <footer
          className="mt-24 text-center"
          style={{ color: "#4d5a7a", fontSize: ".65rem", letterSpacing: ".4em", textTransform: "uppercase" }}
        >
          Crafted with cold precision · 08.13.2026
        </footer>
      </main>

      {/* Snow overlay */}
      {snowActive && <SnowOverlay />}

      {/* Finale */}
      {finale && <FinaleOverlay onClose={() => setFinale(false)} />}

      {/* Audio element */}
      <audio
        ref={audioRef}
        src="https://cdn.pixabay.com/audio/2022/01/18/audio_d0c6ff1b7c.mp3"
        loop
        preload="auto"
      />
    </div>
  );
}

/* ---------- Sub-components ---------- */

function TimeBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center min-w-[58px]">
      <span className="countdown-num">{value}</span>
      <span className="countdown-label mt-2">{label}</span>
    </div>
  );
}

function Sep() {
  return <span className="countdown-sep">:</span>;
}

function SpeakerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" />
      <path d="M15.5 8.5 a4 4 0 0 1 0 7" />
      <path d="M18.5 5.5 a8 8 0 0 1 0 13" />
    </svg>
  );
}

function SpeakerMutedIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  );
}

function SnowOverlay() {
  const flakes = Array.from({ length: 36 }, (_, i) => i);
  return (
    <div className="snow-overlay" aria-hidden="true">
      {flakes.map((i) => {
        const left = Math.random() * 100;
        const size = 8 + Math.random() * 18;
        const dur = 2 + Math.random() * 2.5;
        const delay = Math.random() * 1.2;
        const dx = (Math.random() - 0.5) * 80;
        return (
          <svg
            key={i}
            className="snow-flake"
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              animationDuration: `${dur}s`,
              animationDelay: `${delay}s`,
              ["--dx" as string]: `${dx}px`,
            }}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="2" x2="12" y2="22" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <line x1="4.5" y1="4.5" x2="19.5" y2="19.5" />
            <line x1="4.5" y1="19.5" x2="19.5" y2="4.5" />
          </svg>
        );
      })}
    </div>
  );
}

function FinaleOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="finale" onClick={onClose}>
      <div>
        <div className="finale-text">HAPPY BIRTHDAY, TUNJI</div>
        <div className="finale-sub">The Iceman turns another year colder · wiser · brighter</div>
      </div>
    </div>
  );
}

function launchConfetti() {
  const colors = ["#FFD700", "#00E5FF", "#FFE680", "#8B9DC3", "#fff"];
  const count = 90;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "confetti";
    const left = Math.random() * 100;
    const dx = (Math.random() - 0.5) * 200;
    const rot = 360 + Math.random() * 1080;
    const dur = 3 + Math.random() * 2.5;
    const delay = Math.random() * 0.6;
    const size = 6 + Math.random() * 6;
    const color = colors[i % colors.length];
    el.style.left = `${left}vw`;
    el.style.width = `${size}px`;
    el.style.height = `${size * 1.6}px`;
    el.style.background = color;
    el.style.animationDuration = `${dur}s`;
    el.style.animationDelay = `${delay}s`;
    el.style.setProperty("--dx", `${dx}px`);
    el.style.setProperty("--rot", `${rot}deg`);
    el.style.boxShadow = `0 0 8px ${color}`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), (dur + delay) * 1000 + 200);
  }
}
