const test = require("node:test");
const assert = require("node:assert/strict");
const { title, km, point, change, run } = require("../src/transform.js");

const station = (price, lat, lon, extra = {}) => ({ "PrecioProducto": price, "Latitud": lat, "Longitud (WGS84)": lon,
  "Rótulo": "MARCA DE PRUEBA", "Municipio": "Coruña (A)", "Tipo Venta": "P", ...extra });
const answer = (...list) => ({ Fecha: "25/12/2026 17:51:08", ListaEESSPrecio: list });
const input = (petrol, lpg, week = answer(), fields = {}) => ({ IDX_0: petrol, IDX_1: lpg, IDX_2: week, IDX_3: answer(),
  trmnl: { plugin_settings: { custom_fields_values: fields } } });

test("place names read as people write them", () => {
  assert.equal(title("CORUÑA (A)"), "A Coruña");
  assert.equal(title("PALMAS DE GRAN CANARIA (LAS)"), "Las Palmas de Gran Canaria");
});

test("the cheapest one leads; members-only and empty prices are left out", () => {
  const out = run(input(answer(station("1,300", "40,0", "-3,0"), station("1,100", "40,0", "-3,0", { "Tipo Venta": "R" }), station("", "40,0", "-3,0"), station("1,200", "40,1", "-3,0")), answer()));
  assert.equal(out.petrol.price, "1,200");
  assert.equal(out.petrol.tags.length, 2);
  assert.equal(out.lpg, null);
});

test("around a point: the radius filters and the nearest wins a tie", () => {
  const out = run(input(answer(station("1,200", "40,1", "-3,0"), station("1,200", "40,01", "-3,0"), station("1,000", "41,0", "-3,0")), answer(), answer(), { near: "40.0,-3.0", radius: "15" }));
  assert.equal(out.petrol.price, "1,200");
  assert.equal(out.petrol.km, "1,1 km");
  assert.deepEqual(out.near, [-3, 40]);
});

test("the change compares medians and says nothing without last week", () => {
  assert.equal(change(1.4, 1.432), "3,2 cts menos que hace 7 días");
  assert.equal(change(1.4, 1.401), "Igual que hace 7 días");
  assert.equal(run(input(answer(station("1,2", "40", "-3")), answer())).petrol.change, "");
});

test("a failed answer is told apart from a place with no stations", () => {
  assert.equal(run({}).answered, false);
  assert.equal(run(input(answer(), answer())).answered, true);
});

test("coordinates from the form", () => {
  assert.deepEqual(point("40.4168, -3.7038"), [40.4168, -3.7038]);
  assert.equal(point(""), null);
  assert.ok(Math.abs(km([40, -3], [41, -3]) - 111.2) < 0.1);
});
