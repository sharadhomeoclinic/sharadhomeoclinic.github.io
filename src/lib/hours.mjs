// Clinic-hours helpers, shared by build.mjs (Node) and the browser.
// build.mjs inlines this file into public/assets/app.js (the `export`
// keywords are stripped), so it must stay dependency-free plain JavaScript.

export const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const WEEK_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function toMin(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

function core(h, m) {
  const h12 = ((h + 11) % 12) + 1;
  return m ? h12 + ':' + String(m).padStart(2, '0') : String(h12);
}

function hiPeriod(h, P) {
  if (h >= 4 && h <= 11) return P.morning;
  if (h >= 12 && h <= 15) return P.afternoon;
  if (h >= 16 && h <= 19) return P.evening;
  return P.night;
}

// "3 PM" / "6:30 PM"  ·  Hindi: "दोपहर 3 बजे" (Latin digits everywhere)
export function fmtTime(hhmm, T, opt) {
  const o = opt || {};
  const [h, m] = String(hhmm).split(':').map(Number);
  if (T.format === '12h') return o.bare ? core(h, m) : core(h, m) + ' ' + (h < 12 ? T.am : T.pm);
  const t = hiPeriod(h, T.periods) + ' ' + core(h, m);
  return o.bare ? t : t + ' ' + T.oclock;
}

// "11 AM – 3 PM", "6 – 10 PM"  ·  Hindi: "सुबह 11 – दोपहर 3 बजे"
export function fmtRange(range, T) {
  const [a, b] = range;
  if (T.format === '12h') {
    const same = (toMin(a) < 720) === (toMin(b) < 720);
    return fmtTime(a, T, { bare: same }) + T.rangeSeparator + fmtTime(b, T);
  }
  return fmtTime(a, T, { bare: true }) + T.rangeSeparator + fmtTime(b, T);
}

export function fmtSessions(sessions, T) {
  return (sessions || []).map((r) => fmtRange(r, T)).join(T.sessionSeparator);
}

// Consecutive days (Mon → Sun) with identical sessions become one row.
export function groupWeek(weekly) {
  const rows = [];
  for (const d of WEEK_ORDER) {
    const key = JSON.stringify(weekly[d] || []);
    const last = rows[rows.length - 1];
    if (last && last.key === key) last.days.push(d);
    else rows.push({ key, days: [d], sessions: weekly[d] || [] });
  }
  return rows;
}

// Current weekday index (0 = Sunday) and minutes since midnight in the clinic's time zone.
export function zonedNow(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(date);
  const get = (t) => (parts.find((p) => p.type === t) || {}).value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { day, min: (Number(get('hour')) % 24) * 60 + Number(get('minute')) };
}

// → { state: 'open'|'soon'|'today'|'tomorrow'|'day'|'none', time, day }
export function computeStatus(weekly, now, soonMinutes) {
  const today = weekly[DAY_KEYS[now.day]] || [];
  for (const [a, b] of today) {
    const s = toMin(a), e = toMin(b);
    if (now.min >= s && now.min < e) return { state: e - now.min <= soonMinutes ? 'soon' : 'open', time: b };
    if (now.min < s) return { state: 'today', time: a };
  }
  for (let i = 1; i <= 7; i++) {
    const d = DAY_KEYS[(now.day + i) % 7];
    const s = weekly[d] || [];
    if (s.length) return { state: i === 1 ? 'tomorrow' : 'day', day: d, time: s[0][0] };
  }
  return { state: 'none' };
}

export function statusText(st, L) {
  const S = L.status;
  const tpl = { open: S.openUntil, soon: S.closingSoon, today: S.opensToday, tomorrow: S.opensTomorrow, day: S.opensOn }[st.state];
  if (!tpl) return S.noScript;
  return tpl.replace('{time}', fmtTime(st.time, L.time)).replace('{day}', st.day ? L.days[st.day] : '');
}
