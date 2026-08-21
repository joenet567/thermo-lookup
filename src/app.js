/* ---------------------------------------------------------------
   Water & Air at 1 atm — property lookup by linear interpolation
   Data transcribed from Cengel, Appendix A (SI): Tables A-15, A-22, A-23.
   --------------------------------------------------------------- */
const TABLES = /*__DATA__*/;

/* Column order
   water (A-15): T Psat rho_l rho_v h_fg cp_l cp_v k_l k_v mu_l mu_v Pr_l Pr_v beta
   air   (A-22): T rho cp k alpha mu nu Pr
   steam (A-23): T rho cp k alpha mu nu Pr                                        */

const U = {
  rho: 'kg/m&sup3;', cp: 'J/kg&middot;K', k: 'W/m&middot;K',
  mu: 'kg/m&middot;s', nu: 'm&sup2;/s', al: 'm&sup2;/s', pr: '&mdash;', beta: '1/K'
};

const GAS_PROPS = [
  {key:'rho', sym:'&rho;',            name:'Density',              unit:U.rho, f:r=>r[1]},
  {key:'cp',  sym:'c<sub>p</sub>',    name:'Specific heat',        unit:U.cp,  f:r=>r[2]},
  {key:'k',   sym:'k',                name:'Thermal conductivity', unit:U.k,   f:r=>r[3]},
  {key:'mu',  sym:'&mu;',             name:'Dynamic viscosity',    unit:U.mu,  f:r=>r[5]},
  {key:'nu',  sym:'&nu;',             name:'Kinematic viscosity',  unit:U.nu,  f:r=>r[6]},
  {key:'al',  sym:'&alpha;',          name:'Thermal diffusivity',  unit:U.al,  f:r=>r[4]},
  {key:'pr',  sym:'Pr',               name:'Prandtl number',       unit:U.pr,  f:r=>r[7]},
  {key:'beta',sym:'&beta;',           name:'Expansion coeff.',     unit:U.beta,f:r=>1/(r[0]+273.15), from:'1/T, ideal gas'}
];

const FLUIDS = {
  water: {
    label:'Water', phase:'liquid', table:'A&ndash;15', title:'Properties of saturated water',
    rows: TABLES.water, softMin: 0,
    props: [
      {key:'rho', sym:'&rho;',         name:'Density',              unit:U.rho, f:r=>r[2]},
      {key:'cp',  sym:'c<sub>p</sub>', name:'Specific heat',        unit:U.cp,  f:r=>r[5]},
      {key:'k',   sym:'k',             name:'Thermal conductivity', unit:U.k,   f:r=>r[7]},
      {key:'mu',  sym:'&mu;',          name:'Dynamic viscosity',    unit:U.mu,  f:r=>r[9]},
      {key:'nu',  sym:'&nu;',          name:'Kinematic viscosity',  unit:U.nu,  f:r=>r[9]/r[2], from:'&mu;/&rho;'},
      {key:'al',  sym:'&alpha;',       name:'Thermal diffusivity',  unit:U.al,  f:r=>r[7]/(r[2]*r[5]), from:'k/&rho;c<sub>p</sub>'},
      {key:'pr',  sym:'Pr',            name:'Prandtl number',       unit:U.pr,  f:r=>r[11]},
      {key:'beta',sym:'&beta;',        name:'Expansion coeff.',     unit:U.beta,f:r=>r[13]},
      {key:'psat',sym:'P<sub>sat</sub>',name:'Saturation pressure', unit:'kPa', f:r=>r[1]},
      {key:'hfg', sym:'h<sub>fg</sub>',name:'Heat of vaporization', unit:'kJ/kg',f:r=>r[4]}
    ],
    sheet: [['T','&deg;C',r=>r[0]],['P sat','kPa',r=>r[1]],['&rho;','kg/m&sup3;',r=>r[2]],
            ['c p','J/kg&middot;K',r=>r[5]],['k','W/m&middot;K',r=>r[7]],['&mu;','kg/m&middot;s',r=>r[9]],
            ['Pr','',r=>r[11]],['&beta;','1/K',r=>r[13]],['h fg','kJ/kg',r=>r[4]]],
    notes: [
      '<b>Table A&ndash;15</b> &mdash; Properties of saturated water. The saturated-<i>liquid</i> columns are shown here.',
      'Cengel&rsquo;s note 1: kinematic viscosity and thermal diffusivity are not tabulated &mdash; they are computed here from <code>&nu; = &mu;/&rho;</code> and <code>&alpha; = k/&rho;c<sub>p</sub></code>. The tabulated properties (except vapour density) may be used at any pressure with negligible error, except near the critical point &mdash; which is why this table serves for water at 1 atm.',
      '0.01 &deg;C, 100 &deg;C and 374.14 &deg;C are the triple, boiling and critical points of water. The table&rsquo;s first row is 0.01 &deg;C; an entry of 0 &deg;C reads that row, which is identical to four significant figures.',
      'The final table row (374.14 &deg;C, the critical point) is omitted here: most of its property columns are blank in the source.'
    ]
  },
  air: {
    label:'Air', phase:'gas', table:'A&ndash;22', title:'Properties of air at 1 atm pressure',
    rows: TABLES.air, props: GAS_PROPS,
    sheet: [['T','&deg;C',r=>r[0]],['&rho;','kg/m&sup3;',r=>r[1]],['c p','J/kg&middot;K',r=>r[2]],
            ['k','W/m&middot;K',r=>r[3]],['&alpha;','m&sup2;/s',r=>r[4]],['&mu;','kg/m&middot;s',r=>r[5]],
            ['&nu;','m&sup2;/s',r=>r[6]],['Pr','',r=>r[7]]],
    notes: [
      '<b>Table A&ndash;22</b> &mdash; Properties of air at 1 atm pressure.',
      'Cengel&rsquo;s note: for ideal gases <code>c<sub>p</sub></code>, <code>k</code>, <code>&mu;</code> and <code>Pr</code> are independent of pressure. At a pressure <i>P</i> in atm, multiply <code>&rho;</code> by <i>P</i> and divide <code>&nu;</code> and <code>&alpha;</code> by <i>P</i>.',
      'The volume expansion coefficient is not tabulated; for an ideal gas <code>&beta; = 1/T</code> with <i>T</i> in kelvin, which is what is shown above.'
    ]
  },
  steam: {
    label:'Water vapor', phase:'gas', table:'A&ndash;23', title:'Properties of gases at 1 atm pressure &mdash; water vapor, H&#8322;O',
    rows: TABLES.steam, props: GAS_PROPS,
    sheet: [['T','&deg;C',r=>r[0]],['&rho;','kg/m&sup3;',r=>r[1]],['c p','J/kg&middot;K',r=>r[2]],
            ['k','W/m&middot;K',r=>r[3]],['&alpha;','m&sup2;/s',r=>r[4]],['&mu;','kg/m&middot;s',r=>r[5]],
            ['&nu;','m&sup2;/s',r=>r[6]],['Pr','',r=>r[7]]],
    notes: [
      '<b>Table A&ndash;23</b> &mdash; Properties of gases at 1 atm pressure, water vapor block.',
      'Rows are 50 &deg;C apart up to 200 &deg;C, then 100 &deg;C and wider. Interpolation across a wide row spacing is less accurate than it looks &mdash; check the curvature in each sparkline before trusting a mid-span reading.',
      'Same pressure scaling as any ideal gas: multiply <code>&rho;</code> by <i>P</i> in atm, divide <code>&nu;</code> and <code>&alpha;</code> by <i>P</i>. <code>&beta; = 1/T</code> (kelvin).'
    ]
  }
};

/* ---------------- state ---------------- */
let fluid = 'water', unit = 'C', tempC = 20;
try {
  const s = JSON.parse(localStorage.getItem('wa1atm') || '{}');
  if (FLUIDS[s.fluid]) fluid = s.fluid;
  if (['C','K','F'].indexOf(s.unit) >= 0) unit = s.unit;
  if (typeof s.tempC === 'number' && isFinite(s.tempC)) tempC = s.tempC;
} catch (e) { /* first run, or storage blocked */ }
const save = () => { try { localStorage.setItem('wa1atm', JSON.stringify({fluid, unit, tempC})); } catch (e) {} };

/* ---------------- units ---------------- */
const toC   = (v,u) => u === 'C' ? v : u === 'K' ? v - 273.15 : (v - 32) * 5 / 9;
const fromC = (c,u) => u === 'C' ? c : u === 'K' ? c + 273.15 : c * 9 / 5 + 32;
const uSym  = u => u === 'C' ? '°C' : u === 'K' ? 'K' : '°F';
const tidy  = v => { const r = Math.round(v * 100) / 100; return String(r); };

/* ---------------- interpolation ---------------- */
function lookup(fl, T) {
  const rows = fl.rows, n = rows.length;
  const lo = rows[0][0], hi = rows[n - 1][0];
  const softMin = fl.softMin != null ? fl.softMin : lo;

  if (T <= lo) {
    return {row: rows[0].slice(), i: 0, j: 0, frac: 0,
            mode: T < softMin ? 'clampLo' : (T === lo ? 'exact' : 'snapLo')};
  }
  if (T >= hi) {
    return {row: rows[n - 1].slice(), i: n - 1, j: n - 1, frac: 0,
            mode: T > hi ? 'clampHi' : 'exact'};
  }
  let i = 0;
  for (let q = 0; q < n - 1; q++) if (rows[q][0] <= T) i = q;
  const j = i + 1, a = rows[i][0], b = rows[j][0];
  const frac = (T - a) / (b - a);
  const row = rows[i].map((v, c) => {
    const w = rows[j][c];
    return (v === null || w === null) ? null : v + (w - v) * frac;
  });
  row[0] = T;
  return {row, i, j, frac, mode: frac === 0 ? 'exact' : 'lerp'};
}

/* slider runs in table-row index space, so every row interval gets equal travel */
function sliderToT(rows, s) {
  const i = Math.max(0, Math.min(Math.floor(s), rows.length - 2));
  const f = s - i;
  const T = rows[i][0] + (rows[i + 1][0] - rows[i][0]) * f;
  const r = Math.round(T * 10) / 10;
  const near = rows[i][0], next = rows[i + 1][0];
  if (Math.abs(r - near) < 0.06) return near;
  if (Math.abs(r - next) < 0.06) return next;
  return r;
}
function tToSlider(rows, T) {
  const n = rows.length;
  if (T <= rows[0][0]) return 0;
  if (T >= rows[n - 1][0]) return n - 1;
  let i = 0;
  for (let q = 0; q < n - 1; q++) if (rows[q][0] <= T) i = q;
  return i + (T - rows[i][0]) / (rows[i + 1][0] - rows[i][0]);
}

/* ---------------- number formatting ---------------- */
function fmt(v) {
  if (v === null || v === undefined || !isFinite(v)) return {m: '—', e: null};
  if (v === 0) return {m: '0', e: null};
  const ex = Math.floor(Math.log10(Math.abs(v)));
  if (ex >= 4 && ex < 7) return {m: String(Math.round(v)), e: null};
  if (ex >= -2 && ex < 4) {
    let s = v.toPrecision(4);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return {m: s, e: null};
  }
  return {m: (v / Math.pow(10, ex)).toFixed(3), e: ex};
}
function fmtHTML(v) {
  const f = fmt(v);
  if (f.e === null) return f.m;
  return f.m + '<span class="x">×10</span><sup>' + String(f.e).replace('-', '−') + '</sup>';
}
const plain = v => (v === null || !isFinite(v)) ? '' : String(Number(v.toPrecision(6)));

/* ---------------- sparkline ---------------- */
function sparkline(svg, series, xIdx, xMax, value) {
  const W = Math.max(60, svg.clientWidth || svg.parentNode.clientWidth - 28), H = 26, P = 3.5;
  const pts = [];
  for (let i = 0; i < series.length; i++) {
    const v = series[i];
    if (v !== null && isFinite(v)) pts.push([i, v]);
  }
  if (pts.length < 2) { svg.innerHTML = ''; return; }
  const vals = pts.map(p => p[1]);
  let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
  const useLog = lo > 0 && hi / lo > 20;
  const tf = useLog ? Math.log10 : (x => x);
  let a = tf(lo), b = tf(hi);
  if (b - a === 0) { a -= 0.5; b += 0.5; }
  const X = i => (i / xMax) * W;
  const Y = v => {
    const y = H - P - ((tf(v) - a) / (b - a)) * (H - 2 * P);
    return Math.max(P, Math.min(H - P, y));
  };
  const line = pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ');
  const area = X(pts[0][0]).toFixed(1) + ',' + H + ' ' + line + ' ' + X(pts[pts.length - 1][0]).toFixed(1) + ',' + H;
  const cx = X(xIdx), cy = (value !== null && isFinite(value)) ? Y(value) : null;

  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.setAttribute('width', W);
  svg.setAttribute('height', H);
  svg.innerHTML =
    '<polygon points="' + area + '" fill="var(--spark)" opacity=".13"></polygon>' +
    '<polyline points="' + line + '" fill="none" stroke="var(--spark)" stroke-width="1.25" ' +
      'stroke-linejoin="round" stroke-linecap="round"></polyline>' +
    (cy === null ? '' :
      '<line x1="' + cx.toFixed(1) + '" y1="0" x2="' + cx.toFixed(1) + '" y2="' + H + '" ' +
        'stroke="var(--accent)" stroke-width="1" opacity=".28"></line>' +
      '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="2.6" fill="var(--accent)"></circle>');
}

/* ---------------- DOM ---------------- */
const $ = id => document.getElementById(id);
const elTemp = $('temp'), elSlider = $('slider'), elMatrix = $('matrix');

function buildCells() {
  const fl = FLUIDS[fluid];
  elMatrix.innerHTML = fl.props.map(p =>
    '<button type="button" class="cell" data-key="' + p.key + '">' +
      '<span class="copied">copied</span>' +
      '<span class="top"><span class="sym">' + p.sym + '</span>' +
      '<span class="nm">' + p.name + '</span></span>' +
      '<span class="val"></span>' +
      '<span class="unit">' + p.unit + (p.from ? ' <em>= ' + p.from + '</em>' : '') + '</span>' +
      '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg>' +
    '</button>'
  ).join('');

  elMatrix.querySelectorAll('.cell').forEach(cell => {
    cell.addEventListener('click', () => {
      const txt = cell.dataset.plain || '';
      if (!txt) return;
      const done = () => {
        cell.classList.add('flash');
        setTimeout(() => cell.classList.remove('flash'), 900);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, () => legacyCopy(txt, done));
      } else legacyCopy(txt, done);
    });
  });
}
/* the matrix draws its hairlines with a 1px gap over a ruled background, so any
   remainder in the last row would show as a bare strip — fill it with blank cells */
function padGrid() {
  elMatrix.querySelectorAll('.filler').forEach(f => f.remove());
  const cols = getComputedStyle(elMatrix).gridTemplateColumns.split(' ').filter(Boolean).length;
  if (!cols) return;
  const rem = (cols - (FLUIDS[fluid].props.length % cols)) % cols;
  for (let i = 0; i < rem; i++) {
    const s = document.createElement('span');
    s.className = 'cell filler';
    s.setAttribute('aria-hidden', 'true');
    elMatrix.appendChild(s);
  }
}

function legacyCopy(txt, done) {
  const ta = document.createElement('textarea');
  ta.value = txt;
  ta.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); done(); } catch (e) {}
  document.body.removeChild(ta);
}

function buildSheet() {
  const fl = FLUIDS[fluid];
  $('sheetName').innerHTML = '&mdash; ' + fl.table + ' &middot; ' + fl.title;
  const head = fl.sheet.map(c =>
    '<th>' + c[0] + (c[1] ? '<br>' + c[1] : '') + '</th>').join('');
  $('sheet').querySelector('thead').innerHTML = '<tr>' + head + '</tr>';
  $('sheet').querySelector('tbody').innerHTML = fl.rows.map((r, i) =>
    '<tr data-i="' + i + '">' + fl.sheet.map(c => {
      const v = c[2](r);
      return '<td>' + (v === null ? '—' : fmtHTML(v)) + '</td>';
    }).join('') + '</tr>').join('');
  $('notes').innerHTML = fl.notes.map(n => '<p style="margin:0">' + n + '</p>').join('');
}

function render() {
  const fl = FLUIDS[fluid], rows = fl.rows, n = rows.length;
  const res = lookup(fl, tempC);
  const usedT = res.row[0];

  /* ---- readouts ---- */
  fl.props.forEach(p => {
    const cell = elMatrix.querySelector('[data-key="' + p.key + '"]');
    if (!cell) return;
    let v = null;
    try { v = p.f(res.row); } catch (e) { v = null; }
    if (v !== null && !isFinite(v)) v = null;
    const box = cell.querySelector('.val');
    box.innerHTML = v === null ? '—' : fmtHTML(v);
    box.classList.toggle('none', v === null);
    cell.dataset.plain = plain(v);
    cell.title = v === null ? 'Not tabulated at this temperature'
                            : 'Tap to copy ' + plain(v);
    const series = rows.map(r => { try { const x = p.f(r); return isFinite(x) ? x : null; } catch (e) { return null; } });
    sparkline(cell.querySelector('svg'), series, tToSlider(rows, usedT), n - 1, v);
  });

  /* ---- interpolation rail ---- */
  const uS = uSym(unit);
  const showT = t => tidy(fromC(t, unit)) + ' ' + uS;
  if (res.mode === 'lerp') {
    $('rail').dataset.mode = 'lerp';
    $('railLoCap').textContent = 'lower row';
    $('railLo').textContent = showT(rows[res.i][0]);
    $('railHi').textContent = showT(rows[res.j][0]);
    $('railPip').style.left = (res.frac * 100).toFixed(2) + '%';
    $('railFrac').textContent = (res.frac * 100).toFixed(1) + '% across';
  } else {
    const clamped = res.mode === 'clampLo' || res.mode === 'clampHi';
    $('rail').dataset.mode = 'single';
    $('railLoCap').textContent = clamped ? 'nearest row' : 'table row';
    $('railLo').textContent = showT(usedT);
    $('railFrac').textContent = clamped ? 'clamped to table end' : 'read directly, no interpolation';
  }

  /* ---- status ---- */
  const st = $('status'), txt = $('statusText');
  let tone = 'ok', msg = '';
  const tMin = rows[0][0], tMax = rows[n - 1][0];
  const range = 'the table covers ' + tidy(fromC(fl.softMin != null ? fl.softMin : tMin, unit)) +
                ' to ' + tidy(fromC(tMax, unit)) + ' ' + uS;

  if (res.mode === 'clampLo' || res.mode === 'clampHi') {
    tone = 'warn';
    msg = '<b>Outside the table.</b> Showing the ' + (res.mode === 'clampLo' ? 'first' : 'last') +
          ' row, ' + showT(usedT) + ' &mdash; ' + range + '. No extrapolation.';
  } else if (fluid === 'water' && tempC > 100) {
    tone = 'warn';
    msg = '<b>Water boils at 100 &deg;C under 1 atm.</b> These are saturated-liquid values at P<sub>sat</sub> = ' +
          fmt(res.row[1]).m + ' kPa, not 1 atm.' +
          '<button type="button" class="go" data-go="steam">Use water vapor</button>';
  } else if (fluid === 'steam' && tempC < 100) {
    tone = 'warn';
    msg = '<b>Below 100 &deg;C water vapor at a full 1 atm is hypothetical.</b> Useful for moist-air work, where vapor sits at its partial pressure.' +
          '<button type="button" class="go" data-go="water">Use liquid water</button>';
  } else if (fluid === 'water') {
    msg = 'Liquid water at 1 atm. Saturated-liquid properties are nearly pressure-independent, so this table applies.';
  } else if (fluid === 'air') {
    msg = 'Air at 1 atm. At another pressure <i>P</i> in atm: multiply &rho; by <i>P</i>, divide &nu; and &alpha; by <i>P</i>.';
  } else {
    msg = 'Superheated steam at 1 atm.';
  }
  st.dataset.tone = tone;
  txt.innerHTML = msg;
  const go = txt.querySelector('.go');
  if (go) go.addEventListener('click', () => setFluid(go.dataset.go));

  /* ---- source table highlight ---- */
  const tb = $('sheet').querySelector('tbody');
  tb.querySelectorAll('tr.br').forEach(tr => tr.classList.remove('br'));
  const ri = tb.querySelector('[data-i="' + res.i + '"]');
  const rj = tb.querySelector('[data-i="' + res.j + '"]');
  if (ri) ri.classList.add('br');
  if (rj && res.mode === 'lerp') rj.classList.add('br');   /* only a real span marks two rows */

  save();
}

function syncInputs() {
  const fl = FLUIDS[fluid], rows = fl.rows;
  elSlider.max = rows.length - 1;
  elSlider.value = tToSlider(rows, tempC);
  elTemp.value = tidy(fromC(tempC, unit));
  $('scaleLo').textContent = tidy(fromC(fl.softMin != null ? fl.softMin : rows[0][0], unit)) + ' ' + uSym(unit);
  $('scaleHi').textContent = tidy(fromC(rows[rows.length - 1][0], unit)) + ' ' + uSym(unit);
}

function setFluid(name) {
  if (!FLUIDS[name]) return;
  fluid = name;
  document.querySelectorAll('.fluids button').forEach(b =>
    b.setAttribute('aria-selected', String(b.dataset.fluid === name)));
  buildCells();
  buildSheet();
  syncInputs();
  render();
  padGrid();
}

/* ---------------- events ---------------- */
document.querySelectorAll('.fluids button').forEach(b =>
  b.addEventListener('click', () => setFluid(b.dataset.fluid)));

document.querySelectorAll('.units button').forEach(b =>
  b.addEventListener('click', () => {
    unit = b.dataset.unit;
    document.querySelectorAll('.units button').forEach(x =>
      x.setAttribute('aria-pressed', String(x.dataset.unit === unit)));
    syncInputs();
    render();
  }));

elTemp.addEventListener('input', () => {
  const v = parseFloat(elTemp.value);
  if (!isFinite(v)) return;
  tempC = toC(v, unit);
  elSlider.value = tToSlider(FLUIDS[fluid].rows, tempC);
  render();
});
elTemp.addEventListener('blur', () => { syncInputs(); });

elSlider.addEventListener('input', () => {
  tempC = sliderToT(FLUIDS[fluid].rows, parseFloat(elSlider.value));
  elTemp.value = tidy(fromC(tempC, unit));
  render();
});

let rt;
window.addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => { padGrid(); render(); }, 120);
});

document.querySelector('.sheet').addEventListener('toggle', function () {
  if (!this.open) return;
  const hit = $('sheet').querySelector('tr.br');
  if (hit) hit.scrollIntoView({block: 'center'});
});

/* ---------------- boot ---------------- */
document.querySelectorAll('.units button').forEach(x =>
  x.setAttribute('aria-pressed', String(x.dataset.unit === unit)));
setFluid(fluid);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
