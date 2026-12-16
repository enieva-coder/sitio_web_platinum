/* CyberShock Index (índice de afectación global) — código común a todas las páginas.
   Requiere d3.min.js cargado antes. Lee eventos.json de la misma carpeta. */

/* ---------- Mini runtime: carga datos, calcula y dibuja ---------- */
(() => {
  const DATA = {}, CALCS = [], DRAWS = {};
  let listo = false;
  const correr = (n) => document.querySelectorAll(`[data-draw="${n}"]`).forEach((el) => {
    try { DRAWS[n](el); } catch (e) { console.error('draw ' + n, e); }
  });
  window.dash = {
    calc(n, o) { CALCS.push([n, o]); },
    draw(n, f) { if (f) { DRAWS[n] = f; if (listo) correr(n); } else if (DRAWS[n]) correr(n); },
    data(n) { return n in DATA ? { status: 'ok', data: DATA[n] } : { status: 'loading', data: null }; }
  };
  const recalcular = () => CALCS.forEach(([n, o]) => {
    try { DATA[n] = o.fn(...o.inputs.map((i) => DATA[i])); } catch (e) { console.error('calc ' + n, e); }
  });
  // eventos.json vive junto a este script, así funciona también desde la portada del sitio
  const me = document.currentScript;
  const BASE = window.TJ_BASE = me && me.src ? me.src.replace(/[^/]*$/, '') : '';
  const iniciar = async () => {
    try { DATA.eventos = await (await fetch(BASE + 'eventos.json', { cache: 'no-store' })).json(); }
    catch (e) { console.error('No se pudo cargar eventos.json', e); DATA.eventos = []; }
    recalcular(); listo = true; Object.keys(DRAWS).forEach(correr);
    let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => ['hist_indice', 'hist_usuarios', 'hist_costo'].forEach(correr), 200); });
    // Recalcula el índice cada 10 minutos (la caída gaussiana depende de la hora)
    setInterval(() => { recalcular(); ['termo', 'termo_usuarios', 'termo_costo'].forEach(correr); }, 600000);
  };
  // En la portada este script se carga tarde (al llegar a la sección), con la página ya lista
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', iniciar);
  else setTimeout(iniciar, 0);
})();

/* ---------- Idioma: lo indica <html lang> de cada página (es, en o pt) ---------- */
const IDIOMA = (document.documentElement.lang || 'es').slice(0, 2);
const LOCALE = { en: 'en-US', pt: 'pt-BR' }[IDIOMA] || 'es-AR';
const TXT = {
  en: {
    'Ataque': 'Attack', 'Falla': 'Failure', 'Sin datos': 'No data', 'Último valor: ': 'Latest value: ',
    'Último incidente: ': 'Latest incident: ', ' incidentes sumados': ' incidents combined', ' M de usuarios': ' M users',
    'Muy bajo': 'Very low', 'Bajo': 'Low', 'Moderado': 'Moderate', 'Alto': 'High', 'Muy alto': 'Very high',
    ' del promedio': ' of the average', 'el promedio': 'the average', ' sobre el promedio': ' above the average',
    'menos de ': 'less than ', 'más de ': 'more than ', ' a ': ' to ',
    'CyberShock Index: se calcula en base a:': 'CyberShock Index is calculated from:',
    'Criticidad': 'Criticality', 'servicios esenciales afectados': 'essential services affected',
    'Simultaneidad': 'Simultaneity', 'sistemas caídos juntos': 'systems down at the same time',
    'Duración': 'Duration', 'horas de afectación': 'hours of disruption', 'Malicia': 'Malice', 'intención de daño': 'intent to cause harm',
    'Usuarios': 'Users', 'cantidad de afectados': 'number of people affected', 'Costo': 'Cost', 'pérdidas económicas estimadas': 'estimated economic losses',
    'Millones de usuarios afectados': 'Millions of users affected',
    'Índice de costo en veces respecto al promedio, que es de: ': 'Cost index in multiples of the average, which is: ', ' U$S/día': ' US$/day',
    'Incidentes': 'Incidents', 'Solo contorno: cifra estimada': 'Outline only: estimated figure', 'Densidad': 'Density',
    'Rueda del mouse: zoom en el tiempo · arrastrar: desplazar · doble clic: volver a ver todo': 'Mouse wheel: zoom in time · drag: pan · double-click: show everything',
    'Índice': 'Index', 'índice por día': 'index per day', 'Densidad de incidentes': 'Incident density',
    'Millones de usuarios (escala log)': 'Millions of users (log scale)', 'M usuarios por día': 'M users per day',
    'U$M (escala log)': 'US$M (log scale)', 'U$M por día': 'US$M per day', ' U$M': ' US$M', ' U$S': ' US$',
    'ULTIMA!ACTUALIZACION!!': 'LAST!UPDATE!!'
  },
  pt: {
    'Ataque': 'Ataque', 'Falla': 'Falha', 'Sin datos': 'Sem dados', 'Último valor: ': 'Último valor: ',
    'Último incidente: ': 'Último incidente: ', ' incidentes sumados': ' incidentes somados', ' M de usuarios': ' M de usuários',
    'Muy bajo': 'Muito baixo', 'Bajo': 'Baixo', 'Moderado': 'Moderado', 'Alto': 'Alto', 'Muy alto': 'Muito alto',
    ' del promedio': ' da média', 'el promedio': 'a média', ' sobre el promedio': ' acima da média',
    'menos de ': 'menos de ', 'más de ': 'mais de ', ' a ': ' a ',
    'CyberShock Index: se calcula en base a:': 'O CyberShock Index é calculado com base em:',
    'Criticidad': 'Criticidade', 'servicios esenciales afectados': 'serviços essenciais afetados',
    'Simultaneidad': 'Simultaneidade', 'sistemas caídos juntos': 'sistemas fora do ar ao mesmo tempo',
    'Duración': 'Duração', 'horas de afectación': 'horas de afetação', 'Malicia': 'Malícia', 'intención de daño': 'intenção de causar dano',
    'Usuarios': 'Usuários', 'cantidad de afectados': 'quantidade de afetados', 'Costo': 'Custo', 'pérdidas económicas estimadas': 'perdas econômicas estimadas',
    'Millones de usuarios afectados': 'Milhões de usuários afetados',
    'Índice de costo en veces respecto al promedio, que es de: ': 'Índice de custo em vezes em relação à média, que é de: ', ' U$S/día': ' US$/dia',
    'Incidentes': 'Incidentes', 'Solo contorno: cifra estimada': 'Só contorno: valor estimado', 'Densidad': 'Densidade',
    'Rueda del mouse: zoom en el tiempo · arrastrar: desplazar · doble clic: volver a ver todo': 'Roda do mouse: zoom no tempo · arrastar: deslocar · clique duplo: ver tudo de novo',
    'Índice': 'Índice', 'índice por día': 'índice por dia', 'Densidad de incidentes': 'Densidade de incidentes',
    'Millones de usuarios (escala log)': 'Milhões de usuários (escala log)', 'M usuarios por día': 'M usuários por dia',
    'U$M (escala log)': 'US$M (escala log)', 'U$M por día': 'US$M por dia', ' U$M': ' US$M', ' U$S': ' US$',
    'ULTIMA!ACTUALIZACION!!': 'ULTIMA!ATUALIZACAO!!'
  }
}[IDIOMA] || {};
const tx = (s) => TXT[s] || s;
// Cifras escritas a mano con formato castellano (coma decimal, punto de miles): en inglés se invierten
const nloc = (s) => IDIOMA === 'en' ? s.replace(/[.,]/g, (c) => c === '.' ? ',' : '.') : s;
// Meses de las etiquetas del JSON ("03 Ene 2021") en el idioma de la página
const MESES_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MESES_ETQ = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  pt: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'] }[IDIOMA];
const etiquetaLoc = (s) => !MESES_ETQ || !s ? s : s.replace(/\b(Ene|Feb|Mar|Abr|May|Jun|Jul|Ago|Sep|Oct|Nov|Dic)\b/, (m) => MESES_ETQ[MESES_ES.indexOf(m)]);

/* ---------- Cálculos ---------- */
dash.calc('temperaturas', {
  inputs: ['eventos'],
  fn: (eventos) => eventos.map((e) => {
    const c = +e.criticidad, s = +e.simultaneidad, n = +e.usuarios;
    // Duración: horas de afectación a 0-100 en escala logarítmica (2 h = 14, 1 día = 42, 1 semana = 67, 1 mes = 86, 90 días o más = 100)
    const d = e.horas != null ? Math.min(100, Math.round(100 * Math.log10(+e.horas + 1) / Math.log10(2161))) : +e.duracion;
    // Malicia: valor fijo 10 para fallas atribuidas a una causa interna (no se puede descartar un ataque)
    const m = (e.origen || 'Ataque') === 'Falla' ? 10 : +e.malicia;
    // Usuarios afectados a puntaje 0-100 en escala logarítmica: 1.000 = 0, 1 millón = 50, 1.000 millones = 100
    const u = Math.round(Math.min(100, Math.max(0, (Math.log10(n) - 3) / 6 * 100)));
    // Costo a puntaje 0-100 en escala logarítmica: 1 M U$S = 0, 100 M U$S = 50, 10.000 M U$S o más = 100
    const k = TJ.puntajeCosto(e.costo_musd);
    return {
      id: e.id, fecha: e.fecha, etiqueta: etiquetaLoc(e.etiqueta), evento: e['evento_' + IDIOMA] || e.evento, origen: e.origen || 'Ataque',
      criticidad: c, simultaneidad: s, duracion: d, horas: e.horas, horas_base: e.horas_base, malicia: m,
      usuarios: n, usuarios_base: e.usuarios_base, puntaje_usuarios: u, puntaje_costo: k,
      temperatura: TJ.indice(c, s, d, m, u, k),
      fuente: e.fuente,
      costo: e.costo_musd == null ? null : +e.costo_musd, costo_base: e.costo_base || 'estimado', costo_fuente: e.costo_fuente || ''
    };
  }).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
});

// Suavizado gaussiano (σ = 7 días) de una serie diaria
const suavizar = (temperaturas, campos) => {
  if (!temperaturas.length) return [];
  const mapas = campos.map(() => new Map());
  temperaturas.forEach((t) => campos.forEach(([, f], i) => mapas[i].set(t.fecha, (mapas[i].get(t.fecha) || 0) + (f(t) || 0))));
  const ini = Date.parse(temperaturas[0].fecha.slice(0, 4) + '-01-01T00:00:00Z');
  const fin = Date.parse(temperaturas[temperaturas.length - 1].fecha + 'T00:00:00Z');
  const dias = [];
  for (let ms = ini; ms <= fin; ms += 864e5) { const f = new Date(ms).toISOString().slice(0, 10); dias.push({ fecha: f, vals: mapas.map((mp) => mp.get(f) || 0) }); }
  const S = 7, R = 4 * S, K = [];
  for (let k = -R; k <= R; k++) K.push(Math.exp(-(k * k) / (2 * S * S)) / (S * Math.sqrt(2 * Math.PI)));
  return dias.map((d, i) => {
    const out = { fecha: d.fecha };
    campos.forEach(([nombre], c) => {
      let s = 0;
      for (let k = -R; k <= R; k++) { const j = i + k; if (j >= 0 && j < dias.length) s += dias[j].vals[c] * K[k + R]; }
      out[nombre] = Math.round(s * 100) / 100;
    });
    return out;
  });
};

dash.calc('densidades', {
  inputs: ['temperaturas'],
  fn: (t) => suavizar(t, [['indice', (r) => r.temperatura], ['usuarios', (r) => r.usuarios / 1e6], ['costo', (r) => r.costo]])
});

// Eventos de los 7 días que terminan en el último evento (para marcar el más alto en el gráfico)
dash.calc('ventana', {
  inputs: ['temperaturas'],
  fn: (t) => {
    if (!t.length) return [];
    const fin = t[t.length - 1].fecha;
    const ini = new Date(Date.parse(fin + 'T00:00:00Z') - 6 * 864e5).toISOString().slice(0, 10);
    return t.filter((r) => r.fecha >= ini && r.fecha <= fin).sort((a, b) => b.temperatura - a.temperatura);
  }
});

// Día vigente del índice: último día con incidentes, variables sumadas (tope 100), que baja con la campana de Gauss
dash.calc('vigente', {
  inputs: ['temperaturas'],
  fn: (temperaturas) => {
    const now = Date.now();
    const pasados = temperaturas.filter((t) => Date.parse(t.fecha + 'T00:00:00Z') <= now);
    if (!pasados.length) return null;
    const ult = pasados[pasados.length - 1].fecha;
    const del = pasados.filter((r) => r.fecha === ult);
    const sum = (k) => Math.min(100, del.reduce((a, r) => a + r[k], 0));
    const c = sum('criticidad'), s = sum('simultaneidad'), d = sum('duracion'), m = sum('malicia');
    const n = del.reduce((a, r) => a + r.usuarios, 0);
    const u = Math.round(Math.min(100, Math.max(0, (Math.log10(n) - 3) / 6 * 100)));
    const costoDia = del.reduce((a, r) => a + (r.costo || 0), 0);
    const k = TJ.puntajeCosto(costoDia);
    const original = TJ.indice(c, s, d, m, u, k);
    return { etiqueta: del[0].etiqueta, evento: del.map((r) => r.evento).join(' + '), eventos: del.length, original, c, s, d, m, u, k, t: Date.parse(ult + 'T00:00:00Z'),
      usuariosM: n / 1e6, costo: del.reduce((a, r) => a + (r.costo || 0), 0), costoEst: del.some((r) => r.costo_base !== 'reportado') };
  }
});

dash.calc('por_anio', {
  inputs: ['temperaturas'],
  fn: (temperaturas) => {
    const grupos = {};
    temperaturas.forEach((t) => { const a = t.fecha.slice(0, 4); (grupos[a] = grupos[a] || []).push(t); });
    return Object.keys(grupos).sort().reverse().map((anio) => {
      const g = grupos[anio];
      const peor = g.reduce((a, b) => (b.temperatura > a.temperatura ? b : a));
      return {
        anio, eventos: g.length, maximo: peor.temperatura,
        promedio: Math.round(g.reduce((s, t) => s + t.temperatura, 0) / g.length * 10) / 10,
        costo: Math.round(g.reduce((s, t) => s + (t.costo || 0), 0)), peor: peor.evento
      };
    });
  }
});

/* ---------- Utilidades ---------- */
const TJ = window.TJ = {
  anio: '',
  puntajeCosto: (musd) => (musd == null || +musd <= 0) ? 0 : Math.round(Math.min(100, Math.max(0, Math.log10(+musd) / 4 * 100))),
  // Suma ponderada de las 6 variables (0-100), elevada a 0,85 para separar más los incidentes graves
  indice: (c, s, d, m, u, k) => Math.round(100 * Math.pow((0.30 * c + 0.28 * s + 0.12 * d + 0.08 * m + 0.10 * u + 0.12 * k) / 100, 0.85) * 10) / 10,
  SIGMA: 7,
  niveles: [
    { min: 0, max: 35, nombre: 'Normal', color: '#3B7DD8' },
    { min: 35, max: 50, nombre: 'Vigilancia', color: '#3E9B5F' },
    { min: 50, max: 65, nombre: 'Elevado', color: '#D9A92E' },
    { min: 65, max: 80, nombre: 'Grave', color: '#E07B39' },
    { min: 80, max: 100.01, nombre: 'Máximo', color: '#C8423B' }
  ],
  nivel(t) { return this.niveles.find((n) => t >= n.min && t < n.max) || this.niveles[4]; },
  fmt: (v) => v.toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  num: (v) => v.toLocaleString(LOCALE, { maximumFractionDigits: v < 0.01 ? 3 : v < 1 ? 2 : v < 10 ? 1 : 0 }),
  costo(v) {
    if (v == null) return '—';
    return v >= 1000 ? 'US$ ' + (v / 1000).toLocaleString(LOCALE, { maximumFractionDigits: 1 }) + ' mil M' : 'US$ ' + v.toLocaleString(LOCALE, { maximumFractionDigits: v < 10 ? 1 : 0 }) + ' M';
  },
  parse: d3.utcParse('%Y-%m-%d'),
  meses: { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] }[IDIOMA] ||
    ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  // Índice acumulado en un instante: combina los incidentes de los últimos 12 días, cada uno pesado
  // por una campana de Gauss (σ = 3 días). Criticidad, simultaneidad, duración y malicia se combinan
  // como 100·(1 − Π(1 − peso·valor/100)); usuarios y costo se suman con el mismo peso.
  SIGMA_AC: 3, VENTANA_AC: 12,
  acumulado(temps, now) {
    if (!temps || !temps.length) return null;
    const S = this.SIGMA_AC, V = this.VENTANA_AC, p = [1, 1, 1, 1];
    let n = 0, k = 0, hay = false;
    for (const r of temps) {
      const dd = (now - Date.parse(r.fecha + 'T00:00:00Z')) / 864e5;
      if (dd < 0 || dd > V) continue;
      const w = Math.exp(-(dd * dd) / (2 * S * S)); hay = true;
      [r.criticidad, r.simultaneidad, r.duracion, r.malicia].forEach((v, i) => { p[i] *= 1 - w * v / 100; });
      n += w * r.usuarios; k += w * (r.costo || 0);
    }
    if (!hay) return 0;
    const [c, s, d, m] = p.map((q) => 100 * (1 - q));
    const u = n > 0 ? Math.min(100, Math.max(0, (Math.log10(n) - 3) / 6 * 100)) : 0;
    return Math.round(this.indice(c, s, d, m, u, this.puntajeCosto(k)) * 10) / 10;
  },
  // Valor del índice en un instante: afectación del día vigente × campana de Gauss
  indiceEn(vg, now) { if (!vg) return null; const dd = Math.max(0, (now - vg.t) / 864e5); return vg.original * Math.exp(-(dd * dd) / (2 * this.SIGMA * this.SIGMA)); }
};

// Nombres de los niveles en inglés y portugués
(() => {
  const lang = IDIOMA;
  const nombres = {
    en: ['Normal', 'Watch', 'Elevated', 'Severe', 'Maximum'],
    pt: ['Normal', 'Vigilância', 'Elevado', 'Grave', 'Máximo']
  }[lang];
  if (nombres) TJ.niveles.forEach((nv, i) => { nv.nombre = nombres[i]; });
})();

// Tooltip flotante único
TJ.tip = (() => {
  let div;
  const el = () => { if (!div) { div = document.createElement('div'); div.className = 'tj-tip'; div.hidden = true; document.body.append(div); } return div; };
  return {
    show(nodos, x, y) {
      const d = el(); d.replaceChildren(...nodos); d.hidden = false;
      const w = d.offsetWidth, h = d.offsetHeight;
      let l = x + 14, t = y + 14;
      if (l + w > window.innerWidth - 8) l = x - w - 14;
      if (t + h > window.innerHeight - 8) t = y - h - 14;
      d.style.left = Math.max(4, l) + 'px'; d.style.top = Math.max(4, t) + 'px';
    },
    hide() { if (div) div.hidden = true; }
  };
})();
TJ.linea = (txt, cls, tag = 'div') => { const d = document.createElement(tag); if (cls) d.className = cls; d.textContent = txt; return d; };
TJ.hover = (el, contenido) => {
  el.addEventListener('pointermove', (ev) => TJ.tip.show(contenido(), ev.clientX, ev.clientY));
  el.addEventListener('pointerleave', () => TJ.tip.hide());
};

/* ---------- Reloj del encabezado (display de 7 segmentos) ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const f = document.getElementById('reloj-fecha'), h = document.getElementById('reloj-hora');
  if (!f || !h) return;
  const p = (n) => String(n).padStart(2, '0');
  const tick = () => { const d = new Date(); f.textContent = `${p(d.getDate())}-${p(d.getMonth() + 1)}-${d.getFullYear()}`; h.textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
  tick(); setInterval(tick, 1000);
});

/* ---------- Medidores ---------- */
// Medidor genérico. o: { id, frac(v)→0..1, ticks:[{f, txt}], menores:[f], tramos:[{a,b,color}], valor(now), original, fmt(v), big: elemento, alPintar(v) }
TJ.medidor = (el, o) => {
  el.replaceChildren();
  const v = o.valor(Date.now());
  const R = 100, pad = o.pad || 0, W = 280 + 2 * pad, cx = W / 2, cy = R + 30 + (o.padTop || 0), H = cy + R * 0.5 + 28;
  const A0 = -2 * Math.PI / 3, A1 = 2 * Math.PI / 3;
  const ang = (val) => A0 + (A1 - A0) * Math.min(1, Math.max(0, o.frac(val)));
  const angF = (f) => A0 + (A1 - A0) * f;
  const pt = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', '100%').attr('role', 'img');
  const fid = o.id + '-glow';
  const f = svg.append('defs').append('filter').attr('id', fid).attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
  f.append('feGaussianBlur').attr('stdDeviation', 3.5).attr('result', 'b');
  const fm = f.append('feMerge'); fm.append('feMergeNode').attr('in', 'b'); fm.append('feMergeNode').attr('in', 'SourceGraphic');
  const g = svg.append('g').attr('transform', `translate(${cx},${cy})`);
  const arc = d3.arc().innerRadius(R - 12).outerRadius(R).cornerRadius(2);
  const gap = 0.025, n = o.tramos.length;
  const tramo = (tr, i) => [angF(tr.a) + (i ? gap / 2 : 0), angF(tr.b) - (i < n - 1 ? gap / 2 : 0)];
  o.tramos.forEach((tr, i) => { const [s, e] = tramo(tr, i); g.append('path').attr('d', arc({ startAngle: s, endAngle: e })).attr('fill', tr.color).attr('fill-opacity', 0.2); });
  const fills = o.tramos.map((tr) => g.append('path').attr('fill', tr.color).attr('filter', `url(#${fid})`));
  (o.menores || []).forEach((fr) => {
    const a = angF(fr), [x1, y1] = pt(a, R + 5), [x2, y2] = pt(a, R + 9);
    g.append('line').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2).attr('stroke', '#363a43');
  });
  o.ticks.forEach((tk) => {
    const a = angF(tk.f), [x1, y1] = pt(a, R + 5), [x2, y2] = pt(a, R + 13), [tx, ty] = pt(a, o.anclaLateral ? R + 17 : R + 25);
    const anc = !o.anclaLateral || Math.abs(tx) < 8 ? 'middle' : tx > 0 ? 'start' : 'end';
    g.append('line').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2).attr('stroke', '#6c717c').attr('stroke-width', 1.5);
    g.append('text').attr('x', tx).attr('y', ty + 4 - (o.anclaLateral && anc === 'middle' ? 6 : 0)).attr('text-anchor', anc).attr('font-size', (o.tickSize || 10) * (tk.chico ? 0.85 : 1)).attr('fill', '#8b909b').text(tk.txt);
  });
  // Marca del cero: corte negro en el arco, marca larga y recta vertical punteada
  if (o.cero != null) {
    const a = angF(o.cero), [c1x, c1y] = pt(a, R - 14), [c2x, c2y] = pt(a, R + 2), [t1x, t1y] = pt(a, R + 4), [t2x, t2y] = pt(a, R + 16), [v1x, v1y] = pt(a, 12), [v2x, v2y] = pt(a, R - 16);
    g.append('line').attr('x1', v1x).attr('y1', v1y).attr('x2', v2x).attr('y2', v2y).attr('stroke', '#8b909b').attr('stroke-width', 1).attr('stroke-dasharray', '3 3').attr('opacity', 0.6);
    g.append('line').attr('class', 'tj-cero').attr('x1', t1x).attr('y1', t1y).attr('x2', t2x).attr('y2', t2y).attr('stroke', '#e5e7eb').attr('stroke-width', 2);
    o._cero = [c1x, c1y, c2x, c2y];
  }
  const tramoDe = (val) => { const fr = o.frac(val); return o.tramos.find((t) => fr < t.b) || o.tramos[n - 1]; };
  const colorDe = (val) => tramoDe(val).color;
  // Placa con el nombre del nivel, dentro del medidor y debajo del eje
  const fs = o.placaSize || 11, ph = fs * 2, py0 = 34;
  const placa = g.append('g').attr('class', 'tj-placa').attr('transform', `translate(0,${py0})`).style('cursor', 'help');
  const pRect = placa.append('rect').attr('y', 0).attr('height', ph).attr('rx', ph / 2).attr('stroke-width', 1);
  const pDot = placa.append('circle').attr('class', 'tj-placa-dot').attr('cy', ph / 2).attr('r', fs * 0.28);
  const pTxt = placa.append('text').attr('y', ph / 2).attr('dy', '0.36em').attr('font-size', fs).attr('font-weight', 700)
    .attr('font-family', 'Rajdhani, system-ui, sans-serif').attr('letter-spacing', fs * 0.14);
  const placaNivel = (val) => {
    const tr = tramoDe(val), nom = (tr.nombre || '').toUpperCase();
    if (pTxt.text() !== nom) {
      pTxt.text(nom);
      const tw = pTxt.node().getComputedTextLength() || nom.length * fs * 0.62, w = tw + fs * 3.2;
      pRect.attr('x', -w / 2).attr('width', w); pDot.attr('cx', -w / 2 + fs * 1.1); pTxt.attr('x', -w / 2 + fs * 1.9);
    }
    pRect.attr('fill', tr.color).attr('fill-opacity', 0.14).attr('stroke', tr.color);
    pDot.attr('fill', tr.color); pTxt.attr('fill', tr.color);
  };
  // Tooltip de la placa: código de colores con los rangos de este medidor
  TJ.hover(placa.node(), () => o.tramos.map((t, i) => ({ t, i })).reverse().map(({ t, i }) => {
    const r = document.createElement('div'); r.className = 'cod';
    const sw = document.createElement('i'); sw.style.background = t.color;
    r.append(sw, TJ.linea(t.nombre, '', 'b'), TJ.linea(o.rango(i), '', 'span')); return r;
  }));
  if (o._cero) { const [a1, b1, a2, b2] = o._cero; g.append('line').attr('x1', a1).attr('y1', b1).attr('x2', a2).attr('y2', b2).attr('stroke', '#0d0e12').attr('stroke-width', 3); }
  const aguja = g.append('line').attr('x1', 0).attr('y1', 0).attr('stroke-width', 2).attr('stroke-linecap', 'round');
  const punta = g.append('circle').attr('r', 5).attr('fill', '#fff').attr('stroke-width', 2.5).attr('filter', `url(#${fid})`);
  const eje = g.append('circle').attr('r', 8).attr('fill', '#0d0e12').attr('stroke-width', 2.5);
  const ejeC = g.append('circle').attr('r', 2.5);
  // Aguja fantasma, encima de la aguja real: valor del último día con incidentes, al ocurrir
  if (o.original != null) {
    const a = ang(o.original), [sx, sy] = pt(a, 11), [gx, gy] = pt(a, R - 38), [hx, hy] = pt(a, R - 6);
    const gf = g.append('g').attr('class', 'tj-fantasma').style('pointer-events', 'none');
    gf.append('line').attr('x1', sx).attr('y1', sy).attr('x2', gx).attr('y2', gy)
      .attr('stroke', '#fff').attr('stroke-width', 1.6).attr('stroke-dasharray', '4 3').attr('stroke-linecap', 'round').attr('opacity', 0.6);
    gf.append('circle').attr('cx', hx).attr('cy', hy).attr('r', 4).attr('fill', 'none').attr('stroke', '#fff').attr('stroke-width', 1.5).attr('opacity', 0.75);
    // Marca triangular en el borde exterior del arco
    const [m1x, m1y] = pt(a, R + 1), [m2x, m2y] = pt(a - 0.055, R + 10), [m3x, m3y] = pt(a + 0.055, R + 10);
    gf.append('path').attr('d', `M${m1x},${m1y}L${m2x},${m2y}L${m3x},${m3y}Z`).attr('fill', '#fff').attr('opacity', 0.9);
  }
  const pintar = (val, texto) => {
    const a = ang(val);
    o.tramos.forEach((tr, i) => {
      const [s, e] = tramo(tr, i), fin = Math.min(e, a);
      fills[i].attr('d', fin > s ? arc({ startAngle: s, endAngle: fin }) : null);
    });
    const [nx, ny] = pt(a, R - 38), [px, py] = pt(a, R - 6);
    aguja.attr('x2', nx).attr('y2', ny); punta.attr('cx', px).attr('cy', py);
    const c = val == null ? '#6c717c' : colorDe(val);
    [aguja, punta, eje].forEach((s) => s.attr('stroke', c)); ejeC.attr('fill', c);
    if (val != null) placaNivel(val);
    if (texto && o.big) { o.big.textContent = val == null ? '—' : o.fmt(val); o.big.style.color = c; o.big.style.textShadow = '0 0 22px ' + c; if (o.alPintar) o.alPintar(val); }
  };
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if (motion && v != null && !el.dataset.played) {
    el.dataset.played = '1';
    const piso = o.minimo != null ? o.minimo : 0;
    pintar(piso, false); if (o.big) { o.big.textContent = o.fmt(v); }
    svg.transition().duration(1600).ease(d3.easeCubicOut)
      .tween('aguja', () => (k) => pintar(o.interp ? o.interp(piso, v, k) : piso + (v - piso) * k, false))
      .on('end', () => pintar(o.valor(Date.now()), true));
  } else pintar(v, true);
  // Baja en vivo con la campana de Gauss mientras no haya incidentes nuevos
  if (el._tjTimer) clearInterval(el._tjTimer);
  const t0 = Date.now();
  el._tjTimer = setInterval(() => { if (Date.now() - t0 > 1700) pintar(o.valor(Date.now()), true); }, 1000);
  if (!el._tip && o.tip) {
    el._tip = true;
    el.addEventListener('pointermove', (ev) => { if (!ev.target.closest('.tj-placa')) TJ.tip.show(o.tip(), ev.clientX, ev.clientY); });
    el.addEventListener('pointerleave', () => TJ.tip.hide());
  }
};

const gauss = (vg, base, now) => { if (!vg) return null; const dd = Math.max(0, (now - vg.t) / 864e5); return base * Math.exp(-(dd * dd) / (2 * TJ.SIGMA * TJ.SIGMA)); };
const haceDias = (w) => {
  const d = Math.floor((Date.now() - w.t) / 864e5);
  if (IDIOMA === 'en') return d <= 0 ? 'today' : d === 1 ? '1 day ago' : d + ' days ago';
  if (IDIOMA === 'pt') return d <= 0 ? 'hoje' : d === 1 ? 'há 1 dia' : 'há ' + d + ' dias';
  return d <= 0 ? 'hoy' : d === 1 ? 'hace 1 día' : 'hace ' + d + ' días';
};
const lineaMarca = (w) => TJ.linea(tx('Último incidente: ') + w.etiqueta + (w.eventos > 1 ? ' (' + w.eventos + tx(' incidentes sumados') + '): ' : ', ') + w.evento);
const colores = TJ.niveles.map((nv) => nv.color);
// Escala logarítmica del medidor
const escalaLog = (lo, hi, etiqueta) => {
  const L = Math.log10(lo), Hh = Math.log10(hi);
  const frac = (v) => v == null || v <= 0 ? 0 : (Math.log10(v) - L) / (Hh - L);
  const ticks = [], menores = [];
  for (let p = L; p <= Hh + 1e-9; p++) {
    ticks.push({ f: (p - L) / (Hh - L), txt: etiqueta(Math.pow(10, p)) });
    if (p < Hh) [2, 5].forEach((k) => menores.push((p + Math.log10(k) - L) / (Hh - L)));
  }
  const tramos = colores.map((c, i) => ({ a: i / 5, b: (i + 1) / 5, color: c, nombre: TJ.niveles[i].nombre }));
  const corte = (i) => etiqueta(Math.pow(10, L + (Hh - L) * i / 5));
  const rango = (i) => i === 0 ? '< ' + corte(1) : i === 4 ? '≥ ' + corte(4) : corte(i) + '–' + corte(i + 1);
  // Interpolación de la animación en escala log
  const interp = (a, b, k) => Math.pow(10, Math.log10(Math.max(a, lo)) + (Math.log10(Math.max(b, lo)) - Math.log10(Math.max(a, lo))) * k);
  return { frac, ticks, menores, tramos, interp, minimo: lo, rango };
};

// Índice (central)
dash.draw('termo', (el) => {
  const vg = dash.data('vigente').data;
  const tt = dash.data('temperaturas'), temps = tt.status === 'ok' ? tt.data : [];
  const ticks = [], menores = [];
  for (let t = 0; t <= 100; t += 5) (t % 20 === 0 ? ticks.push({ f: t / 100, txt: String(t) }) : menores.push(t / 100));
  TJ.medidor(el, {
    id: 'mi', frac: (v) => (v || 0) / 100, ticks, menores,
    tramos: TJ.niveles.map((nv) => ({ a: nv.min / 100, b: Math.min(nv.max, 100) / 100, color: nv.color, nombre: nv.nombre })),
    rango: (i) => { const nv = TJ.niveles[i]; return nv.max > 100 ? '≥ ' + nv.min : nv.min === 0 ? '< ' + nv.max : nv.min + '–' + nv.max; },
    valor: (now) => TJ.acumulado(temps, now), original: vg ? vg.original : null,
    fmt: TJ.fmt, big: document.getElementById('valor-indice'),
    tip: () => vg ? [lineaMarca(vg), TJ.linea(tx('Último valor: ') + TJ.fmt(vg.original) + ' · ' + haceDias(vg), 'm')] : [TJ.linea(tx('Sin datos'))]
  });
});

// Usuarios afectados (izquierda), en millones, escala log de 1.000 personas a 1.000 millones
dash.draw('termo_usuarios', (el) => {
  const vg = dash.data('vigente').data;
  const fmtM = (v) => v < 0.01 ? nloc('<0,01') : TJ.num(v);
  TJ.medidor(el, {
    id: 'mu', ...escalaLog(0.01, 1000, (v) => TJ.num(v)), tickSize: 11, placaSize: 13,
    valor: (now) => gauss(vg, vg ? vg.usuariosM : 0, now), original: vg ? vg.usuariosM : null,
    fmt: fmtM, big: document.getElementById('valor-usuarios'),
    tip: () => vg ? [lineaMarca(vg),
      TJ.linea(tx('Último valor: ') + fmtM(vg.usuariosM) + tx(' M de usuarios') + ' · ' + haceDias(vg), 'm')] : [TJ.linea(tx('Sin datos'))]
  });
});

// Costo (derecha): costo diario suavizado (campana de Gauss completa, σ = 7 días) respecto de su promedio histórico.
// Escala no lineal con el promedio en el centro: izquierda log10 de −7 a 0, derecha log10 de 0 a +2.
TJ.costoRel = (temperaturas) => {
  const DIA = 864e5, S = TJ.SIGMA, K = S * Math.sqrt(2 * Math.PI);
  const pts = temperaturas.filter((r) => r.costo > 0).map((r) => [Date.parse(r.fecha + 'T00:00:00Z') / DIA, r.costo]);
  if (!pts.length) return null;
  const s = (d) => pts.reduce((a, [t, v]) => a + v * Math.exp(-((d - t) ** 2) / (2 * S * S)), 0) / K;
  const ini = Date.parse(temperaturas[0].fecha.slice(0, 4) + '-01-01T00:00:00Z') / DIA, hoy = Math.floor(Date.now() / DIA);
  let suma = 0; for (let d = ini; d <= hoy; d++) suma += s(d);
  const prom = suma / (hoy - ini + 1);
  return { prom, en: (now) => { const c = s(now / DIA); return { costo: c, log: Math.log10(Math.max(c, 1e-12) / prom) }; } };
};
dash.draw('termo_costo', (el) => {
  const t = dash.data('temperaturas'); if (t.status !== 'ok') return;
  const vg = dash.data('vigente').data;
  const cr = TJ.costoRel(t.data);
  const LO = -7, HI = 2;
  const frac = (v) => v == null ? 0 : v < 0 ? 0.5 * (Math.max(v, LO) - LO) / -LO : 0.5 + 0.5 * Math.min(v, HI) / HI;
  const CT = [-7, -5, -3, -1, 1, 2], noms = ['Muy bajo', 'Bajo', 'Moderado', 'Alto', 'Muy alto'].map(tx);
  const tramos = noms.map((nom, i) => ({ a: frac(CT[i]), b: frac(CT[i + 1]), color: TJ.niveles[i].color, nombre: nom }));
  const delProm = { '-7': nloc('0,00001 %'), '-5': nloc('0,001 %'), '-3': nloc('0,1 %'), '-1': '10 %' };
  const sobre = (v) => '+' + TJ.num(Math.round((Math.pow(10, v) - 1) * 100)) + ' %';
  const rango = (i) => {
    const lab = (v) => v < 0 ? delProm[v] + tx(' del promedio') : (v === 0 ? tx('el promedio') : sobre(v) + tx(' sobre el promedio'));
    return i === 0 ? tx('menos de ') + lab(-5) : i === 4 ? tx('más de ') + lab(1) : lab(CT[i]) + tx(' a ') + lab(CT[i + 1]);
  };
  const ticks = [-7, -5, -3, -1].map((v) => ({ f: frac(v), txt: delProm[v] }))
    .concat([{ f: 0.5, txt: '0 %' }, { f: frac(1), txt: '+900 %' }, { f: frac(2), txt: nloc('+9.900 %') }]);
  const intermedios = [[Math.log10(2), '+100 %'], [Math.log10(5), '+400 %'], [1 + Math.log10(2), nloc('+1.900 %')], [1 + Math.log10(5), nloc('+4.900 %')]]
    .map(([v, txt]) => ({ f: frac(v), txt, chico: true }));
  const menores = [-6, -4, -2].map(frac);
  const veces = (v) => {
    const r = Math.pow(10, v), x = r >= 1 ? r : 1 / r;
    return (r >= 1 ? '+' : '−') + (x < 10 ? x.toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : TJ.num(Math.round(x)));
  };
  TJ.medidor(el, {
    id: 'mc', frac, ticks: ticks.concat(intermedios), menores, tramos, rango, tickSize: 13, placaSize: 13, pad: 52, padTop: 12, anclaLateral: true, minimo: LO, cero: 0.5,
    valor: (now) => cr ? cr.en(now).log : null, original: cr && vg && vg.costo > 0 ? Math.log10(vg.costo / cr.prom) : null,
    fmt: veces, big: document.getElementById('valor-costo'),
    tip: () => vg ? [lineaMarca(vg),
      TJ.linea(tx('Último valor: ') + TJ.num(Math.round(vg.costo * 1e6)) + tx(' U$S') + ' · ' + haceDias(vg), 'm')] : [TJ.linea(tx('Sin datos'))]
  });
});

dash.draw('nivel2', (el) => {
  const w = dash.data('temperaturas');
  const v = w.status === 'ok' ? TJ.acumulado(w.data, Date.now()) : null;
  el.textContent = v == null ? '—' : TJ.nivel(v).nombre;
  el.style.color = v == null ? '' : TJ.nivel(v).color;
  if (!el._tip) {
    el._tip = true;
    // Tooltip: código de colores
    TJ.hover(el, () => TJ.niveles.slice().reverse().map((n) => {
      const r = document.createElement('div'); r.className = 'cod';
      const i = document.createElement('i'); i.style.background = n.color;
      const s = document.createElement('span'); s.textContent = n.max > 100 ? '≥ ' + n.min : n.min === 0 ? '< ' + n.max : n.min + '–' + n.max;
      r.append(i, TJ.linea(n.nombre, '', 'b'), s); return r;
    }));
  }
});

// Tooltips de los números grandes de cada medidor
document.addEventListener('DOMContentLoaded', () => {
  const bi = document.getElementById('valor-indice');
  if (bi) TJ.hover(bi, () => [
    TJ.linea(tx('CyberShock Index: se calcula en base a:')),
    ...[['Criticidad', 'servicios esenciales afectados'], ['Simultaneidad', 'sistemas caídos juntos'],
      ['Duración', 'horas de afectación'], ['Malicia', 'intención de daño'], ['Usuarios', 'cantidad de afectados'], ['Costo', 'pérdidas económicas estimadas']]
      .map(([a, b]) => TJ.linea('• ' + tx(a) + ': ' + tx(b), 'm'))
  ]);
  const bu = document.getElementById('valor-usuarios');
  if (bu) TJ.hover(bu, () => [TJ.linea(tx('Millones de usuarios afectados'))]);
  const bc = document.getElementById('valor-costo');
  if (bc) TJ.hover(bc, () => {
    const t = dash.data('temperaturas');
    const cr = t.status === 'ok' ? TJ.costoRel(t.data) : null;
    return [TJ.linea(tx('Índice de costo en veces respecto al promedio, que es de: ') + (cr ? TJ.num(Math.round(cr.prom * 1e6)) : '—') + tx(' U$S/día'))];
  });
});

/* ---------- Gráfico histórico: incidentes + densidad, con zoom sincronizado en el eje X ---------- */
TJ.historico = (el, o) => {
  el.replaceChildren();
  const t = dash.data('temperaturas'), dd = dash.data('densidades');
  if (t.status !== 'ok' || !t.data.length) { el.textContent = '—'; return; }
  const rows = t.data.map((r) => ({ ...r, d: TJ.parse(r.fecha), v: o.valor(r) })).filter((r) => r.v != null && r.v > 0);
  const dens = dd.status === 'ok' ? dd.data.map((r) => ({ d: TJ.parse(r.fecha), fecha: r.fecha, v: r[o.campo] })) : [];
  const W = Math.max(320, el.clientWidth), m = { t: o.log ? 32 : 18, r: 24, l: 54 }, H1 = o.log ? 274 : 260, B1 = 38, H2 = 170, B2 = 38;
  const ini = TJ.parse(rows[0].fecha.slice(0, 4) + '-01-01'), fin = TJ.parse(t.data[t.data.length - 1].fecha.slice(0, 4) + '-12-31');
  const x0 = d3.scaleUtc().domain([ini, fin]).range([m.l, W - m.r]);
  let x = x0;
  const color = (r) => r.origen === 'Falla' ? '#9aa3b2' : '#ff5a4e';
  const est = o.est || (() => false);

  // Escala vertical del panel de incidentes
  let y, yTicks, yFmt;
  if (o.log) {
    const lo = Math.pow(10, Math.floor(Math.log10(d3.min(rows, (r) => r.v)))), hi = Math.pow(10, Math.ceil(Math.log10(d3.max(rows, (r) => r.v))));
    y = d3.scaleLog().domain([lo, hi]).range([H1 - B1, m.t]);
    yTicks = []; for (let p = lo; p <= hi * 1.001; p *= 10) yTicks.push(p);
    yFmt = TJ.num;
  } else {
    y = d3.scaleLinear().domain([30, 100]).range([H1 - B1, m.t]);
    yTicks = [35, 50, 65, 80, 100]; yFmt = (d) => String(d);
  }

  const nuevoSvg = (H, id) => {
    const svg = d3.select(el).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${W} ${H}`);
    const defs = svg.append('defs');
    defs.append('clipPath').attr('id', id).append('rect').attr('x', m.l).attr('y', 0).attr('width', W - m.l - m.r).attr('height', H);
    const glow = defs.append('filter').attr('id', id + '-g').attr('x', '-10%').attr('y', '-30%').attr('width', '120%').attr('height', '160%');
    glow.append('feGaussianBlur').attr('stdDeviation', 3).attr('result', 'b');
    const gm = glow.append('feMerge'); gm.append('feMergeNode').attr('in', 'b'); gm.append('feMergeNode').attr('in', 'SourceGraphic');
    return { svg, defs };
  };
  const ejeY = (svg, esc, ticks, fmt, w) => svg.append('g').attr('transform', `translate(${m.l},0)`)
    .call(d3.axisLeft(esc).tickValues(ticks).tickFormat(fmt).tickSize(-w))
    .call((g) => g.select('.domain').remove()).call((g) => g.selectAll('.tick line').attr('stroke', 'var(--grid)'));
  // Eje X: años con etiqueta, meses como ticks (con nombre cuando el zoom lo permite)
  const ejeX = (gM, gA, esc) => {
    const [a, b] = esc.domain(), span = (b - a) / 864e5;
    if (span <= 75) {
      // Muy ampliado: días como ticks, mes y año como etiqueta principal
      const cada = span > 35 ? 7 : span > 14 ? 2 : 1;
      gM.call(d3.axisBottom(esc).ticks(d3.utcDay.filter((d) => (d.getUTCDate() - 1) % cada === 0)).tickSize(5).tickFormat((d) => String(d.getUTCDate())))
        .call((g) => g.select('.domain').attr('stroke', 'var(--axis)'));
      const ms = d3.utcMonth.range(a, b);
      gA.call(d3.axisBottom(esc).tickValues(ms.length ? ms : [a]).tickSize(22).tickFormat((d) => TJ.meses[d.getUTCMonth()] + ' ' + d.getUTCFullYear()))
        .call((g) => g.select('.domain').remove()).call((g) => g.selectAll('text').attr('font-weight', 600).attr('fill', 'var(--fg)'));
      return;
    }
    const paso = span > 2400 ? 3 : 1;
    gM.call(d3.axisBottom(esc).ticks(d3.utcMonth.every(paso)).tickSize(5)
      .tickFormat((d) => span < 500 ? TJ.meses[d.getUTCMonth()] : ''))
      .call((g) => g.select('.domain').attr('stroke', 'var(--axis)'));
    gA.call(d3.axisBottom(esc).ticks(d3.utcYear.every(1)).tickSize(span < 500 ? 22 : 9).tickFormat(d3.utcFormat('%Y')))
      .call((g) => g.select('.domain').remove()).call((g) => g.selectAll('text').attr('font-weight', 600).attr('fill', 'var(--fg)'));
  };
  const idb = o.id;

  /* Panel 1: incidentes */
  const p1 = nuevoSvg(H1, idb + '-c1');
  const iw = W - m.l - m.r;
  if (!o.log) TJ.niveles.forEach((n) => {
    const lo = Math.max(n.min, 30), hi = Math.min(n.max, 100);
    if (hi > lo) p1.svg.append('rect').attr('x', m.l).attr('width', iw).attr('y', y(hi)).attr('height', y(lo) - y(hi)).attr('fill', n.color).attr('opacity', 0.1);
  });
  ejeY(p1.svg, y, yTicks, yFmt, iw);
  if (o.ejeY) p1.svg.append('text').attr('x', 4).attr('y', 11).attr('font-size', 11).attr('fill', 'var(--fg-muted)').text(o.ejeY);
  const g1 = p1.svg.append('g').attr('clip-path', `url(#${idb}-c1)`);
  const tam = W < 500 ? 46 : 72;
  const simbolo = (r) => r.origen === 'Falla' ? d3.symbol(d3.symbolCircle, tam * 0.8)() : d3.symbol(d3.symbolTriangle, tam)();
  const varas = g1.append('g').selectAll('line').data(rows).join('line')
    .attr('y1', H1 - B1).attr('y2', (r) => y(r.v)).attr('stroke', color).attr('stroke-width', 1).attr('opacity', 0.45);
  const pts = g1.append('g').selectAll('path').data(rows).join('path').attr('d', simbolo)
    .attr('fill', (r) => est(r) ? 'none' : color(r)).attr('stroke', (r) => est(r) ? color(r) : 'var(--panel)').attr('stroke-width', (r) => est(r) ? 1.4 : 1)
    .attr('opacity', 0.9).attr('filter', `url(#${idb}-c1-g)`);
  // Valores escritos junto a los incidentes destacados
  const dest = o.destacados ? o.destacados(rows) : [];
  const anillos = g1.append('g').selectAll('circle').data(dest.filter((r) => r.anillo)).join('circle')
    .attr('r', 8).attr('fill', 'none').attr('stroke', 'var(--fg)').attr('stroke-width', 1.5);
  const etiq = g1.append('g').selectAll('text').data(dest).join('text').attr('font-size', 11).attr('fill', 'var(--fg)')
    .style('font-variant-numeric', 'tabular-nums').text((r) => o.fmtValor(r.v));
  const gM1 = p1.svg.append('g').attr('transform', `translate(0,${H1 - B1})`), gA1 = p1.svg.append('g').attr('transform', `translate(0,${H1 - B1})`);
  const aro = p1.svg.append('circle').attr('r', 8).attr('fill', 'none').attr('stroke', 'var(--fg)').attr('stroke-width', 1.5).style('display', 'none').style('pointer-events', 'none');

  const cap1 = document.createElement('div'); cap1.className = 'tj-cap';
  cap1.append(TJ.linea(tx('Incidentes'), '', 'b'), TJ.linea(tx('Ataque'), 'lg-ataque', 'span'), TJ.linea(tx('Falla'), 'lg-falla', 'span'));
  if (o.est) cap1.append(TJ.linea(tx('Solo contorno: cifra estimada'), 'lg-est', 'span'));
  el.append(cap1);

  /* Panel 2: densidad */
  const p2 = nuevoSvg(H2, idb + '-c2');
  const dMax = Math.max(o.log ? 1 : 5, d3.max(dens, (r) => r.v) || 0);
  const yD = d3.scaleLinear().domain([0, dMax]).nice().range([H2 - B2, 12]);
  const grad = p2.defs.append('linearGradient').attr('id', idb + '-dg').attr('gradientUnits', 'userSpaceOnUse').attr('x1', 0).attr('x2', 0).attr('y1', yD(0)).attr('y2', yD(yD.domain()[1]));
  [['0', '#3B7DD8'], ['0.35', '#3E9B5F'], ['0.6', '#D9A92E'], ['0.8', '#E07B39'], ['1', '#C8423B']].forEach(([of, c]) => grad.append('stop').attr('offset', of).attr('stop-color', c));
  ejeY(p2.svg, yD, yD.ticks(3), TJ.num, iw);
  const g2 = p2.svg.append('g').attr('clip-path', `url(#${idb}-c2)`);
  const area = g2.append('path').datum(dens).attr('fill', `url(#${idb}-dg)`).attr('opacity', 0.28);
  const curva = g2.append('path').datum(dens).attr('fill', 'none').attr('stroke', `url(#${idb}-dg)`).attr('stroke-width', 1.8).attr('stroke-linejoin', 'round').attr('filter', `url(#${idb}-c2-g)`);
  const gM2 = p2.svg.append('g').attr('transform', `translate(0,${H2 - B2})`), gA2 = p2.svg.append('g').attr('transform', `translate(0,${H2 - B2})`);
  const marca = p2.svg.append('line').attr('y1', 12).attr('y2', H2 - B2).attr('stroke', 'var(--fg-muted)').attr('stroke-dasharray', '3 3').style('display', 'none');

  const cap2 = document.createElement('div'); cap2.className = 'tj-cap';
  if (o.densTitulo) cap2.append(TJ.linea(o.densTitulo, '', 'b'));
  else cap2.append(TJ.linea(tx('Densidad'), '', 'b'), TJ.linea(o.densUnidad, '', 'em'));
  el.append(cap2);
  if (!o.densTitulo && !o.sinAyuda) {
    const ayuda = document.createElement('p'); ayuda.className = 'tj-ayuda';
    ayuda.textContent = tx('Rueda del mouse: zoom en el tiempo · arrastrar: desplazar · doble clic: volver a ver todo');
    el.append(ayuda);
  }

  /* Render según el zoom */
  const render = (tr) => {
    x = tr.rescaleX(x0);
    varas.attr('x1', (r) => x(r.d)).attr('x2', (r) => x(r.d));
    pts.attr('transform', (r) => `translate(${x(r.d)},${y(r.v)})`);
    anillos.attr('cx', (r) => x(r.d)).attr('cy', (r) => y(r.v));
    // Etiquetas: hacia la izquierda cerca del borde derecho, y apiladas si se pisan
    const pos = dest.map((r) => ({ r, x: x(r.d), y: y(r.v) - 8 })).sort((a, b) => a.x - b.x);
    pos.forEach((p, i) => {
      p.der = p.x > W - m.r - 50;
      for (let j = 0; j < i; j++) { const q = pos[j]; if (Math.abs(q.x - p.x) < 46 && Math.abs(q.y - p.y) < 12) p.y = q.y - 13; }
    });
    const pm = new Map(pos.map((p) => [p.r.id, p]));
    etiq.attr('x', (r) => pm.get(r.id).der ? x(r.d) - 9 : x(r.d) + 9).attr('y', (r) => pm.get(r.id).y)
      .attr('text-anchor', (r) => pm.get(r.id).der ? 'end' : 'start');
    area.attr('d', d3.area().x((r) => x(r.d)).y0(yD(0)).y1((r) => yD(r.v)));
    curva.attr('d', d3.line().x((r) => x(r.d)).y((r) => yD(r.v)));
    ejeX(gM1, gA1, x); ejeX(gM2, gA2, x);
  };
  let sync = false;
  const zoom = d3.zoom().scaleExtent([1, 90])
    .extent([[m.l, 0], [W - m.r, H1]]).translateExtent([[m.l, -1e6], [W - m.r, 1e6]])
    .on('zoom', function (ev) {
      if (sync) return;
      sync = true;
      [p1.svg, p2.svg].forEach((s) => { if (s.node() !== this) s.call(zoom.transform, ev.transform); });
      sync = false;
      el._t = ev.transform;
      render(ev.transform);
    });
  [p1.svg, p2.svg].forEach((s) => s.call(zoom).on('dblclick.zoom', null)
    .on('dblclick', () => p1.svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity)));
  if (el._t && el._t.k > 1) p1.svg.call(zoom.transform, el._t); else render(d3.zoomIdentity);

  /* Tooltips */
  const svgX = (svg, ev) => d3.pointer(ev, svg.node())[0];
  p1.svg.on('pointermove.tip', (ev) => {
    const px = svgX(p1.svg, ev);
    if (px < m.l || px > W - m.r) { TJ.tip.hide(); aro.style('display', 'none'); return; }
    const r = d3.least(rows, (q) => Math.abs(x(q.d) - px));
    aro.style('display', null).attr('cx', x(r.d)).attr('cy', y(r.v));
    TJ.tip.show(o.tip(r), ev.clientX, ev.clientY);
  }).on('pointerleave.tip', () => { TJ.tip.hide(); aro.style('display', 'none'); });
  const bis = d3.bisector((r) => r.d).center;
  p2.svg.on('pointermove.tip', (ev) => {
    const px = svgX(p2.svg, ev);
    if (px < m.l || px > W - m.r || !dens.length) { TJ.tip.hide(); marca.style('display', 'none'); return; }
    const r = dens[bis(dens, x.invert(px))];
    marca.style('display', null).attr('x1', x(r.d)).attr('x2', x(r.d));
    const [a, mm, dia] = r.fecha.split('-');
    TJ.tip.show([TJ.linea(tx('Densidad') + ': ' + TJ.num(r.v) + ' ' + o.densUnidad, '', 'b'), TJ.linea(`${+dia} ${TJ.meses[+mm - 1]} ${a}`, 'm')], ev.clientX, ev.clientY);
  }).on('pointerleave.tip', () => { TJ.tip.hide(); marca.style('display', 'none'); });
};

const tipIncidente = (r, cab) => [
  TJ.linea(cab, '', 'b'),
  TJ.linea(r.etiqueta + ' · ' + tx(r.origen), 'm'),
  TJ.linea(r.evento),
  TJ.linea(tx('Índice') + ': ' + TJ.fmt(r.temperatura) + ' · ' + TJ.nivel(r.temperatura).nombre, 'm'),
  TJ.linea(tx('Usuarios') + ': ' + (r.usuarios < 1e6 ? '<1' : TJ.num(r.usuarios / 1e6)) + ' M' + (r.usuarios_base === 'estimado' ? ' (est.)' : ''), 'm'),
  TJ.linea(tx('Costo') + ': ' + TJ.num(r.costo) + tx(' U$M') + (r.costo_base === 'reportado' ? '' : ' (est.)'), 'm')
];

dash.draw('hist_indice', (el) => TJ.historico(el, {
  id: 'hi', campo: 'indice', valor: (r) => r.temperatura, fmtValor: TJ.fmt,
  densUnidad: tx('índice por día'), densTitulo: tx('Densidad de incidentes'),
  destacados: (rows) => { const w = dash.data('ventana').data; const r = w && w.length && rows.find((q) => q.id === w[0].id); return r ? [{ ...r, anillo: true }] : []; },
  tip: (r) => tipIncidente(r, TJ.fmt(r.temperatura) + ' · ' + TJ.nivel(r.temperatura).nombre)
}));
dash.draw('hist_usuarios', (el) => TJ.historico(el, {
  id: 'hu', campo: 'usuarios', log: true, valor: (r) => r.usuarios / 1e6, fmtValor: TJ.num, est: (r) => r.usuarios_base === 'estimado',
  ejeY: tx('Millones de usuarios (escala log)'), densUnidad: tx('M usuarios por día'), sinAyuda: true,
  destacados: () => [],
  tip: (r) => tipIncidente(r, (r.usuarios < 1e6 ? '<1' : TJ.num(r.usuarios / 1e6)) + tx(' M de usuarios') + (r.usuarios_base === 'estimado' ? ' (est.)' : ''))
}));
dash.draw('hist_costo', (el) => TJ.historico(el, {
  id: 'hc', campo: 'costo', log: true, valor: (r) => r.costo, fmtValor: TJ.num, est: (r) => r.costo_base !== 'reportado',
  ejeY: tx('U$M (escala log)'), densUnidad: tx('U$M por día'), sinAyuda: true,
  destacados: () => [],
  tip: (r) => tipIncidente(r, TJ.num(r.costo) + tx(' U$M') + (r.costo_base === 'reportado' ? '' : ' (est.)'))
}));

/* ---------- Página de incidentes ---------- */
dash.draw('anios', (tb) => {
  tb.replaceChildren();
  const a = dash.data('por_anio');
  if (a.status !== 'ok') return;
  a.data.forEach((r) => {
    const tr = document.createElement('tr');
    const td = (txt, cls) => { const c = document.createElement('td'); if (cls) c.className = cls; c.textContent = txt; return c; };
    const tdM = document.createElement('td'); tdM.className = 'n';
    const chip = document.createElement('span'); chip.className = 'tj-chip'; chip.style.background = TJ.nivel(r.maximo).color; chip.textContent = TJ.fmt(r.maximo);
    tdM.append(chip);
    tr.append(td(r.anio, 'n'), td(String(r.eventos), 'n'), tdM, td(TJ.fmt(r.promedio), 'n'), td(TJ.num(r.costo), 'n'), td(r.peor));
    tb.append(tr);
  });
});
document.addEventListener('DOMContentLoaded', () => {
  const sel = document.getElementById('filtro-anio');
  if (sel) sel.addEventListener('change', () => { TJ.anio = sel.value; dash.draw('filas'); dash.draw('aviso'); });
});
dash.draw('filas', (tb) => {
  tb.replaceChildren();
  const t = dash.data('temperaturas');
  if (t.status !== 'ok') return;
  const num = (v) => v.toLocaleString(LOCALE, { maximumFractionDigits: v < 10 ? 1 : 0 });
  t.data.filter((r) => !TJ.anio || r.fecha.startsWith(TJ.anio)).reverse().forEach((r) => {
    const tr = document.createElement('tr');
    const td = (txt, cls) => { const c = document.createElement('td'); if (cls) c.className = cls; c.textContent = txt; return c; };
    const cursiva = (txt, e) => { const c = document.createElement('td'); c.className = 'n'; if (e) { const i = document.createElement('i'); i.textContent = txt; c.append(i); } else c.textContent = txt; return c; };
    const tdT = document.createElement('td'); tdT.className = 'n';
    const chip = document.createElement('span'); chip.className = 'tj-chip'; chip.style.background = TJ.nivel(r.temperatura).color; chip.textContent = TJ.fmt(r.temperatura);
    tdT.append(chip);
    const tdF = document.createElement('td'); const a = document.createElement('a');
    a.href = r.fuente; a.target = '_blank'; a.rel = 'noopener'; a.textContent = new URL(r.fuente).hostname.replace(/^www\./, '');
    tdF.append(a);
    const tdO = document.createElement('td');
    tdO.append(TJ.linea(tx(r.origen), 'tj-origen ' + (r.origen === 'Falla' ? 'is-falla' : 'is-ataque'), 'span'));
    let tdC;
    if (r.costo == null) tdC = td('—', 'n');
    else if (r.costo_base === 'reportado' && r.costo_fuente) {
      tdC = document.createElement('td'); tdC.className = 'n';
      const ac = document.createElement('a'); ac.href = r.costo_fuente; ac.target = '_blank'; ac.rel = 'noopener'; ac.textContent = num(r.costo); tdC.append(ac);
    } else tdC = cursiva(num(r.costo), true);
    tr.append(td(r.etiqueta, 'n'), td(r.evento), tdO, cursiva(r.usuarios < 1e6 ? '<1' : num(r.usuarios / 1e6), r.usuarios_base === 'estimado'), tdC, tdT, tdF);
    tb.append(tr);
  });
});

/* ---------- Aviso al pie: cantidad de fuentes usadas en el cálculo ---------- */
dash.draw('aviso', (el) => {
  const d = dash.data('eventos');
  if (d.status !== 'ok') return;
  const ev = d.data.filter((e) => !(el.dataset.filtro === 'anio' && TJ.anio) || e.fecha.startsWith(TJ.anio));
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return null; } };
  const fuentes = new Set();
  ev.forEach((e) => [e.fuente, e.costo_fuente, ...(e.fuentes || []).map((f) => f.url)].forEach((u) => { const h = u && host(u); if (h) fuentes.add(h); }));
  const n = (v) => v.toLocaleString(LOCALE);
  el.textContent = IDIOMA === 'en'
    ? `Calculated from published reports on ${n(ev.length)} incidents from ${n(fuentes.size)} different sources (media, government agencies and affected companies). It is an indicative estimate.`
    : IDIOMA === 'pt'
      ? `Calculado a partir das publicações sobre ${n(ev.length)} incidentes de ${n(fuentes.size)} fontes diferentes (mídia, órgãos oficiais e empresas afetadas). É uma estimativa orientativa.`
      : `Calculado a partir de las publicaciones sobre ${n(ev.length)} incidentes de ${n(fuentes.size)} fuentes distintas (medios, organismos oficiales y empresas afectadas). Es una estimación orientativa.`;
});

// Última actualización de eventos.json (encabezado Last-Modified del servidor)
document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('ultima-act'); if (!el) return;
  fetch((window.TJ_BASE || '') + 'eventos.json', { method: 'HEAD', cache: 'no-store' }).then((r) => {
    const lm = r.headers.get('Last-Modified'); if (!lm) return;
    const d = new Date(lm), p = (n) => String(n).padStart(2, '0');
    el.textContent = tx('ULTIMA!ACTUALIZACION!!') + p(d.getDate()) + '-' + p(d.getMonth() + 1) + '-' + d.getFullYear() + '!' + p(d.getHours()) + ':' + p(d.getMinutes());
  }).catch(() => {});
});

