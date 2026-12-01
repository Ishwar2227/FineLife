const STORAGE_KEY = "finelife_state_v1";
const MAX_LEVEL = 22;

/**
 * 22-Level December Progression Curve:
 * Level 1 starts at 0 XP.
 * XP required to advance from level L to L+1: 40 + (L - 1) * 12
 *   Lv 1 -> 2: 40 XP  (Total: 40)
 *   Lv 5: 256 XP
 *   Lv 10: 792 XP
 *   Lv 15: 1,708 XP
 *   Lv 22: 3,360 XP
 */
function xpRequiredForLevel(level) {
  if (level <= 1) return 0;
  const steps = level - 1;
  return steps * 40 + 12 * ((steps * (steps - 1)) / 2);
}

function calculateLevelInfo(totalPoints) {
  let level = 1;
  while (level < MAX_LEVEL && totalPoints >= xpRequiredForLevel(level + 1)) {
    level += 1;
  }

  const isMaxLevel = level >= MAX_LEVEL;
  const currentLevelFloor = xpRequiredForLevel(level);
  const nextLevelCeiling = isMaxLevel
    ? currentLevelFloor
    : xpRequiredForLevel(level + 1);
  const span = nextLevelCeiling - currentLevelFloor;
  const gainedInLevel = Math.max(0, totalPoints - currentLevelFloor);
  const percent = isMaxLevel
    ? 100
    : span > 0
    ? Math.min(100, Math.round((gainedInLevel / span) * 100))
    : 0;

  return {
    level,
    maxLevel: MAX_LEVEL,
    isMaxLevel,
    currentLevelFloor,
    nextLevelCeiling,
    gainedInLevel,
    neededForNext: span,
    percent,
  };
}

const LEVEL_DEFINITIONS = [
  { rank: "Novice", form: "Ordinary build, plain tunic, zero special abilities yet.", ability: null },
  { rank: "Initiate", form: "Focused posture with a starter headband.", ability: "Discipline Spark — Daily commitment initialized" },
  { rank: "Apprentice", form: "Sash belt equipped; early conditioning shows.", ability: null },
  { rank: "Trainee", form: "Sharper stance and reinforced tunic trim.", ability: "Habit Momentum — Steadily stacking daily reps" },
  { rank: "Strider", form: "Broadening shoulders and athletic leg wraps.", ability: null },
  { rank: "Iron Striker", form: "Visibly toned arms with forged wrist bracers.", ability: "Iron Will — Muscular warrior foundation unlocked" },
  { rank: "Brawler", form: "Muscular chest definition and combat sash.", ability: null },
  { rank: "Scout Captain", form: "Heavy trail boots and subtle focus aura.", ability: "Unbroken Focus — Distraction resistance" },
  { rank: "Bladesman", form: "Steel side-blade forged and strapped at the hip.", ability: null },
  { rank: "Vanguard", form: "Broad warrior torso with chest harness.", ability: "Vanguard Stance — Mid-December power milestone" },
  { rank: "Guardian", form: "Armored shoulder pauldrons equipped.", ability: null },
  { rank: "Swordbearer", form: "Full forged broadsword wielded in hand.", ability: "Forged Edge — Precision execution" },
  { rank: "Sentinel", form: "Flowing battle cloak and hardened frame.", ability: null },
  { rank: "Paladin", form: "Armored breastplate with radiant emblem.", ability: "Aegis Plate — Unshakeable consistency" },
  { rank: "Berserker", form: "Heavy gauntlets and surging energy ring.", ability: null },
  { rank: "Warlord", form: "Winged war helm and commanding presence.", ability: "Warlord's Aura — High-intensity discipline" },
  { rank: "Tempest", form: "Dual aura rings and glowing warrior eyes.", ability: null },
  { rank: "Runemaster", form: "Off-hand arcane shield orb summoned.", ability: "Runic Ward — Energy mastery" },
  { rank: "Champion", form: "Gilded armor trim and crimson champion cloak.", ability: null },
  { rank: "Titan", form: "Peak muscular titan frame with floating sigils.", ability: "Titan Physique — Elite 20+ tier unlocked" },
  { rank: "Archon", form: "Sovereign crown forged atop mythic armor.", ability: null },
  { rank: "December Sovereign", form: "Apex Level 22 warrior: mythic gold-aqua armor, crown, shield, broadsword & radiant wings.", ability: "Sovereign Ascendancy — December Mastery Complete!" },
];

function getCharacterTierMetadata(level) {
  const clamped = Math.min(MAX_LEVEL, Math.max(1, level));
  const def = LEVEL_DEFINITIONS[clamped - 1];
  const unlockedAbilities = LEVEL_DEFINITIONS.slice(0, clamped)
    .map((d, idx) => (d.ability ? `Lv ${idx + 1}: ${d.ability}` : null))
    .filter(Boolean);

  const auraColors = [
    "rgba(182, 216, 216, 0.25)",
    "rgba(168, 223, 181, 0.48)",
    "rgba(182, 216, 216, 0.65)",
    "rgba(229, 160, 125, 0.65)",
    "rgba(11, 125, 177, 0.55)",
  ];
  const auraIndex = clamped === 1 ? 0 : Math.min(4, Math.ceil((clamped - 1) / 5));

  return {
    rank: def.rank,
    formDesc: def.form,
    auraColor: auraColors[auraIndex],
    abilities: unlockedAbilities,
  };
}

/**
 * Renders a 22-stage progressive retro-ink warrior SVG.
 * Every level from 1 to 22 visibly adds physique mass, gear, armor, weapons, and aura.
 */
function renderCharacterSvg(level) {
  const lv = Math.min(MAX_LEVEL, Math.max(1, level));
  const ink = "#1F2020";

  const tunicColors = [
    "#D4CCB8", // 1-3
    "#B6D8D8", // 4-6
    "#A8DFB5", // 7-9
    "#7CC0C0", // 10-12
    "#0B7DB1", // 13-15
    "#E5A07D", // 16-18
    "#D99B52", // 19-21
    "#F3D37A", // 22
  ];
  const tunicColor = tunicColors[Math.min(tunicColors.length - 1, Math.floor((lv - 1) / 3))];
  const trimColor = lv >= 19 ? "#F3D37A" : lv >= 13 ? "#E5A07D" : lv >= 6 ? "#B6D8D8" : "#55544E";

  // Smoothly scale physique across all 22 levels
  const t = (lv - 1) / (MAX_LEVEL - 1); // 0.0 -> 1.0
  const shoulderHalf = Math.round(22 + t * 24); // 22 -> 46
  const waistHalf = Math.round(16 + t * 10);   // 16 -> 26
  const armWidth = Math.round(9 + t * 10);     // 9 -> 19
  const legWidth = Math.round(11 + t * 8);     // 11 -> 19

  const auraSvg =
    lv >= 8
      ? `
      <ellipse cx="120" cy="142" rx="${52 + lv * 1.6}" ry="${86 + lv * 1.2}"
        fill="none" stroke="${ink}" stroke-width="1.3"
        stroke-dasharray="${lv >= 17 ? "none" : "5 5"}" opacity="${0.25 + t * 0.45}" />
      ${
        lv >= 15
          ? `<ellipse cx="120" cy="142" rx="${62 + lv * 1.4}" ry="${96 + lv * 1.1}"
               fill="none" stroke="${lv >= 20 ? "#D97706" : "#0B7DB1"}" stroke-width="1.8"
               stroke-dasharray="8 4" opacity="0.55" />`
          : ""
      }
      <circle cx="120" cy="134" r="${44 + lv * 1.8}" fill="${lv >= 19 ? "#F3D37A" : "#B6D8D8"}" opacity="${0.14 + t * 0.2}" />
    `
      : "";

  const mythicWingsSvg =
    lv >= 22
      ? `
      <path d="M 80 112 L 32 76 L 46 118 L 28 134 L 74 140 Z" fill="#B6D8D8" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M 160 112 L 208 76 L 194 118 L 212 134 L 166 140 Z" fill="#B6D8D8" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round" />
    `
      : "";

  const capeSvg =
    lv >= 13
      ? `
      <path d="M ${120 - shoulderHalf + 4} 98 L ${120 - shoulderHalf - 16} 214 L ${120 + shoulderHalf + 16} 214 L ${120 + shoulderHalf - 4} 98 Z"
        fill="${lv >= 19 ? "#C96A4B" : "#1F2020"}" stroke="${ink}" stroke-width="2" stroke-linejoin="round" />
    `
      : "";

  const weaponSvg =
    lv >= 12
      ? `
      <g transform="translate(${120 + shoulderHalf + 18}, 105) rotate(8)">
        <rect x="-3.5" y="${lv >= 20 ? -64 : -54}" width="7" height="${lv >= 20 ? 78 : 68}" rx="2"
          fill="${lv >= 22 ? "#F3D37A" : "#F7F2E6"}" stroke="${ink}" stroke-width="1.8" />
        <rect x="-11" y="12" width="22" height="5" rx="2" fill="${trimColor}" stroke="${ink}" stroke-width="1.6" />
        <rect x="-3" y="17" width="6" height="14" rx="2" fill="#55544E" stroke="${ink}" stroke-width="1.6" />
      </g>
    `
      : lv >= 9
      ? `
      <g transform="translate(${120 + waistHalf + 10}, 158) rotate(22)">
        <rect x="-2.5" y="-26" width="5" height="32" rx="1.5" fill="#F7F2E6" stroke="${ink}" stroke-width="1.5" />
        <rect x="-7" y="4" width="14" height="4" rx="1.5" fill="${trimColor}" stroke="${ink}" stroke-width="1.4" />
      </g>
    `
      : "";

  const shieldOrbSvg =
    lv >= 18
      ? `
      <circle cx="${120 - shoulderHalf - 18}" cy="136" r="${lv >= 21 ? 13 : 10}"
        fill="${lv >= 21 ? "#F3D37A" : "#B6D8D8"}" stroke="${ink}" stroke-width="1.8" />
      <circle cx="${120 - shoulderHalf - 18}" cy="136" r="4" fill="#F7F2E6" stroke="${ink}" stroke-width="1.2" />
    `
      : "";

  const headGear =
    lv >= 21
      ? `<path d="M 93 48 L 100 24 L 112 38 L 120 20 L 128 38 L 140 24 L 147 48 Z" fill="#F3D37A" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round" />`
      : lv >= 16
      ? `<path d="M 95 48 L 103 31 L 120 41 L 137 31 L 145 48 Z" fill="#B6D8D8" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round" />`
      : lv >= 2
      ? `<rect x="98" y="45" width="44" height="6" rx="2" fill="${trimColor}" stroke="${ink}" stroke-width="1.5" />`
      : "";

  const muscleLines =
    lv >= 7
      ? `
      <path d="M 102 114 Q 112 122 120 116 Q 128 122 138 114" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" opacity="0.6" />
      <line x1="120" y1="117" x2="120" y2="152" stroke="${ink}" stroke-width="1.4" opacity="0.45" />
      <path d="M 111 131 H 129 M 112 142 H 128" stroke="${ink}" stroke-width="1.4" stroke-linecap="round" opacity="0.4" />
    `
      : "";

  const chestArmor =
    lv >= 14
      ? `<polygon points="120,106 130,120 120,134 110,120" fill="${trimColor}" stroke="${ink}" stroke-width="1.6" />`
      : lv >= 10
      ? `<line x1="${120 - shoulderHalf + 6}" y1="98" x2="${120 + waistHalf - 3}" y2="156" stroke="${ink}" stroke-width="2.5" opacity="0.7" />`
      : "";

  const pauldrons =
    lv >= 11
      ? `
      <ellipse cx="${120 - shoulderHalf - 2}" cy="100" rx="${lv >= 19 ? 15 : 13}" ry="9" fill="${trimColor}" stroke="${ink}" stroke-width="1.8" />
      <ellipse cx="${120 + shoulderHalf + 2}" cy="100" rx="${lv >= 19 ? 15 : 13}" ry="9" fill="${trimColor}" stroke="${ink}" stroke-width="1.8" />
    `
      : "";

  const bracers =
    lv >= 6
      ? `
      <rect x="${120 - shoulderHalf - armWidth + 1}" y="140" width="${armWidth}" height="${lv >= 15 ? 19 : 14}" rx="3" fill="${trimColor}" stroke="${ink}" stroke-width="1.6" />
      <rect x="${120 + shoulderHalf - 1}" y="140" width="${armWidth}" height="${lv >= 15 ? 19 : 14}" rx="3" fill="${trimColor}" stroke="${ink}" stroke-width="1.6" />
    `
      : "";

  const belt =
    lv >= 3
      ? `<rect x="${120 - waistHalf}" y="156" width="${waistHalf * 2}" height="9" rx="2" fill="${trimColor}" stroke="${ink}" stroke-width="1.6" />`
      : "";

  const sigils =
    lv >= 20
      ? `
      <polygon points="56,74 61,82 56,90 51,82" fill="#F3D37A" stroke="${ink}" stroke-width="1.3" />
      <polygon points="184,74 189,82 184,90 179,82" fill="#F3D37A" stroke="${ink}" stroke-width="1.3" />
    `
      : "";

  return `
    <svg viewBox="0 0 240 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Level ${lv} character">
      ${auraSvg}
      ${mythicWingsSvg}
      ${sigils}
      <ellipse cx="120" cy="246" rx="${32 + t * 20}" ry="8" fill="rgba(31,32,32,0.18)" />

      ${capeSvg}
      ${weaponSvg}
      ${shieldOrbSvg}

      <!-- Legs & Boots -->
      <rect x="${120 - waistHalf + 2}" y="164" width="${legWidth}" height="72" rx="4" fill="#3B3E3E" stroke="${ink}" stroke-width="1.8" />
      <rect x="${120 + waistHalf - legWidth - 2}" y="164" width="${legWidth}" height="72" rx="4" fill="#3B3E3E" stroke="${ink}" stroke-width="1.8" />
      <rect x="${120 - waistHalf}" y="220" width="${legWidth + 4}" height="19" rx="4" fill="${lv >= 8 ? "#55544E" : "#7D7A70"}" stroke="${ink}" stroke-width="1.8" />
      <rect x="${120 + waistHalf - legWidth - 4}" y="220" width="${legWidth + 4}" height="19" rx="4" fill="${lv >= 8 ? "#55544E" : "#7D7A70"}" stroke="${ink}" stroke-width="1.8" />

      <!-- Arms -->
      <rect x="${120 - shoulderHalf - armWidth + 2}" y="98" width="${armWidth}" height="63" rx="${armWidth / 2}" fill="#E3BC9E" stroke="${ink}" stroke-width="1.8" />
      <rect x="${120 + shoulderHalf - 2}" y="98" width="${armWidth}" height="63" rx="${armWidth / 2}" fill="#E3BC9E" stroke="${ink}" stroke-width="1.8" />
      ${bracers}

      <!-- Torso -->
      <path d="M ${120 - shoulderHalf} 96
               L ${120 + shoulderHalf} 96
               L ${120 + waistHalf} 166
               L ${120 - waistHalf} 166 Z"
        fill="${tunicColor}" stroke="${ink}" stroke-width="2" stroke-linejoin="round" />

      ${muscleLines}
      ${chestArmor}
      ${belt}
      ${pauldrons}

      <!-- Neck & Head -->
      <rect x="112" y="76" width="16" height="22" rx="5" fill="#C2916E" stroke="${ink}" stroke-width="1.8" />
      <circle cx="120" cy="58" r="22" fill="#E3BC9E" stroke="${ink}" stroke-width="2" />
      <path d="M 98 54 C 98 35, 142 35, 142 54 C 136 44, 104 44, 98 54 Z" fill="${ink}" />
      ${headGear}

      <!-- Face -->
      <circle cx="112" cy="58" r="2.4" fill="${lv >= 17 ? "#0B7DB1" : ink}" />
      <circle cx="128" cy="58" r="2.4" fill="${lv >= 17 ? "#0B7DB1" : ink}" />
      ${
        lv === 1
          ? `<line x1="114" y1="68" x2="126" y2="68" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" />`
          : `<path d="M 113 67 Q 120 72 127 67" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" />`
      }
    </svg>
  `;
}

// Date Helpers (local calendar YYYY-MM-DD)
function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatReadableDate(dateKey) {
  return parseDateKey(dateKey).toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Application State
const defaultState = {
  totalPoints: 0,
  tasks: [
    {
      id: "starter-1",
      title: "Complete a 30-minute workout or walk",
      category: "Fitness",
      points: 40,
      createdAt: new Date().toISOString(),
    },
    {
      id: "starter-2",
      title: "Focused deep work / study session (1 hour)",
      category: "Focus",
      points: 35,
      createdAt: new Date().toISOString(),
    },
    {
      id: "starter-3",
      title: "Drink 2L water & eat clean today",
      category: "Health",
      points: 25,
      createdAt: new Date().toISOString(),
    },
  ],
  dayArchives: {}, // { "YYYY-MM-DD": { logs: [...], totalXp: number, streakPoint: 1 } }
};

let state = loadLocalFallbackState();
let storageMode = "browser"; // "disk" when served via server.js, "browser" if opened via file://
let currentDayKey = getLocalDateKey();
let previewLevel = null;
let activeProofTaskId = null;
let pendingImageDataUrl = null;

function normalizeParsedState(parsed) {
  if (!parsed || typeof parsed !== "object") return structuredClone(defaultState);

  const dayArchives =
    parsed.dayArchives && typeof parsed.dayArchives === "object"
      ? parsed.dayArchives
      : {};

  // Migrate legacy flat completedLogs into date-wrapped dayArchives if present
  if (Array.isArray(parsed.completedLogs) && parsed.completedLogs.length > 0) {
    parsed.completedLogs.forEach((log) => {
      const key = getLocalDateKey(new Date(log.completedAt || Date.now()));
      if (!dayArchives[key]) {
        dayArchives[key] = { logs: [], totalXp: 0, streakPoint: 1 };
      }
      const alreadySaved = dayArchives[key].logs.some((item) => item.id === log.id);
      if (!alreadySaved) {
        dayArchives[key].logs.push(log);
        dayArchives[key].totalXp += Number(log.points) || 0;
        dayArchives[key].streakPoint = 1;
      }
    });
  }

  return {
    totalPoints: Number(parsed.totalPoints) || 0,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    dayArchives,
  };
}

function loadLocalFallbackState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    return normalizeParsedState(JSON.parse(raw));
  } catch {
    return structuredClone(defaultState);
  }
}

async function uploadProofImageToDisk(dateKey, taskId, dataUrl) {
  const res = await fetch("/api/upload-image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dateKey, taskId, dataUrl }),
  });
  if (!res.ok) {
    throw new Error("Failed to save proof image to user-data folder");
  }
  const data = await res.json();
  return data.imagePath;
}

async function saveState() {
  if (storageMode === "disk") {
    try {
      await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      });
    } catch (err) {
      console.error("Failed to save state to user-data/state.json:", err);
    }
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Failed to save state to localStorage:", err);
  }
}

async function migrateBase64ImagesToDisk(targetState) {
  const keys = Object.keys(targetState.dayArchives || {});
  for (const dateKey of keys) {
    const logs = targetState.dayArchives[dateKey]?.logs || [];
    for (const log of logs) {
      if (typeof log.proofImage === "string" && log.proofImage.startsWith("data:image/")) {
        try {
          log.proofImage = await uploadProofImageToDisk(dateKey, log.id, log.proofImage);
        } catch (err) {
          console.warn("Could not migrate image to disk:", err);
        }
      }
    }
  }
}

async function initStorage() {
  const badge = document.getElementById("storageBadge");
  if (!window.location.protocol.startsWith("http")) {
    storageMode = "browser";
    badge.textContent = "browser-only (run node server.js)";
    badge.classList.add("is-browser");
    return;
  }

  try {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (!res.ok) throw new Error("API unavailable");
    const payload = await res.json();

    storageMode = "disk";
    badge.textContent = "disk: user-data/";
    badge.classList.remove("is-browser");

    if (payload.exists && payload.state) {
      state = normalizeParsedState(payload.state);
    } else {
      // First time running server: migrate any existing browser localStorage progress into user-data/
      const legacyRaw = localStorage.getItem(STORAGE_KEY);
      if (legacyRaw) {
        state = normalizeParsedState(JSON.parse(legacyRaw));
        await migrateBase64ImagesToDisk(state);
      } else {
        state = structuredClone(defaultState);
      }
      await saveState();
    }
    renderAll();
  } catch {
    storageMode = "browser";
    badge.textContent = "browser-only (run node server.js)";
    badge.classList.add("is-browser");
  }
}

// Streak Calculations
function calculateStreakStats(dayArchives, todayKey) {
  const activeDates = Object.keys(dayArchives)
    .filter((k) => (dayArchives[k]?.logs?.length || 0) > 0)
    .sort();

  const totalStreakPoints = activeDates.length; // 1 point per active streak day
  if (activeDates.length === 0) {
    return { totalStreakPoints: 0, currentStreak: 0, bestStreak: 0 };
  }

  // Best consecutive streak across all recorded dates
  let bestStreak = 0;
  let running = 0;
  let prevTime = null;
  const oneDayMs = 86400000;

  activeDates.forEach((dateKey) => {
    const curTime = parseDateKey(dateKey).getTime();
    if (prevTime !== null && Math.round((curTime - prevTime) / oneDayMs) === 1) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > bestStreak) bestStreak = running;
    prevTime = curTime;
  });

  // Current streak (counts backward from today or yesterday)
  let currentStreak = 0;
  const activeSet = new Set(activeDates);
  const cursor = parseDateKey(todayKey);

  if (!activeSet.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeSet.has(getLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { totalStreakPoints, currentStreak, bestStreak };
}

// DOM Elements
const headerStreakValue = document.getElementById("headerStreakValue");
const todayPointsValue = document.getElementById("todayPointsValue");
const totalPointsValue = document.getElementById("totalPointsValue");
const menubarPath = document.getElementById("menubarPath");
const liveClock = document.getElementById("liveClock");
const characterTitle = document.getElementById("characterTitle");
const levelBadge = document.getElementById("levelBadge");
const stageAura = document.getElementById("stageAura");
const characterSvgContainer = document.getElementById("characterSvgContainer");
const levelUpBanner = document.getElementById("levelUpBanner");
const xpProgressLabel = document.getElementById("xpProgressLabel");
const xpPercentLabel = document.getElementById("xpPercentLabel");
const xpProgressBarTrack = document.getElementById("xpProgressBarTrack");
const xpProgressBarFill = document.getElementById("xpProgressBarFill");
const powerMeterFill = document.getElementById("powerMeterFill");
const powerMeterLabel = document.getElementById("powerMeterLabel");
const streakMeterFill = document.getElementById("streakMeterFill");
const streakMeterLabel = document.getElementById("streakMeterLabel");
const characterFormDesc = document.getElementById("characterFormDesc");
const abilitiesList = document.getElementById("abilitiesList");
const tierPreviewPills = document.getElementById("tierPreviewPills");
const resetPreviewBtn = document.getElementById("resetPreviewBtn");
const previewNotice = document.getElementById("previewNotice");

const streakPointsTotal = document.getElementById("streakPointsTotal");
const currentStreakValue = document.getElementById("currentStreakValue");
const bestStreakValue = document.getElementById("bestStreakValue");
const heatmapMonths = document.getElementById("heatmapMonths");
const streakHeatmapGrid = document.getElementById("streakHeatmapGrid");

const addTaskForm = document.getElementById("addTaskForm");
const taskTitleInput = document.getElementById("taskTitleInput");
const taskCategorySelect = document.getElementById("taskCategorySelect");
const taskPointsInput = document.getElementById("taskPointsInput");
const activeTaskCount = document.getElementById("activeTaskCount");
const activeTasksList = document.getElementById("activeTasksList");
const emptyActiveState = document.getElementById("emptyActiveState");
const todayLogDateLabel = document.getElementById("todayLogDateLabel");
const completedTaskCount = document.getElementById("completedTaskCount");
const completedTasksList = document.getElementById("completedTasksList");
const emptyCompletedState = document.getElementById("emptyCompletedState");
const loadSamplesBtn = document.getElementById("loadSamplesBtn");

// Proof Modal DOM
const proofModal = document.getElementById("proofModal");
const closeProofModalBtn = document.getElementById("closeProofModalBtn");
const cancelProofBtn = document.getElementById("cancelProofBtn");
const proofForm = document.getElementById("proofForm");
const modalTaskName = document.getElementById("modalTaskName");
const modalTaskPoints = document.getElementById("modalTaskPoints");
const proofDescriptionInput = document.getElementById("proofDescriptionInput");
const proofImageInput = document.getElementById("proofImageInput");
const imagePreviewWrap = document.getElementById("imagePreviewWrap");
const proofImagePreview = document.getElementById("proofImagePreview");
const removeImageBtn = document.getElementById("removeImageBtn");
const proofErrorMsg = document.getElementById("proofErrorMsg");

// Day Archive Modal DOM
const dayArchiveModal = document.getElementById("dayArchiveModal");
const closeDayArchiveBtn = document.getElementById("closeDayArchiveBtn");
const dayArchiveTitle = document.getElementById("dayArchiveTitle");
const dayArchiveDateHeading = document.getElementById("dayArchiveDateHeading");
const dayArchiveStats = document.getElementById("dayArchiveStats");
const dayArchiveStreakBadge = document.getElementById("dayArchiveStreakBadge");
const dayArchiveList = document.getElementById("dayArchiveList");

// Lightbox DOM
const lightboxModal = document.getElementById("lightboxModal");
const closeLightboxBtn = document.getElementById("closeLightboxBtn");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");

function updateClockAndRollover() {
  const now = new Date();
  const formatted = now.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const time = now.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  liveClock.textContent = `${formatted} ${time}`;

  const latestKey = getLocalDateKey(now);
  if (latestKey !== currentDayKey) {
    currentDayKey = latestKey;
    renderAll();
  }
}

function getTodayArchive() {
  return state.dayArchives[currentDayKey] || { logs: [], totalXp: 0, streakPoint: 0 };
}

function renderLevelGrid(actualLevel) {
  if (!tierPreviewPills.hasChildNodes()) {
    for (let lv = 1; lv <= MAX_LEVEL; lv += 1) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tier-pill";
      btn.dataset.previewLevel = String(lv);
      btn.textContent = String(lv);
      btn.title = `Level ${lv}: ${LEVEL_DEFINITIONS[lv - 1].rank}`;
      tierPreviewPills.appendChild(btn);
    }
  }

  const activeTarget = previewLevel ?? actualLevel;
  tierPreviewPills.querySelectorAll(".tier-pill").forEach((btn) => {
    const lv = Number(btn.dataset.previewLevel);
    btn.classList.toggle("unlocked", lv <= actualLevel);
    btn.classList.toggle("active", lv === activeTarget);
  });
}

function renderCharacter() {
  const levelInfo = calculateLevelInfo(state.totalPoints);
  const actualMeta = getCharacterTierMetadata(levelInfo.level);
  const displayedLevel = previewLevel ?? levelInfo.level;
  const meta = getCharacterTierMetadata(displayedLevel);
  const streakStats = calculateStreakStats(state.dayArchives, currentDayKey);

  characterTitle.textContent = `Level ${levelInfo.level} · ${actualMeta.rank}`;
  levelBadge.textContent = `LV ${levelInfo.level}/${MAX_LEVEL}`;
  menubarPath.textContent = `/home/finelife - level ${levelInfo.level}/${MAX_LEVEL}`;

  if (levelInfo.isMaxLevel) {
    xpProgressLabel.textContent = `MAX DECEMBER LEVEL (${state.totalPoints} XP)`;
  } else {
    xpProgressLabel.textContent = `${levelInfo.gainedInLevel} / ${levelInfo.neededForNext} XP to Level ${levelInfo.level + 1}`;
  }
  xpPercentLabel.textContent = `${levelInfo.percent}%`;
  xpProgressBarFill.style.width = `${levelInfo.percent}%`;
  xpProgressBarTrack.setAttribute("aria-valuenow", String(levelInfo.percent));

  powerMeterFill.style.width = `${Math.round((levelInfo.level / MAX_LEVEL) * 100)}%`;
  powerMeterLabel.textContent = `${levelInfo.level}/${MAX_LEVEL}`;

  streakMeterFill.style.width = `${Math.min(100, Math.round((streakStats.currentStreak / 31) * 100))}%`;
  streakMeterLabel.textContent = `${streakStats.currentStreak}d`;

  stageAura.style.background = meta.auraColor;
  characterSvgContainer.innerHTML = renderCharacterSvg(displayedLevel);
  characterFormDesc.textContent = meta.formDesc;

  abilitiesList.innerHTML = "";
  if (meta.abilities.length === 0) {
    const li = document.createElement("li");
    li.className = "locked-ability";
    li.textContent = "None yet — complete tasks and submit proof to unlock abilities.";
    abilitiesList.appendChild(li);
  } else {
    meta.abilities.forEach((ability) => {
      const li = document.createElement("li");
      li.textContent = `• ${ability}`;
      abilitiesList.appendChild(li);
    });
  }

  renderLevelGrid(levelInfo.level);

  if (previewLevel !== null && previewLevel !== levelInfo.level) {
    previewNotice.textContent = `Previewing Lv ${previewLevel} (${meta.rank}). Your actual level is Lv ${levelInfo.level}.`;
    previewNotice.classList.remove("hidden");
    resetPreviewBtn.classList.remove("hidden");
  } else {
    previewNotice.classList.add("hidden");
    resetPreviewBtn.classList.add("hidden");
  }
}

function renderStreakCalendar() {
  const stats = calculateStreakStats(state.dayArchives, currentDayKey);
  headerStreakValue.textContent = `${stats.totalStreakPoints} pt${stats.totalStreakPoints === 1 ? "" : "s"}`;
  streakPointsTotal.textContent = `${stats.totalStreakPoints} pt${stats.totalStreakPoints === 1 ? "" : "s"}`;
  currentStreakValue.textContent = `${stats.currentStreak} day${stats.currentStreak === 1 ? "" : "s"}`;
  bestStreakValue.textContent = `${stats.bestStreak} day${stats.bestStreak === 1 ? "" : "s"}`;

  // Build 24-week GitHub grid ending on the Saturday covering Dec 31 of the current year (or today if later)
  const todayDate = parseDateKey(currentDayKey);
  const yearEnd = new Date(todayDate.getFullYear(), 11, 31);
  const anchorEnd = todayDate > yearEnd ? new Date(todayDate) : yearEnd;

  // Move anchorEnd forward to Saturday (day 6)
  const endSaturday = new Date(anchorEnd);
  endSaturday.setDate(endSaturday.getDate() + (6 - endSaturday.getDay()));

  const totalWeeks = 24;
  const startSunday = new Date(endSaturday);
  startSunday.setDate(startSunday.getDate() - (totalWeeks * 7 - 1));

  heatmapMonths.innerHTML = "";
  streakHeatmapGrid.innerHTML = "";

  let lastLabeledMonth = -1;
  for (let week = 0; week < totalWeeks; week += 1) {
    const weekStartDate = new Date(startSunday);
    weekStartDate.setDate(startSunday.getDate() + week * 7);

    const monthLabelSpan = document.createElement("span");
    monthLabelSpan.className = "heatmap-month-label";
    const m = weekStartDate.getMonth();
    if (m !== lastLabeledMonth) {
      monthLabelSpan.textContent = weekStartDate.toLocaleDateString(undefined, { month: "short" });
      lastLabeledMonth = m;
    }
    heatmapMonths.appendChild(monthLabelSpan);

    for (let dow = 0; dow < 7; dow += 1) {
      const cellDate = new Date(weekStartDate);
      cellDate.setDate(weekStartDate.getDate() + dow);
      const cellKey = getLocalDateKey(cellDate);
      const archive = state.dayArchives[cellKey];
      const count = archive?.logs?.length || 0;
      const xp = archive?.totalXp || 0;

      let intensity = 0;
      if (count >= 5) intensity = 4;
      else if (count >= 3) intensity = 3;
      else if (count === 2) intensity = 2;
      else if (count === 1) intensity = 1;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `streak-cell level-${intensity}`;
      if (cellKey === currentDayKey) btn.classList.add("is-today");
      if (cellKey > currentDayKey) btn.classList.add("is-future");

      const dateLabel = formatReadableDate(cellKey);
      btn.title =
        count > 0
          ? `${dateLabel}: ${count} task${count === 1 ? "" : "s"} · +${xp} XP · +1 streak pt`
          : `${dateLabel}: No tasks logged`;
      btn.setAttribute("aria-label", btn.title);
      btn.addEventListener("click", () => openDayArchiveModal(cellKey));

      streakHeatmapGrid.appendChild(btn);
    }
  }
}

function renderProofCard(log) {
  const card = document.createElement("article");
  card.className = "proof-card";

  const top = document.createElement("div");
  top.className = "proof-card-top";

  const left = document.createElement("div");
  const title = document.createElement("div");
  title.className = "task-title";
  title.textContent = log.title;

  const meta = document.createElement("div");
  meta.className = "task-meta";
  const catTag = document.createElement("span");
  catTag.className = "tag";
  catTag.textContent = log.category;
  const timeTag = document.createElement("span");
  timeTag.className = "muted-text";
  timeTag.textContent = new Date(log.completedAt).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  meta.append(catTag, timeTag);
  left.append(title, meta);

  const pts = document.createElement("span");
  pts.className = "points-pill";
  pts.textContent = `+${log.points} XP`;

  top.append(left, pts);
  card.appendChild(top);

  const body = document.createElement("div");
  body.className = "proof-body";

  if (log.proofImage) {
    const img = document.createElement("img");
    img.className = "proof-thumb";
    img.src = log.proofImage;
    img.alt = `Proof for ${log.title}`;
    img.addEventListener("click", () =>
      openLightbox(log.proofImage, `${log.title} — ${log.proofDescription || "Image proof"}`)
    );
    body.appendChild(img);
  }

  const desc = document.createElement("p");
  desc.className = "proof-desc";
  desc.textContent = log.proofDescription ? log.proofDescription : "Image proof submitted.";
  body.appendChild(desc);

  card.appendChild(body);
  return card;
}

function renderTasks() {
  activeTaskCount.textContent = String(state.tasks.length);
  activeTasksList.innerHTML = "";

  if (state.tasks.length === 0) {
    emptyActiveState.classList.remove("hidden");
  } else {
    emptyActiveState.classList.add("hidden");
    state.tasks.forEach((task) => {
      const row = document.createElement("div");
      row.className = "task-item";

      const info = document.createElement("div");
      info.className = "task-info";

      const title = document.createElement("span");
      title.className = "task-title";
      title.textContent = task.title;

      const meta = document.createElement("div");
      meta.className = "task-meta";

      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = task.category;

      const pts = document.createElement("span");
      pts.className = "points-pill";
      pts.textContent = `+${task.points} XP`;

      meta.append(tag, pts);
      info.append(title, meta);

      const actions = document.createElement("div");
      actions.className = "task-actions";

      const completeBtn = document.createElement("button");
      completeBtn.type = "button";
      completeBtn.className = "btn btn-success btn-sm";
      completeBtn.textContent = "Complete & Proof";
      completeBtn.addEventListener("click", () => openProofModal(task.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger-ghost btn-sm";
      deleteBtn.title = "Delete task";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", () => deleteTask(task.id));

      actions.append(completeBtn, deleteBtn);
      row.append(info, actions);
      activeTasksList.appendChild(row);
    });
  }
}

function renderTodayProofLogs() {
  const todayArchive = getTodayArchive();
  const logs = todayArchive.logs || [];

  todayLogDateLabel.textContent = parseDateKey(currentDayKey).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
  completedTaskCount.textContent = String(logs.length);
  completedTasksList.innerHTML = "";

  if (logs.length === 0) {
    emptyCompletedState.classList.remove("hidden");
  } else {
    emptyCompletedState.classList.add("hidden");
    logs.forEach((log) => {
      completedTasksList.appendChild(renderProofCard(log));
    });
  }
}

function renderAll() {
  const todayArchive = getTodayArchive();
  todayPointsValue.textContent = `${todayArchive.totalXp || 0} XP`;
  totalPointsValue.textContent = `${state.totalPoints} XP`;

  renderCharacter();
  renderStreakCalendar();
  renderTasks();
  renderTodayProofLogs();
}

function deleteTask(taskId) {
  state.tasks = state.tasks.filter((t) => t.id !== taskId);
  saveState();
  renderAll();
}

function openProofModal(taskId) {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return;

  activeProofTaskId = taskId;
  pendingImageDataUrl = null;
  modalTaskName.textContent = task.title;
  modalTaskPoints.textContent = `+${task.points} XP`;
  proofDescriptionInput.value = "";
  proofImageInput.value = "";
  imagePreviewWrap.classList.add("hidden");
  proofErrorMsg.classList.add("hidden");
  proofModal.classList.remove("hidden");
  proofDescriptionInput.focus();
}

function closeProofModal() {
  activeProofTaskId = null;
  pendingImageDataUrl = null;
  proofModal.classList.add("hidden");
}

function openDayArchiveModal(dateKey) {
  const archive = state.dayArchives[dateKey];
  const logs = archive?.logs || [];
  const readableDate = formatReadableDate(dateKey);

  dayArchiveTitle.textContent = `/streaks/${dateKey}`;
  dayArchiveDateHeading.textContent = readableDate;

  if (logs.length > 0) {
    dayArchiveStats.textContent = `${logs.length} task${logs.length === 1 ? "" : "s"} completed · +${archive.totalXp} XP earned`;
    dayArchiveStreakBadge.textContent = "+1 Streak Point";
  } else {
    dayArchiveStats.textContent = dateKey > currentDayKey ? "Upcoming day" : "No tasks recorded on this day.";
    dayArchiveStreakBadge.textContent = "0 Streak Pt";
  }

  dayArchiveList.innerHTML = "";
  if (logs.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `<p>No work or proof images archived for ${readableDate}.</p>`;
    dayArchiveList.appendChild(empty);
  } else {
    logs.forEach((log) => {
      dayArchiveList.appendChild(renderProofCard(log));
    });
  }

  dayArchiveModal.classList.remove("hidden");
}

function closeDayArchiveModal() {
  dayArchiveModal.classList.add("hidden");
}

function compressImageFile(file, maxDimension = 720, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const scale = maxDimension / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Could not decode image."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

function openLightbox(src, caption) {
  lightboxImg.src = src;
  lightboxCaption.textContent = caption;
  lightboxModal.classList.remove("hidden");
}

function closeLightbox() {
  lightboxModal.classList.add("hidden");
  lightboxImg.src = "";
}

function showLevelUpCelebration(newLevel) {
  levelUpBanner.textContent = `LEVEL UP! Reached Level ${newLevel} (${LEVEL_DEFINITIONS[newLevel - 1].rank})`;
  levelUpBanner.classList.remove("hidden");
  setTimeout(() => {
    levelUpBanner.classList.add("hidden");
  }, 4500);
}

// Event Listeners
addTaskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskTitleInput.value.trim();
  const category = taskCategorySelect.value;
  const points = Math.max(1, Math.min(10000, Math.round(Number(taskPointsInput.value) || 0)));

  if (!title || points <= 0) return;

  state.tasks.unshift({
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    category,
    points,
    createdAt: new Date().toISOString(),
  });

  saveState();
  taskTitleInput.value = "";
  taskTitleInput.focus();
  renderAll();
});

document.querySelectorAll(".quick-points .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    taskPointsInput.value = chip.dataset.points;
  });
});

tierPreviewPills.addEventListener("click", (event) => {
  const pill = event.target.closest(".tier-pill");
  if (!pill) return;
  const targetLv = Number(pill.dataset.previewLevel);
  const actualLv = calculateLevelInfo(state.totalPoints).level;

  if (previewLevel === targetLv || (previewLevel === null && targetLv === actualLv)) {
    previewLevel = null;
  } else {
    previewLevel = targetLv;
  }
  renderCharacter();
});

resetPreviewBtn.addEventListener("click", () => {
  previewLevel = null;
  renderCharacter();
});

proofImageInput.addEventListener("change", async () => {
  const file = proofImageInput.files?.[0];
  if (!file) return;
  proofErrorMsg.classList.add("hidden");
  try {
    pendingImageDataUrl = await compressImageFile(file);
    proofImagePreview.src = pendingImageDataUrl;
    imagePreviewWrap.classList.remove("hidden");
  } catch {
    proofErrorMsg.textContent = "Could not load that image. Try another image or add a short description.";
    proofErrorMsg.classList.remove("hidden");
  }
});

removeImageBtn.addEventListener("click", () => {
  pendingImageDataUrl = null;
  proofImageInput.value = "";
  imagePreviewWrap.classList.add("hidden");
});

proofForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const task = state.tasks.find((t) => t.id === activeProofTaskId);
  if (!task) return;

  const description = proofDescriptionInput.value.trim();
  if (!description && !pendingImageDataUrl) {
    proofErrorMsg.textContent = "Please upload a proof image or write a short description before claiming points.";
    proofErrorMsg.classList.remove("hidden");
    return;
  }

  const now = new Date();
  currentDayKey = getLocalDateKey(now);

  let storedProofImage = pendingImageDataUrl;
  if (pendingImageDataUrl && storageMode === "disk") {
    try {
      storedProofImage = await uploadProofImageToDisk(currentDayKey, task.id, pendingImageDataUrl);
    } catch {
      proofErrorMsg.textContent = "Could not save proof image to user-data/. Is node server.js running?";
      proofErrorMsg.classList.remove("hidden");
      return;
    }
  }

  const prevLevel = calculateLevelInfo(state.totalPoints).level;
  state.totalPoints += task.points;
  const nextLevel = calculateLevelInfo(state.totalPoints).level;

  state.tasks = state.tasks.filter((t) => t.id !== task.id);

  if (!state.dayArchives[currentDayKey]) {
    state.dayArchives[currentDayKey] = { logs: [], totalXp: 0, streakPoint: 1 };
  }
  state.dayArchives[currentDayKey].logs.unshift({
    id: task.id,
    title: task.title,
    category: task.category,
    points: task.points,
    proofDescription: description,
    proofImage: storedProofImage,
    completedAt: now.toISOString(),
  });
  state.dayArchives[currentDayKey].totalXp += task.points;
  state.dayArchives[currentDayKey].streakPoint = 1;

  previewLevel = null;
  await saveState();
  closeProofModal();
  renderAll();

  if (nextLevel > prevLevel) {
    showLevelUpCelebration(nextLevel);
  }
});

closeProofModalBtn.addEventListener("click", closeProofModal);
cancelProofBtn.addEventListener("click", closeProofModal);
proofModal.addEventListener("click", (event) => {
  if (event.target === proofModal) closeProofModal();
});

closeDayArchiveBtn.addEventListener("click", closeDayArchiveModal);
dayArchiveModal.addEventListener("click", (event) => {
  if (event.target === dayArchiveModal) closeDayArchiveModal();
});

closeLightboxBtn.addEventListener("click", closeLightbox);
lightboxModal.addEventListener("click", (event) => {
  if (event.target === lightboxModal) closeLightbox();
});

loadSamplesBtn.addEventListener("click", () => {
  const existingTitles = new Set(state.tasks.map((t) => t.title));
  const samples = [
    { title: "Morning strength training (40 mins)", category: "Fitness", points: 50 },
    { title: "Read 20 pages of a non-fiction book", category: "Learning", points: 30 },
    { title: "Zero junk food all day", category: "Health", points: 25 },
  ];
  samples.forEach((sample, idx) => {
    if (!existingTitles.has(sample.title)) {
      state.tasks.push({
        id: `sample-${Date.now()}-${idx}`,
        title: sample.title,
        category: sample.category,
        points: sample.points,
        createdAt: new Date().toISOString(),
      });
    }
  });
  saveState();
  renderAll();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!lightboxModal.classList.contains("hidden")) {
      closeLightbox();
    } else if (!dayArchiveModal.classList.contains("hidden")) {
      closeDayArchiveModal();
    } else if (!proofModal.classList.contains("hidden")) {
      closeProofModal();
    }
  }
});

// Initial render + live menu bar clock, midnight rollover & user-data/ sync
updateClockAndRollover();
setInterval(updateClockAndRollover, 15000);
renderAll();
initStorage();
