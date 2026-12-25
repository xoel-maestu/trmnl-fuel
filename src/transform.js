// The cheapest petrol and LPG in a Spanish province, or around a point in it.
// IDX_0 and IDX_1: petrol 95 and LPG now. IDX_2 and IDX_3: the same, 7 days ago.

const SHOWN = 4;

const number = (text) => (text ? Number(String(text).replace(",", ".")) || null : null);

function title(text) {
  const [base, article] = String(text || "").trim().split(/\s*\(([^)]*)\)\s*$/);
  const small = new Set(["de", "del", "la", "las", "los", "el", "do", "da", "dos", "das", "e", "y", "i"]);
  return `${article ? article + " " : ""}${base}`.trim().toLowerCase().split(/\s+/)
    .map((w, i) => (i && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
}

function km(a, b) {
  const x = (b[1] - a[1]) * Math.cos((a[0] + b[0]) * Math.PI / 360);
  return 111.195 * Math.hypot(x, b[0] - a[0]);
}

function point(text) {
  const parts = String(text || "").split(",").map((v) => parseFloat(v));
  return parts.length === 2 && parts.every(Number.isFinite) ? parts : null;
}

function read(answer, near, radius) {
  return ((answer || {}).ListaEESSPrecio || []).map((s) => {
    const at = [number(s.Latitud), number(s["Longitud (WGS84)"])];
    return { price: number(s.PrecioProducto), at, open: s["Tipo Venta"] === "P",
      name: title(String(s["Rótulo"] || "").replace(/\s*\(.*$/, "")).slice(0, 24) || "Sin rótulo",
      town: title(s.Municipio), km: near && at[0] ? km(near, at) : null };
  }).filter((s) => s.open && s.price && s.at[0] && s.at[1] && (!near || s.km <= radius))
    .sort((a, b) => a.price - b.price || (a.km || 0) - (b.km || 0));
}

const median = (list) => {
  const v = list.map((s) => s.price).sort((a, b) => a - b), m = v.length >> 1;
  return v.length ? (v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2) : null;
};
const comma = (v, digits) => v.toFixed(digits).replace(".", ",");

function change(now, before) {
  if (now === null || before === null) return "";
  const cents = Math.round((now - before) * 1000) / 10;
  if (Math.abs(cents) < 0.5) return "Igual que hace 7 días";
  return `${comma(Math.abs(cents), 1)} cts ${cents < 0 ? "menos" : "más"} que hace 7 días`;
}

function fuel(name, now, before) {
  if (!now.length) return null;
  const best = now[0], middle = median(now);
  return { name, price: comma(best.price, 3), station: best.name, town: best.town,
    km: best.km === null ? "" : `${best.km < 10 ? comma(best.km, 1) : Math.round(best.km)} km`,
    median: comma(middle, 3), change: change(middle, median(before)),
    tags: now.slice(0, SHOWN).map((s) => [+s.at[1].toFixed(4), +s.at[0].toFixed(4), comma(s.price, 3)]) };
}

function run(input) {
  const fields = (((input.trmnl || {}).plugin_settings || {}).custom_fields_values) || {};
  const near = point(fields.near), radius = Number(fields.radius) || 25;
  const lists = [0, 1, 2, 3].map((i) => read(input[`IDX_${i}`], near, radius));
  const fuels = [fuel("Gasolina 95", lists[0], lists[2]), fuel("GLP", lists[1], lists[3])];
  const stamp = ((input.IDX_0 || {}).Fecha || (input.IDX_1 || {}).Fecha || "").match(/(\d+)\/(\d+)\/\d+ (\d+:\d+)/);
  return { answered: Boolean(stamp), petrol: fuels[0], lpg: fuels[1],
    near: near ? [near[1], near[0]] : null, updated: stamp ? `${stamp[1]}/${stamp[2]} ${stamp[3]}` : "" };
}

if (typeof module !== "undefined") module.exports = { title, km, point, change, run };
