const EAT_TIME_ZONE = "Africa/Nairobi";
const SHIFT_START = { h: 22, m: 0 };
const SHIFT_END = { h: 6, m: 0 };
const EPISODE_PAY = 0.3;
const EPISODE_MINUTES = 20;
const DAILY_TARGET = 5;

const monthLabel = document.getElementById("monthLabel");
const grid = document.getElementById("calendarGrid");
const eatClock = document.getElementById("eatClock");
const alarmStatus = document.getElementById("alarmStatus");
const episodesTarget = document.getElementById("episodesTarget");

const alarmAudio = new Audio("data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YVAAAAAA");

let viewDate = new Date();
let alarmsEnabled = false;
let firedKey = "";

function formatInEAT(date, options) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: EAT_TIME_ZONE, ...options }).format(date);
}

function getEATParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: EAT_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  }).formatToParts(date);

  const map = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = Number(p.value);
  }
  return map;
}

function updateClock() {
  eatClock.textContent = formatInEAT(new Date(), {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

function monthDays(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function renderCalendar() {
  const y = viewDate.getFullYear();
  const m = viewDate.getMonth();
  const firstDay = new Date(y, m, 1).getDay();
  const days = monthDays(y, m);

  monthLabel.textContent = new Date(y, m, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  grid.innerHTML = "";

  for (let i = 0; i < firstDay; i++) {
    const d = document.createElement("div");
    d.className = "day empty";
    grid.appendChild(d);
  }

  for (let day = 1; day <= days; day++) {
    const date = new Date(y, m, day);
    const weekday = date.getDay();
    const weekend = weekday === 0 || weekday === 6;

    const cell = document.createElement("div");
    cell.className = "day";

    const num = document.createElement("div");
    num.className = "date";
    num.textContent = String(day);
    cell.appendChild(num);

    if (!weekend) {
      const premium = document.createElement("span");
      premium.className = "tag premium";
      premium.textContent = "Premium Shift 22:00-06:00";
      cell.appendChild(premium);
    }

    if (weekend) {
      const episodesNeeded = Math.ceil(DAILY_TARGET / EPISODE_PAY);
      const minsNeeded = episodesNeeded * EPISODE_MINUTES;

      const side = document.createElement("span");
      side.className = "tag side";
      side.textContent = `Side Hustle ${episodesNeeded} eps (${minsNeeded} mins)`;
      cell.appendChild(side);
    }

    grid.appendChild(cell);
  }
}

function checkAlarms() {
  if (!alarmsEnabled) return;

  const p = getEATParts();
  const keyPrefix = `${p.year}-${p.month}-${p.day}-${p.hour}-${p.minute}`;

  const isStart = p.hour === SHIFT_START.h && p.minute === SHIFT_START.m && p.second < 2;
  const isEnd = p.hour === SHIFT_END.h && p.minute === SHIFT_END.m && p.second < 2;

  if ((isStart || isEnd) && firedKey !== keyPrefix) {
    firedKey = keyPrefix;
    const msg = isStart
      ? "⏰ Shift starts now (10:00 PM EAT)"
      : "⏰ Shift ends now (6:00 AM EAT)";

    alarmStatus.textContent = msg;
    alarmAudio.play().catch(() => {});
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(msg);
    }
    alert(msg);
  }
}

function setup() {
  const episodesNeeded = Math.ceil(DAILY_TARGET / EPISODE_PAY);
  const minsNeeded = episodesNeeded * EPISODE_MINUTES;
  episodesTarget.textContent = `Target for $${DAILY_TARGET}/day: ${episodesNeeded} episodes (~${minsNeeded} mins)`;

  renderCalendar();
  updateClock();

  document.getElementById("prevMonth").addEventListener("click", () => {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
    renderCalendar();
  });

  document.getElementById("nextMonth").addEventListener("click", () => {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
    renderCalendar();
  });

  document.getElementById("enableAlarms").addEventListener("click", async () => {
    alarmsEnabled = !alarmsEnabled;

    if (alarmsEnabled && "Notification" in window && Notification.permission !== "granted") {
      await Notification.requestPermission();
    }

    alarmStatus.textContent = alarmsEnabled
      ? "Alarms are on (for 10:00 PM and 6:00 AM EAT)"
      : "Alarms are off";
  });

  setInterval(updateClock, 1000);
  setInterval(checkAlarms, 1000);
}

setup();
