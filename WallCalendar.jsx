import { useState, useEffect } from "react";

// ── helpers ──────────────────────────────────────────────────────────────────
const MONTHS = ["January","February","March","April","May","June",
                "July","August","September","October","November","December"];
const DAYS   = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

const today  = new Date();

function daysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
function firstWeekday(y, m) {
  let d = new Date(y, m, 1).getDay(); // 0=Sun
  return d === 0 ? 6 : d - 1;        // convert to Mon-based
}
function toKey(y, m, d) { return `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`; }
function parseKey(k) { const [y,m,d] = k.split("-").map(Number); return new Date(y, m-1, d); }

// unsplash nature photos per month (free, no-auth)
const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1551582045-6ec9c11d8697?w=900&q=80", // Jan – snowy mountain
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900&q=80", // Feb – starry snow
  "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=900&q=80", // Mar – spring bloom
  "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=900&q=80", // Apr – pink flowers
  "https://images.unsplash.com/photo-1490682143684-14369e18dce8?w=900&q=80", // May – green hills
  "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=900&q=80", // Jun – ocean
  "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=900&q=80", // Jul – canyon
  "https://images.unsplash.com/photo-1504198070170-4ca53bb1c1fa?w=900&q=80", // Aug – sunflower
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80", // Sep – forest
  "https://images.unsplash.com/photo-1508739826987-b79cd8b7da12?w=900&q=80", // Oct – autumn
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900&q=80", // Nov – foggy lake
  "https://images.unsplash.com/photo-1418985991508-e47386d96a71?w=900&q=80", // Dec – snowy pine
];

// simple holiday markers (month-1 indexed → day set)
const HOLIDAYS = {
  0:  new Set([1, 26]),
  1:  new Set([14]),
  2:  new Set([8]),
  3:  new Set([14]),
  4:  new Set([1]),
  5:  new Set([21]),
  6:  new Set([4]),
  8:  new Set([5]),
  9:  new Set([31]),
  10: new Set([11]),
  11: new Set([25, 31]),
};

// ── styles (CSS-in-JS object map) ──────────────────────────────────────────
const css = {
  root: {
    fontFamily: "'Nunito', 'Segoe UI', sans-serif",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #e8f0fe 0%, #f4f7ff 60%, #dbeafe 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px 16px",
    boxSizing: "border-box",
  },
  card: {
    background: "#ffffff",
    borderRadius: "20px",
    boxShadow: "0 20px 60px rgba(0,80,200,0.13), 0 4px 16px rgba(0,0,0,0.07)",
    overflow: "hidden",
    width: "100%",
    maxWidth: "860px",
    display: "flex",
    flexDirection: "column",
  },
  // spiral bar
  spiral: {
    height: "28px",
    background: "#d1d5db",
    borderRadius: "20px 20px 0 0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "20px",
    position: "relative",
  },
  spiralDot: {
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    background: "#9ca3af",
    border: "2px solid #6b7280",
  },
  // hero image
  heroWrap: {
    position: "relative",
    width: "100%",
    height: "230px",
    overflow: "hidden",
  },
  heroImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transition: "opacity 0.5s ease",
  },
  heroOverlay: {
    position: "absolute",
    bottom: 0,
    right: 0,
    background: "linear-gradient(135deg, #2563eb 60%, #1d4ed8 100%)",
    clipPath: "polygon(30% 0%, 100% 0%, 100% 100%, 0% 100%)",
    padding: "14px 24px 14px 48px",
    textAlign: "right",
  },
  heroYear: { color: "#bfdbfe", fontSize: "13px", fontWeight: 600, letterSpacing: "2px" },
  heroMonth: { color: "#ffffff", fontSize: "28px", fontWeight: 800, lineHeight: 1 },
  // main body
  body: {
    display: "flex",
    flexWrap: "wrap",
    padding: "20px",
    gap: "20px",
  },
  // notes
  notesCol: {
    flex: "0 0 160px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  notesLabel: {
    fontSize: "11px",
    fontWeight: 700,
    color: "#6b7280",
    letterSpacing: "1px",
    textTransform: "uppercase",
  },
  notesArea: {
    flex: 1,
    resize: "none",
    border: "none",
    outline: "none",
    fontSize: "13px",
    color: "#374151",
    lineHeight: "28px",
    background: "repeating-linear-gradient(transparent, transparent 27px, #e5e7eb 27px, #e5e7eb 28px)",
    fontFamily: "inherit",
    minHeight: "160px",
    padding: "4px 0",
  },
  notesSaved: {
    fontSize: "11px",
    color: "#2563eb",
    height: "14px",
    textAlign: "right",
  },
  // calendar
  calCol: { flex: 1, minWidth: "260px" },
  navRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "12px",
  },
  navBtn: {
    background: "#eff6ff",
    border: "none",
    borderRadius: "8px",
    width: "32px",
    height: "32px",
    cursor: "pointer",
    fontSize: "16px",
    color: "#2563eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.15s",
  },
  navTitle: { fontWeight: 700, fontSize: "15px", color: "#1e40af" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gap: "3px",
  },
  dayHeader: {
    textAlign: "center",
    fontSize: "11px",
    fontWeight: 700,
    color: "#6b7280",
    paddingBottom: "6px",
    letterSpacing: "0.5px",
  },
  dayHeaderSat: { color: "#2563eb" },
  dayHeaderSun: { color: "#dc2626" },
  cell: (state, isSat, isSun, isHoliday) => ({
    textAlign: "center",
    padding: "5px 2px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: state === "today" ? 800 : 500,
    cursor: state === "empty" ? "default" : "pointer",
    userSelect: "none",
    position: "relative",
    transition: "background 0.12s, color 0.12s",
    color:
      state === "start" || state === "end"
        ? "#fff"
        : state === "range"
        ? "#1d4ed8"
        : state === "today"
        ? "#2563eb"
        : state === "empty"
        ? "#e5e7eb"
        : isHoliday
        ? "#dc2626"
        : isSat
        ? "#2563eb"
        : isSun
        ? "#dc2626"
        : "#374151",
    background:
      state === "start" || state === "end"
        ? "#2563eb"
        : state === "range"
        ? "#dbeafe"
        : state === "today"
        ? "#eff6ff"
        : "transparent",
    border:
      state === "today" && state !== "start" && state !== "end"
        ? "2px solid #2563eb"
        : "2px solid transparent",
    boxShadow: state === "start" || state === "end" ? "0 2px 8px rgba(37,99,235,0.3)" : "none",
  }),
  holidayDot: {
    position: "absolute",
    bottom: "2px",
    left: "50%",
    transform: "translateX(-50%)",
    width: "4px",
    height: "4px",
    borderRadius: "50%",
    background: "#ef4444",
  },
  // range info
  rangeInfo: {
    marginTop: "12px",
    padding: "10px 14px",
    background: "#eff6ff",
    borderRadius: "10px",
    fontSize: "12px",
    color: "#1d4ed8",
    lineHeight: "1.6",
  },
  clearBtn: {
    marginTop: "6px",
    background: "none",
    border: "1px solid #93c5fd",
    borderRadius: "6px",
    color: "#2563eb",
    fontSize: "11px",
    padding: "3px 10px",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  // theme switcher
  themePills: {
    display: "flex",
    gap: "6px",
    padding: "0 20px 14px",
    flexWrap: "wrap",
  },
  pill: (active) => ({
    fontSize: "11px",
    padding: "4px 12px",
    borderRadius: "20px",
    border: "none",
    cursor: "pointer",
    fontFamily: "inherit",
    fontWeight: 600,
    background: active ? "#2563eb" : "#e5e7eb",
    color: active ? "#fff" : "#6b7280",
    transition: "background 0.15s, color 0.15s",
  }),
};

// ── Component ─────────────────────────────────────────────────────────────
const THEMES = {
  Sky:    { accent: "#2563eb", light: "#eff6ff", mid: "#dbeafe", clip: "#1d4ed8" },
  Rose:   { accent: "#e11d48", light: "#fff1f2", mid: "#ffe4e6", clip: "#be123c" },
  Emerald:{ accent: "#059669", light: "#ecfdf5", mid: "#d1fae5", clip: "#047857" },
  Amber:  { accent: "#d97706", light: "#fffbeb", mid: "#fef3c7", clip: "#b45309" },
  Violet: { accent: "#7c3aed", light: "#f5f3ff", mid: "#ede9fe", clip: "#6d28d9" },
};

export default function WallCalendar() {
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [start, setStart] = useState(null);  // key string
  const [end,   setEnd]   = useState(null);
  const [hover, setHover] = useState(null);
  const [notes, setNotes] = useState({});    // { "YYYY-MM": text }
  const [saved,  setSaved]  = useState(false);
  const [theme,  setTheme]  = useState("Sky");
  const t = THEMES[theme];

  // load notes from sessionStorage
  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem("cal_notes") || "{}");
      setNotes(stored);
    } catch {}
  }, []);

  const noteKey = `${year}-${String(month+1).padStart(2,"0")}`;
  const noteText = notes[noteKey] || "";

  function saveNote(val) {
    const updated = { ...notes, [noteKey]: val };
    setNotes(updated);
    sessionStorage.setItem("cal_notes", JSON.stringify(updated));
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    setStart(null); setEnd(null);
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setStart(null); setEnd(null);
  }

  function handleDayClick(key) {
    if (!start || (start && end)) {
      setStart(key); setEnd(null);
    } else {
      if (parseKey(key) < parseKey(start)) { setEnd(start); setStart(key); }
      else setEnd(key);
    }
  }

  function getDayState(key, dayNum) {
    const todayKey = toKey(today.getFullYear(), today.getMonth(), today.getDate());
    const effectiveEnd = end || hover;
    const lo = start && effectiveEnd && parseKey(start) <= parseKey(effectiveEnd) ? start : effectiveEnd;
    const hi = start && effectiveEnd && parseKey(start) <= parseKey(effectiveEnd) ? effectiveEnd : start;

    if (key === start && (!end && !hover)) return "start";
    if (key === start || (lo && hi && key === lo)) return "start";
    if (key === end   || (lo && hi && key === hi)) return "end";
    if (lo && hi && parseKey(key) > parseKey(lo) && parseKey(key) < parseKey(hi)) return "range";
    if (key === todayKey) return "today";
    return "normal";
  }

  const totalDays  = daysInMonth(year, month);
  const firstWd    = firstWeekday(year, month);
  const cells      = [];
  for (let i = 0; i < firstWd; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  const rangeText = () => {
    if (!start) return null;
    if (!end) return `Start: ${start}`;
    const diff = Math.round((parseKey(end) - parseKey(start)) / 86400000);
    return `${start} → ${end}  (${diff + 1} day${diff ? "s" : ""})`;
  };

  return (
    <div style={css.root}>
      {/* Google Font */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap');
        button:hover { filter: brightness(0.93); }
      `}</style>

      <div style={css.card}>
        {/* spiral */}
        <div style={{ ...css.spiral, background: "#d1d5db" }}>
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} style={css.spiralDot} />
          ))}
        </div>

        {/* hero image */}
        <div style={css.heroWrap}>
          <img
            src={HERO_IMAGES[month]}
            alt={MONTHS[month]}
            style={css.heroImg}
          />
          <div style={{ ...css.heroOverlay, background: `linear-gradient(135deg, ${t.accent} 60%, ${t.clip} 100%)` }}>
            <div style={css.heroYear}>{year}</div>
            <div style={css.heroMonth}>{MONTHS[month].toUpperCase()}</div>
          </div>
        </div>

        {/* theme switcher */}
        <div style={css.themePills}>
          {Object.keys(THEMES).map(name => (
            <button key={name} style={css.pill(theme === name)} onClick={() => setTheme(name)}>
              {name}
            </button>
          ))}
        </div>

        {/* body */}
        <div style={css.body}>
          {/* notes */}
          <div style={css.notesCol}>
            <span style={css.notesLabel}>Notes</span>
            <textarea
              style={css.notesArea}
              value={noteText}
              placeholder="Add a note…"
              onChange={e => saveNote(e.target.value)}
              rows={8}
            />
            <div style={css.notesSaved}>{saved ? "✓ Saved" : " "}</div>
          </div>

          {/* calendar */}
          <div style={css.calCol}>
            <div style={css.navRow}>
              <button style={{ ...css.navBtn, color: t.accent, background: t.light }} onClick={prevMonth}>‹</button>
              <span style={{ ...css.navTitle, color: t.accent }}>{MONTHS[month]} {year}</span>
              <button style={{ ...css.navBtn, color: t.accent, background: t.light }} onClick={nextMonth}>›</button>
            </div>

            <div style={css.grid}>
              {DAYS.map((d, i) => (
                <div
                  key={d}
                  style={{
                    ...css.dayHeader,
                    ...(i === 5 ? { color: t.accent } : {}),
                    ...(i === 6 ? { color: "#dc2626" } : {}),
                  }}
                >
                  {d}
                </div>
              ))}

              {cells.map((day, i) => {
                if (!day) return <div key={`e${i}`} />;
                const key  = toKey(year, month, day);
                const isSat = (firstWd + day - 1) % 7 === 5;
                const isSun = (firstWd + day - 1) % 7 === 6;
                const isHol = HOLIDAYS[month]?.has(day);
                const state = getDayState(key, day);

                return (
                  <div
                    key={key}
                    style={{
                      ...css.cell(state, isSat, isSun, isHol),
                      ...(state === "start" || state === "end"
                        ? { background: t.accent }
                        : state === "range"
                        ? { background: t.mid, color: t.clip }
                        : state === "today"
                        ? { border: `2px solid ${t.accent}`, color: t.accent }
                        : {}),
                    }}
                    onClick={() => handleDayClick(key)}
                    onMouseEnter={() => start && !end && setHover(key)}
                    onMouseLeave={() => setHover(null)}
                  >
                    {day}
                    {isHol && state !== "start" && state !== "end" && (
                      <div style={{ ...css.holidayDot, background: t.accent }} />
                    )}
                  </div>
                );
              })}
            </div>

            {/* range info */}
            {start && (
              <div style={{ ...css.rangeInfo, background: t.light, color: t.clip }}>
                📅 {rangeText()}
                <br />
                <button
                  style={{ ...css.clearBtn, borderColor: t.accent, color: t.accent }}
                  onClick={() => { setStart(null); setEnd(null); }}
                >
                  Clear selection
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* responsive tweaks */}
      <style>{`
        @media (max-width: 520px) {
          .cal-body { flex-direction: column !important; }
          .notes-col { flex: none !important; width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
