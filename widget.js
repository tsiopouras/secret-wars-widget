// Days to Avengers: Secret Wars, all liquid glass: a see-through glass sheet over the wallpaper, glass panes on it, like the Home screen's icons.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const RELEASE = [2027, 12, 17], START = [2026, 12, 18]; // Secret Wars opens 17 Dec 2027; the wait counted from Doomsday's release
const K = { ink: P("#FFFFFF", "#FFFFFF"), digits: P("#F7ECF7", "#F3E6F4"), soft: P("#F0E4F2", "#E2D4E6"),
  accent: P("#FFD3EE", "#F6C2E2"), track: P(Color("#FFFFFF").copy({ alpha: 0.22 }), Color("#FFFFFF").copy({ alpha: 0.18 })) };

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...more });
const big = (text, most, m = M, least = 20) => Text(String(text), m, { fontWeight: SemiBold, color: K.digits, letterSpacing: 0, maxLines: 1, fontFeatureSettings: "tnum", autoSize: TextAutoSize.StepBased({ minFontSize: least, maxFontSize: most }) });
// Liquid glass, as kit.js's pane: white at 22 to 12%, a rim of white at 40%, rounded like the Home screen's icons.
const glass = (m, r = 22) => m.background(Brush.linearGradient([Color(0xA0463A52), Color(0x8C2E2438)]), RoundedCornerShape(r)).border(2, Color(0x66FFFFFF), RoundedCornerShape(r));
// The whole widget is a glass sheet: the wallpaper shows through a faint plum tint (it keeps white words readable on a light wallpaper), with a light top and a bright rim.
const sheet = Brush.verticalGradient([Color(0xC85A4562), Color(0xD93A2A42)]);

widget = {
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); }, // the count drops at midnight with no code running
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), release = dayAt(...RELEASE), today = dayOf(ctx.now, ctx.timeZone), left = release - today;
    const t = partsOf(today), months = Math.max(0, (RELEASE[0] - t.year) * 12 + RELEASE[1] - t.month - (t.n > RELEASE[2] ? 1 : 0)), weeks = Math.floor(left / 7);
    const date = sayDay(release, ctx.locale, { day: "numeric", month: "short", year: "numeric" }), out = left <= 0, last = left === 1, fz = Math.min(ctx.fontScale, 1.3);
    const root = content => Surface({ color: Color.Transparent, contentColor: K.ink }, Box(M.fillMaxSize(), content));
    const label = (m = M) => Row(glass(m, 14).padding({ horizontal: 10, vertical: 4 }), say(last ? "Opens in" : "Secret Wars", 15, SemiBold, K.ink, M, { maxLines: 2, overflow: TextOverflow.Clip }));
    const meta = (m = M, more) => say(out ? "Out since " + date : date, 13, Medium, K.ink, m, { maxLines: 2, ...more });
    const unit = n => (n === 1 ? "day" : "days") + " left";
    // The last day ticks down to midnight; the label then reads "Opens in".
    const lastDay = (m = M) => Chronometer({ base: new Date(RELEASE[0], RELEASE[1] - 1, RELEASE[2]).getTime(), countDown: true, color: K.digits, fontSize: W < 180 ? 17 : W < 250 ? 28 : 34, fontWeight: SemiBold });
    const hero = (m, most) => out ? big("Out now", most, m) : last ? lastDay(m) : big(left, most, m);
    // A glass pane per unit: the unit over its number. All panes share 1 type size: what fits the longest number in the smallest pane.
    const pane = (value, name, m, fs) => Column(glass(m).padding({ horizontal: 8, vertical: 10 }), { verticalArrangement: Arrangement.SpaceBetween },
      say(name, 14, Bold, K.ink), say(value, fs, SemiBold, K.digits, M, { fontFeatureSettings: "tnum" }));
    const split = (m, row, noDays, pw, ph) => {
      const parts = [[left, left === 1 ? "day" : "days"], [weeks, weeks === 1 ? "week" : "weeks"], [months, months === 1 ? "month" : "months"]].slice(noDays ? 1 : 0);
      const digits = Math.max(...parts.map(([v]) => String(v).length)), fs = Math.max(13, Math.floor(Math.min(80, (pw - 16) / (digits * 0.62), (ph - 20 - 20 * fz) / 1.2 / fz)));
      return row ? Row(m, { horizontalArrangement: Arrangement.spacedBy(8) }, parts.map(([v, n]) => pane(v, n, M.weight(1).fillMaxHeight(), fs)))
        : Column(m, { verticalArrangement: Arrangement.spacedBy(8) }, parts.map(([v, n], i) => pane(v, n, M.weight(i ? 1 : 1.4).fillMaxWidth(), fs)));
    };
    // One dot per week of the wait since Doomsday: weeks gone faint, weeks to go lit. Columns that give the largest dots in the room.
    const total = Math.ceil((release - dayAt(...START)) / 7), togo = Math.min(total, Math.ceil(Math.max(0, left) / 7));
    const field = (rw, rh, m) => { let c = 4, p = 0; for (let k = 4; k <= total; k++) { const q = Math.min(rw / k, rh / Math.ceil(total / k), 40); if (q >= p) [c, p] = [k, q]; }
      return Box(m, { contentAlignment: Alignment.Center }, Dots(M.size(c * p, Math.ceil(total / c) * p).semantics({ contentDescription: togo + " of " + total + " weeks to go" }),
        { data: Array.from({ length: total }, (_, i) => (i < total - togo ? 0 : 1)), columns: c, gap: 0.3, shape: "circle", color: K.accent, empty: K.track })); };

    // A cell on its side: 1 row, the name beside the count on glass.
    if (H < 160) return root(Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
      Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(4) }, label(), meta()),
      Column(glass(M.fillMaxHeight()).padding({ horizontal: 14, vertical: 6 }), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.End }, hero(M, 40), out || last ? null : say(unit(left), 13, SemiBold, K.ink))));
    // Small, or the end state: the count on 1 glass pane.
    if (f === "small" || out || last) {
      const side = W >= 200 && !out && !last;
      return root(Column(M.fillMaxSize().padding(E - 4), label(M.padding({ horizontal: 4 })), Spacer(M.height(8)),
        Column(glass(M.weight(1).fillMaxWidth()).padding({ horizontal: 14, vertical: 10 }), { verticalArrangement: Arrangement.Center },
          side ? Row(M.fillMaxWidth().weight(1, false), { verticalAlignment: Alignment.Bottom, horizontalArrangement: Arrangement.spacedBy(8) }, big(left, 80, M.weight(1, false)), say(unit(left), 15, SemiBold, K.ink, M.padding({ bottom: 8 })))
            : hero(M.fillMaxWidth().weight(1, false), H < 200 ? 48 : 80),
          out || last || side ? null : say(unit(left), 15, SemiBold, K.ink), H >= 180 ? meta(M.padding({ top: 4 }), { maxLines: out ? 2 : 1 }) : null)));
    }
    const head = Row(M.fillMaxWidth().padding({ horizontal: 4 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, label(M.weight(1)), say(date, 13, Medium, K.ink));
    const B = E - 4;
    if (f === "wide") return root(Column(M.fillMaxSize().padding(B), head, Spacer(M.height(10)), split(M.weight(1).fillMaxWidth(), true, false, (W - 2 * B - 16) / 3, H - 2 * B - 20 * fz - 10)));
    const tallTop = 20 * fz + (H >= 360 ? 4 + 32 * fz : 0) + 10;
    if (f === "tall") return root(Column(M.fillMaxSize().padding(B), label(M.padding({ horizontal: 4 })), H >= 360 ? Column(M.padding({ horizontal: 4, top: 4 }), meta()) : null, Spacer(M.height(10)),
      split(M.weight(1).fillMaxWidth(), false, false, W - 2 * B, (H - 2 * B - tallTop - 16) / 3.4)));
    // Large: the days as the hero, weeks and months on glass under it, then the weeks of the wait as dots on a glass sheet.
    const heroSize = H < 360 ? 48 : 80, rest = H - 2 * B - 20 * fz - 10 - heroSize * 1.2 - 10 - 72 * fz - 10 - 24 - 16 * fz - 8;
    return root(Column(M.fillMaxSize().padding(B), head, Spacer(M.height(10)),
      Row(M.fillMaxWidth().padding({ horizontal: 4 }), { verticalAlignment: Alignment.Bottom, horizontalArrangement: Arrangement.spacedBy(8) }, big(left, heroSize), say(unit(left), 15, SemiBold, K.ink, M.padding({ bottom: 8 }))),
      Spacer(M.height(10)), split(M.height(72 * fz).fillMaxWidth(), true, true, (W - 2 * B - 8) / 2, 72 * fz), Spacer(M.height(10)),
      Column(glass(M.weight(1).fillMaxWidth()).padding(12), say(togo + " of " + total + " weeks to go", 14, Bold, K.ink), Spacer(M.height(8)), field(W - 2 * B - 24, rest, M.weight(1).fillMaxWidth()))));
  },
};
