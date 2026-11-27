import { toNum } from "../utils.js";

// Índice de calor NWS: aproximación simple en condiciones templadas y
// regresión Rothfusz cuando la aproximación alcanza 80 °F (26,7 °C).
export function sensacion(t, h) {
  const tf = t * 9 / 5 + 32;
  const simple = 0.5 * (tf + 61 + (tf - 68) * 1.2 + h * 0.094);
  const simpleAdjusted = (simple + tf) / 2;
  if (simpleAdjusted < 80) return (simpleAdjusted - 32) * 5 / 9;

  let hi = -42.379 + 2.04901523 * tf + 10.14333127 * h
    - 0.22475541 * tf * h - 0.00683783 * tf ** 2 - 0.05481717 * h ** 2
    + 0.00122874 * tf ** 2 * h + 0.00085282 * tf * h ** 2
    - 0.00000199 * tf ** 2 * h ** 2;
  if (h < 13 && tf >= 80 && tf <= 112) {
    hi -= ((13 - h) / 4) * Math.sqrt((17 - Math.abs(tf - 95)) / 17);
  } else if (h > 85 && tf >= 80 && tf <= 87) {
    hi += ((h - 85) / 10) * ((87 - tf) / 5);
  }
  return (hi - 32) * 5 / 9;
}

export function enriquecer(d) {
  if (!d || typeof d !== "object") return {};
  const r = { ...d };

  const rawTs = toNum(r.ts);
  if (rawTs !== null) {
    r.ts = rawTs > 1e12 ? Math.floor(rawTs / 1000) : rawTs;
  }

  const t = toNum(r.temperatura);
  r.temperatura = (t !== null && t >= -10 && t <= 60) ? t : null;

  const h = toNum(r.humedad);
  r.humedad = (h !== null && h >= 0 && h <= 100) ? h : null;

  const rawLuz = toNum(r.luz !== undefined ? r.luz : r.iluminacion);
  r.luz = (rawLuz !== null && rawLuz >= 0 && rawLuz <= 200000) ? rawLuz : null;

  const rawSonido = toNum(r.sonido !== undefined ? r.sonido : r.ruido);
  r.sonido = (rawSonido !== null && rawSonido >= 0 && rawSonido <= 160) ? rawSonido : null;

  if (r.temperatura !== null && r.humedad !== null) {
    r.sensacion = Math.round(sensacion(r.temperatura, r.humedad) * 10) / 10;
  } else {
    r.sensacion = null;
  }

  return r;
}

