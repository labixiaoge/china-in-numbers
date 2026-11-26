// views.js — one render function per page. Pure HTML strings from data.js.
// No network, no fetch: every number comes from data.js, every chart from
// charts.js. Interactive controls are wired up by main.js after render.

import {
  HEADLINE, SECTORS, GDP_SERIES, DEMAND, PRICES, POP_SERIES, VITAL,
  AGE_2024, AGE_65PLUS, POP_SPLIT_2024, URBANISATION, LIFE,
  UNEMPLOYMENT, EMPLOYMENT_2024, INCOME_2024, CONSUMPTION_2024,
  COMPARE, COMPARE_METRICS, KEY_NUMBERS, SOURCES, METHODS,
} from './data.js';
import { barChart, lineChart, donut, stackedBar, groupedBar, hbars } from './charts.js';
import { moneyBn, moneyPerPerson, num, millionsOfPeople, pct, perMille, esc, isUSD, demandValue } from './format.js';

const SRC = (s) => `<p class="src">Source: ${esc(s)}</p>`;

function dataTable(headers, rows) {
  const th = headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('');
  const tr = rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');
  return `<details class="datatable"><summary>View as a data table</summary><div class="tablewrap"><table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div></details>`;
}

function figure(chartHtml, caption, tableHtml) {
  return `<figure class="chart"><div class="chartbox">${chartHtml}</div><figcaption>${caption}</figcaption>${tableHtml || ''}</figure>`;
}

function kpiCards() {
  return HEADLINE.map((k) => `
    <a class="kpi" href="${k.page}" data-kpi="${k.id}">
      <span class="kpi-label">${esc(k.label)}</span>
      <span class="kpi-value">${esc(k.id === 'gdp' ? moneyBn(k.value) : k.id === 'gdpPerCapita' || k.id === 'income' ? moneyPerPerson(k.value) : k.display)}</span>
      <span class="kpi-change">${esc(k.change)} <span class="kpi-change-note">${esc(k.changeLabel)}</span></span>
      <span class="kpi-src">${esc(k.source)} · 2024</span>
    </a>`).join('');
}

// ---------------------------------------------------------------------------
// Home — dashboard
// ---------------------------------------------------------------------------
export function renderHome() {
  const gdpBars = GDP_SERIES.map((d) => ({ label: String(d.year).slice(2), value: d.gdp }));
  const donutSegs = SECTORS.map((s) => ({ label: s.name, value: s.value, share: s.share, colour: s.colour }));
  return `
  <section class="hero">
    <p class="eyebrow">China · Reference year 2024 · Updated 26 Nov 2026</p>
    <h1>China in <span class="accent">Numbers</span></h1>
    <p class="lede">The numbers behind 1.4 billion people — population, economy, work and
    income, and how China compares with the world’s other large economies.
    Every figure on this site names its source and its year.</p>
    <p class="hero-note">All China figures: National Bureau of Statistics of China, Statistical
    Communiqué 2024 (28 Feb 2025). Comparisons: World Bank, World Development Indicators, 2024.</p>
  </section>

  <section aria-label="Key indicators">
    <div class="kpi-grid">${kpiCards()}</div>
    <p class="fineprint">Tap a card to open its detail page. Money figures follow the
    ${isUSD() ? 'US dollar' : 'Chinese yuan'} setting in the header — converted at ¥7.12 per US$ (2024 annual average, NBS).</p>
  </section>

  <div class="duo">
    <section class="card" aria-label="GDP by sector">
      <h2>What makes up the economy</h2>
      <p class="card-sub">GDP by sector, 2024 — services are now well over half of output.</p>
      <div class="donut-wrap">
        ${donut(donutSegs, { centre: '¥134.91 trn', centreTop: 'GDP 2024', label: 'Donut chart of GDP by sector, 2024' })}
        <ul class="legend">
          ${SECTORS.map((s) => `<li><span class="swatch" style="background:${s.colour}"></span><strong>${esc(s.name)}</strong> — ${s.share}% (${moneyBn(s.value)}) · +${s.growth.toFixed(1)}% real</li>`).join('')}
        </ul>
      </div>
      ${SRC('NBS communique 2024. Shares: primary 6.8%, secondary 36.5%, tertiary 56.7%.')}
    </section>

    <section class="card" aria-label="GDP trend">
      <h2>A decade of growth</h2>
      <p class="card-sub">GDP, 2015–2024 — it nearly doubled in ten years.</p>
      ${figure(
        barChart(gdpBars, { label: 'Bar chart of China GDP 2015 to 2024', format: (v) => '¥' + Math.round(v / 1000) + 'trn', highlightIndex: 9, showValues: false }),
        'GDP in trillion yuan (revised series). 2024: ¥134.81 trn revised; ¥134.91 trn preliminary.',
        dataTable(['Year', 'GDP (¥ bn)', 'Real growth'], GDP_SERIES.map((d) => [d.year, num(d.gdp), pct(d.growth)])),
      )}
    </section>
  </div>

  <section class="card" aria-label="Ten key numbers">
    <h2>Ten numbers that matter</h2>
    <ol class="keynums">
      ${KEY_NUMBERS.map((k) => `<li><span class="keynum">${esc(k.n)}</span><span class="keywhat">${esc(k.what)}</span><span class="keysrc">${esc(k.src)} · 2024</span></li>`).join('')}
    </ol>
  </section>

  <section aria-label="Explore the site">
    <h2>Explore</h2>
    <nav class="explore">
      <a href="#/population"><strong>People</strong><span>1,408.28 million people, an ageing society, 67.0% urban.</span></a>
      <a href="#/economy"><strong>Economy</strong><span>¥134.91 trillion of GDP, prices, retail and investment.</span></a>
      <a href="#/work"><strong>Work &amp; income</strong><span>734.39 million employed, ¥41,314 disposable income a year.</span></a>
      <a href="#/compare"><strong>World comparison</strong><span>China against the USA, Germany, Japan and India.</span></a>
      <a href="#/sources"><strong>Sources &amp; methods</strong><span>Where every number comes from, and what was left out.</span></a>
    </nav>
  </section>`;
}

// ---------------------------------------------------------------------------
// Population
// ---------------------------------------------------------------------------
export function renderPopulation(ctx) {
  const year = ctx.popYear || 2024;
  const vital = VITAL.find((v) => v.year === year);
  const pop = POP_SERIES.find((p) => p.year === year);
  const prev = POP_SERIES.find((p) => p.year === year - 1);
  const change = prev ? ((pop.total - prev.total) / 100).toFixed(2) : '—';
  const popBars = POP_SERIES.map((d) => ({ label: String(d.year).slice(2), value: d.total }));
  const vitalGroups = VITAL.map((v) => ({ label: String(v.year), a: v.births, b: v.deaths, sub: '' }));
  return `
  <section class="pagehead">
    <p class="eyebrow">People</p>
    <h1>Population: shrinking, ageing, urbanising</h1>
    <p class="lede">China’s population fell for a third straight year in 2024 — down 1.39 million
    to 1,408.28 million. Births rose for the first time since 2016, but deaths still outnumbered them.</p>
  </section>

  <div class="statstrip">
    <div><strong>1,408.28 m</strong><span>Year-end population, 2024</span></div>
    <div><strong>−1.39 m</strong><span>Change vs end of 2023</span></div>
    <div><strong>67.00%</strong><span>Urbanisation rate (+0.84 pp)</span></div>
    <div><strong>22.0%</strong><span>Aged 60 or over</span></div>
    <div><strong>78.0 yrs</strong><span>Life expectancy (WDI, 2024)</span></div>
  </div>
  ${SRC('NBS communique 2024; life expectancy: World Bank WDI 2024.')}

  <div class="duo">
    <section class="card">
      <h2>Ten years of population</h2>
      <p class="card-sub">Year-end total population peaked in 2021 and has fallen every year since.</p>
      ${figure(
        barChart(popBars, { label: 'Bar chart of China year-end population 2015 to 2024', format: (v) => (v / 100).toFixed(0) + 'm', highlightIndex: 9, showValues: false }),
        'Year-end population, millions. 2020 uses the post-census revised figure.',
        dataTable(['Year', 'Year-end population (millions)'], POP_SERIES.map((d) => [d.year, millionsOfPeople(d.total)])),
      )}
    </section>

    <section class="card">
      <h2>Births vs deaths</h2>
      <p class="card-sub">Deaths have outnumbered births since 2022. Births ticked up in 2024 — the first rise since 2016.</p>
      ${figure(
        groupedBar(vitalGroups, { aLabel: 'Births (m)', bLabel: 'Deaths (m)', label: 'Grouped bar chart of births and deaths 2020 to 2024', format: (v) => (v / 100).toFixed(2) + 'm' }),
        'Births and deaths, millions of people per year.',
        dataTable(['Year', 'Births (m)', 'Deaths (m)', 'Natural growth (‰)'], VITAL.map((v) => [v.year, (v.births / 100).toFixed(2), (v.deaths / 100).toFixed(2), perMille(v.natural)])),
      )}
    </section>
  </div>

  <section class="card">
    <h2>Pick a year</h2>
    <p class="card-sub">Births, deaths and the population balance for each year, 2020–2024.</p>
    <div class="pills" role="group" aria-label="Choose a year">
      ${VITAL.map((v) => `<button type="button" class="pill${v.year === year ? ' active' : ''}" data-action="pop-year" data-year="${v.year}" aria-pressed="${v.year === year}">${v.year}</button>`).join('')}
    </div>
    <div class="yearfocus" aria-live="polite">
      <div><strong>${millionsOfPeople(pop.total)} m</strong><span>Total population, end of ${year}</span></div>
      <div><strong>${change} m</strong><span>Change vs previous year-end</span></div>
      <div><strong>${(vital.births / 100).toFixed(2)} m</strong><span>Births (${(vital.births / 100).toFixed(2)} m, birth rate ${(vital.births / pop.total * 1000).toFixed(2)}‰)</span></div>
      <div><strong>${(vital.deaths / 100).toFixed(2)} m</strong><span>Deaths (death rate ${(vital.deaths / pop.total * 1000).toFixed(2)}‰)</span></div>
      <div><strong>${perMille(vital.natural)}</strong><span>Natural growth rate</span></div>
    </div>
    ${SRC('NBS communiques 2020–2024. Natural growth is births minus deaths, as published; the rates shown are derived from the same figures.')}
  </section>

  <div class="duo">
    <section class="card">
      <h2>Age structure, end of 2024</h2>
      <p class="card-sub">Three in five people are of working age (16–59); more than one in five is 60 or older.</p>
      ${stackedBar(AGE_2024.map((a) => ({ label: a.band, share: a.share, colour: a.colour })), { label: 'Stacked bar of age structure, end of 2024' })}
      <ul class="legend">
        ${AGE_2024.map((a) => `<li><span class="swatch" style="background:${a.colour}"></span><strong>${esc(a.band)}</strong> — ${num(a.value)} × 10,000 people (${a.share}%)</li>`).join('')}
        <li><span class="swatch" style="background:#c8502e"></span><strong>65 and over</strong> — ${num(AGE_65PLUS.value)} × 10,000 people (${AGE_65PLUS.share}%) — a subset of the 60+ group</li>
      </ul>
      ${SRC('NBS communique 2024, Table 1. Official bands are 0–15, 16–59 and 60+.')}
    </section>

    <section class="card">
      <h2>Who lives where — and life expectancy</h2>
      <table class="plain">
        <thead><tr><th scope="col">Group</th><th scope="col">People</th><th scope="col">Share</th></tr></thead>
        <tbody>
          ${POP_SPLIT_2024.map((r) => `<tr><td>${esc(r.label)}</td><td>${num(r.value)} × 10,000</td><td>${r.share}%</td></tr>`).join('')}
        </tbody>
      </table>
      <p class="card-sub">Urbanisation rose 0.84 points in a year to ${URBANISATION.rate}% — 94,350 × 10,000 people now live in towns and cities.</p>
      <hr>
      <h3>How long do people live?</h3>
      <p><strong>78.0 years</strong> — life expectancy at birth, World Bank WDI estimate for 2024
      (women 80.97, men 75.25; world average 73.5). The official Chinese headline for 2024 is
      <strong>79.0 years</strong> (National Health Commission). The two use different methods, so they are
      shown side by side, never merged into one series.</p>
      ${SRC('NBS communique 2024; World Bank WDI SP.DYN.LE00.IN, 2024; National Health Commission 2024.')}
    </section>
  </div>`;
}

// ---------------------------------------------------------------------------
// Economy
// ---------------------------------------------------------------------------
export function renderEconomy(ctx) {
  const chartType = ctx.chartType || 'bar';
  const gdpData = GDP_SERIES.map((d) => ({ label: String(d.year).slice(2), value: d.gdp }));
  const chart = chartType === 'line'
    ? lineChart(gdpData, { label: 'Line chart of China GDP 2015 to 2024', format: (v) => '¥' + Math.round(v / 1000) + 'trn' })
    : barChart(gdpData, { label: 'Bar chart of China GDP 2015 to 2024', format: (v) => '¥' + Math.round(v / 1000) + 'trn', highlightIndex: 9, showValues: false });
  const donutSegs = SECTORS.map((s) => ({ label: s.name, value: s.value, share: s.share, colour: s.colour }));
  return `
  <section class="pagehead">
    <p class="eyebrow">Economy</p>
    <h1>¥134.91 trillion — and what it is made of</h1>
    <p class="lede">GDP grew 5.0% in real terms in 2024. Services produce 56.7% of output,
    industry 36.5% and farming 6.8%. Prices barely moved: consumer prices rose 0.2% while
    factory-gate prices fell 2.2%.</p>
  </section>

  <div class="statstrip">
    <div><strong>${moneyBn(134908.4)}</strong><span>GDP, 2024 (preliminary)</span></div>
    <div><strong>+5.0%</strong><span>Real GDP growth, 2024</span></div>
    <div><strong>${moneyPerPerson(95749)}</strong><span>GDP per capita, 2024</span></div>
    <div><strong>+0.2%</strong><span>CPI, 2024</span></div>
    <div><strong>−2.2%</strong><span>PPI, 2024</span></div>
  </div>
  ${SRC('NBS communique 2024. Money figures follow the header currency setting.')}

  <section class="card">
    <h2>GDP, 2015–2024</h2>
    <p class="card-sub">Nominal GDP nearly doubled in a decade; real growth slowed from 7.0% to 5.0% over the same span.</p>
    <div class="pills" role="group" aria-label="Chart type">
      <button type="button" class="pill${chartType === 'bar' ? ' active' : ''}" data-action="chart-type" data-type="bar" aria-pressed="${chartType === 'bar'}">Bars</button>
      <button type="button" class="pill${chartType === 'line' ? ' active' : ''}" data-action="chart-type" data-type="line" aria-pressed="${chartType === 'line'}">Line</button>
    </div>
    ${figure(
      chart,
      'GDP in trillion yuan, revised series (fifth national economic census). 2024 revised: ¥134.81 trn; preliminary: ¥134.91 trn.',
      dataTable(['Year', 'GDP (¥ bn)', 'Real growth'], GDP_SERIES.map((d) => [d.year, num(d.gdp), pct(d.growth)])),
    )}
  </section>

  <div class="duo">
    <section class="card">
      <h2>GDP by sector, 2024</h2>
      ${donut(donutSegs, { centre: '¥134.91 trn', centreTop: 'GDP 2024', label: 'Donut chart of GDP by sector, 2024' })}
      <table class="plain">
        <thead><tr><th scope="col">Sector</th><th scope="col">Value</th><th scope="col">Share</th><th scope="col">Real growth</th></tr></thead>
        <tbody>
          ${SECTORS.map((s) => `<tr><td>${esc(s.name)}</td><td>${moneyBn(s.value)}</td><td>${s.share}%</td><td>+${s.growth.toFixed(1)}%</td></tr>`).join('')}
        </tbody>
      </table>
      ${SRC('NBS communique 2024.')}
    </section>

    <section class="card">
      <h2>Demand: spending and investment</h2>
      <ul class="factlist">
        ${DEMAND.map((d) => `<li><strong>${demandValue(d)}</strong><span>${esc(d.label)}</span><em>${esc(d.change)} · ${esc(d.source)}</em></li>`).join('')}
      </ul>
      <p class="fineprint">Retail sales grew 3.5% and fixed-asset investment 3.2% in 2024.
      Final consumption pulled GDP growth up by 2.2 points, capital formation by 1.3 points and
      net exports by 1.5 points (NBS communique 2024).</p>
    </section>
  </div>

  <section class="card">
    <h2>Prices: almost no inflation</h2>
    <p class="card-sub">Consumer prices rose just 0.2% in both 2023 and 2024; producer prices have fallen for two years running.</p>
    <div class="tablewrap"><table>
      <thead><tr><th scope="col">Year</th>${PRICES.map((p) => `<th scope="col">${p.year}</th>`).join('')}</tr></thead>
      <tbody>
        <tr><th scope="row">CPI (consumer prices)</th>${PRICES.map((p) => `<td class="${p.cpi < 1 ? 'low' : ''}">${pct(p.cpi)}</td>`).join('')}</tr>
        <tr><th scope="row">PPI (factory-gate prices)</th>${PRICES.map((p) => `<td class="${p.ppi < 0 ? 'neg' : ''}">${pct(p.ppi)}</td>`).join('')}</tr>
      </tbody>
    </table></div>
    ${SRC('NBS communiques 2019–2024. Annual average change, % year on year.')}
  </section>`;
}

// ---------------------------------------------------------------------------
// Work & income
// ---------------------------------------------------------------------------
export function renderWork(ctx) {
  const mode = ctx.workChart || 'unemployment';
  const chart = mode === 'jobs'
    ? barChart(UNEMPLOYMENT.map((u) => ({ label: String(u.year).slice(2), value: u.newJobs })), { label: 'Bar chart of new urban jobs created 2019 to 2024', format: (v) => (v / 100).toFixed(2) + 'm', colour: '#2e7d6b' })
    : lineChart(UNEMPLOYMENT.map((u) => ({ label: String(u.year).slice(2), value: u.rate })), { label: 'Line chart of surveyed urban unemployment rate 2019 to 2024', format: (v) => v.toFixed(1) + '%' });
  return `
  <section class="pagehead">
    <p class="eyebrow">Work &amp; income</p>
    <h1>734 million people at work</h1>
    <p class="lede">Employment stayed stable in 2024: 12.56 million new urban jobs, an average
    surveyed unemployment rate of 5.1%, and disposable income of ¥41,314 per person — up 5.1% in real terms.</p>
  </section>

  <div class="statstrip">
    <div><strong>734.39 m</strong><span>Employed, year-end 2024</span></div>
    <div><strong>12.56 m</strong><span>New urban jobs, 2024</span></div>
    <div><strong>5.1%</strong><span>Surveyed unemployment, 2024 avg</span></div>
    <div><strong>${moneyPerPerson(41314)}</strong><span>Disposable income per capita</span></div>
    <div><strong>${moneyPerPerson(28227)}</strong><span>Consumption per capita</span></div>
  </div>
  ${SRC('NBS communique 2024. Money figures follow the header currency setting.')}

  <section class="card">
    <h2>Unemployment and job creation, 2019–2024</h2>
    <p class="card-sub">The surveyed urban unemployment rate has sat between 5.1% and 5.6% for six years; new urban jobs have topped 12 million every year bar 2020.</p>
    <div class="pills" role="group" aria-label="Choose series">
      <button type="button" class="pill${mode === 'unemployment' ? ' active' : ''}" data-action="work-chart" data-mode="unemployment" aria-pressed="${mode === 'unemployment'}">Unemployment rate</button>
      <button type="button" class="pill${mode === 'jobs' ? ' active' : ''}" data-action="work-chart" data-mode="jobs" aria-pressed="${mode === 'jobs'}">New jobs</button>
    </div>
    ${figure(
      chart,
      mode === 'jobs'
        ? 'New urban jobs created, millions per year.'
        : 'Annual average surveyed urban unemployment rate, %. The 2022 spike (5.6%) came with Covid controls; the rate eased back to 5.1% by 2024.',
      dataTable(['Year', 'Unemployment rate (%)', 'New urban jobs (m)'], UNEMPLOYMENT.map((u) => [u.year, u.rate.toFixed(1), (u.newJobs / 100).toFixed(2)])),
    )}
  </section>

  <div class="duo">
    <section class="card">
      <h2>Income: town and country</h2>
      <p class="card-sub">Rural incomes grew faster than urban ones in 2024, narrowing the gap a little.</p>
      ${hbars(INCOME_2024.map((r) => ({ label: r.group, value: r.income, colour: r.group === 'All residents' ? '#1d3a6e' : r.group === 'Urban residents' ? '#c8502e' : '#2e7d6b' })), { label: 'Horizontal bars of disposable income per capita by group, 2024', format: (v) => moneyPerPerson(v) })}
      <table class="plain">
        <thead><tr><th scope="col">Group</th><th scope="col">Income / person</th><th scope="col">Real growth</th></tr></thead>
        <tbody>
          ${INCOME_2024.map((r) => `<tr><td>${esc(r.group)}</td><td>${moneyPerPerson(r.income)}</td><td>+${r.realGrowth.toFixed(1)}%</td></tr>`).join('')}
          <tr><td>Urban ÷ rural ratio</td><td>2.34×</td><td>—</td></tr>
        </tbody>
      </table>
      <p class="fineprint">Urban ÷ rural ratio is derived from the two published figures above (54,188 ÷ 23,119).</p>
      ${SRC('NBS communique 2024.')}
    </section>

    <section class="card">
      <h2>Employment in 2024</h2>
      <ul class="factlist">
        ${EMPLOYMENT_2024.map((e) => `<li><strong>${esc(e.value)}</strong><span>${esc(e.label)}</span><em>${esc(e.note)}</em></li>`).join('')}
      </ul>
      <hr>
      <h3>Spending</h3>
      <p>Per-capita consumption was <strong>${moneyPerPerson(CONSUMPTION_2024.perCapita)}</strong> in 2024
      (+${CONSUMPTION_2024.realGrowth.toFixed(1)}% real). Food, tobacco and alcohol took
      <strong>${CONSUMPTION_2024.engel}%</strong> of it — the Engel coefficient, unchanged from 2023.</p>
      ${SRC('NBS communique 2024.')}
    </section>
  </div>`;
}

// ---------------------------------------------------------------------------
// Comparison page
// ---------------------------------------------------------------------------
export function renderCompare(ctx) {
  const metric = COMPARE_METRICS.find((m) => m.id === (ctx.compareMetric || 'nominal')) || COMPARE_METRICS[0];
  const hidden = ctx.compareHidden || new Set();
  const visible = COMPARE.filter((c) => !hidden.has(c.code));
  const sortKey = ctx.compareSort?.key || 'nominal';
  const sortDir = ctx.compareSort?.dir || -1;
  const sorted = [...visible].sort((a, b) => {
    const va = sortKey === 'name' ? a.name : a[sortKey];
    const vb = sortKey === 'name' ? b.name : b[sortKey];
    if (typeof va === 'string') return sortDir * va.localeCompare(vb);
    return sortDir * (va - vb);
  });
  const arrow = (key) => (sortKey === key ? (sortDir === 1 ? ' ▲' : ' ▼') : '');

  let chartHtml;
  let caption;
  if (metric.id === 'nominal' || metric.id === 'ppp') {
    const groups = visible.map((c) => ({ label: c.name, a: c.nominal, b: c.ppp, sub: c.code }));
    chartHtml = groupedBar(groups, { aLabel: 'Nominal (US$ trn)', bLabel: 'PPP (int$ trn)', label: 'Grouped bar chart of nominal GDP versus PPP GDP for five economies, 2024', format: (v) => v.toFixed(1) });
    caption = 'Nominal GDP converts at market exchange rates; PPP adjusts for what money buys at home. By PPP, China is the world’s largest economy.';
  } else {
    chartHtml = hbars(visible.map((c) => ({ label: c.name, value: metric.get(c), colour: c.colour })), { label: `${metric.label}, five economies, 2024`, format: metric.format });
    caption = `${metric.label} — five largest economies, 2024.`;
  }

  const cols = [
    { key: 'name', label: 'Economy' },
    { key: 'nominal', label: 'Nominal GDP (US$ trn)' },
    { key: 'ppp', label: 'GDP, PPP (int$ trn)' },
    { key: 'perCapita', label: 'GDP per capita (US$)' },
    { key: 'pop', label: 'Population (m)' },
    { key: 'growth', label: 'Real growth 2024' },
  ];
  const cell = (c, key) => {
    if (key === 'name') return `<th scope="row">${esc(c.name)}</th>`;
    if (key === 'nominal') return `<td>${c.nominal.toFixed(2)}</td>`;
    if (key === 'ppp') return `<td>${c.ppp.toFixed(2)}</td>`;
    if (key === 'perCapita') return `<td>$${num(c.perCapita)}</td>`;
    if (key === 'pop') return `<td>${num(c.pop)}</td>`;
    if (key === 'growth') return `<td class="${c.growth < 0 ? 'neg' : ''}">${pct(c.growth)}</td>`;
    return '<td></td>';
  };

  return `
  <section class="pagehead">
    <p class="eyebrow">World comparison</p>
    <h1>Five economies, one yardstick</h1>
    <p class="lede">The world’s five largest economies produced about half of world GDP in 2024.
    The United States leads at market exchange rates; China leads at purchasing power parity —
    and India, fifth by nominal GDP, is third by PPP.</p>
  </section>

  <section class="card">
    <h2>Choose an indicator</h2>
    <div class="pills" role="group" aria-label="Choose indicator">
      ${COMPARE_METRICS.map((m) => `<button type="button" class="pill${m.id === metric.id ? ' active' : ''}" data-action="compare-metric" data-metric="${m.id}" aria-pressed="${m.id === metric.id}">${esc(m.label)}</button>`).join('')}
    </div>
    <div class="country-picks" role="group" aria-label="Choose economies to show">
      ${COMPARE.map((c) => `<label class="pick"><input type="checkbox" data-action="compare-country" data-code="${c.code}" ${hidden.has(c.code) ? '' : 'checked'}> <span class="swatch" style="background:${c.colour}"></span>${esc(c.name)}</label>`).join('')}
    </div>
    ${visible.length === 0
      ? '<p class="empty">No economies selected — tick at least one above to see the chart and table.</p>'
      : figure(chartHtml, caption, '')}
    <p class="fineprint">Tip: tap a column heading in the table below to sort it.</p>
  </section>

  <section class="card">
    <h2>The five economies in 2024</h2>
    <div class="tablewrap"><table class="sortable">
      <thead><tr>${cols.map((col) => `<th scope="col"><button type="button" class="sortbtn" data-action="compare-sort" data-key="${col.key}" aria-label="Sort by ${esc(col.label)}">${esc(col.label)}${arrow(col.key)}</button></th>`).join('')}</tr></thead>
      <tbody>
        ${sorted.map((c) => `<tr>${cols.map((col) => cell(c, col.key)).join('')}</tr>`).join('')}
      </tbody>
    </table></div>
    ${SRC('World Bank, World Development Indicators, 2024 (NY.GDP.MKTP.CD, NY.GDP.MKTP.PP.CD, NY.GDP.PCAP.CD, SP.POP.TOTL, NY.GDP.MKTP.KD.ZG).')}
    <p class="fineprint">Notes: WDI population is mid-year — for China that is 1,408.98 million,
    against the NBS year-end figure of 1,408.28 million. The United States’ nominal and PPP figures
    are identical by definition: the international dollar is anchored to US prices. Together the five
    economies are about 54% of world GDP (world total ≈ US$111.7 trn, WDI 2024).</p>
  </section>

  <section class="card">
    <h2>How to read nominal vs PPP</h2>
    <p><strong>Nominal GDP</strong> converts output at market exchange rates. It answers: how much
    weight does this economy carry in world markets? <strong>PPP GDP</strong> converts with price levels
    instead — a haircut costs less in Beijing than in New York, so the same output buys more at home.
    It answers: how much do people’s incomes actually buy? Neither is “the real size”; they answer
    different questions, which is why this page shows both.</p>
  </section>`;
}

// ---------------------------------------------------------------------------
// Sources & methods
// ---------------------------------------------------------------------------
export function renderSources() {
  return `
  <section class="pagehead">
    <p class="eyebrow">Sources &amp; methods</p>
    <h1>Where every number comes from</h1>
    <p class="lede">Two publishers supply this whole site. If a figure on any page has no source
    next to it, treat it as a mistake — every number here is traceable to one of the publications below.</p>
  </section>

  <section aria-label="Sources">
    ${SOURCES.map((s) => `
    <article class="source">
      <h2>${esc(s.publisher)}</h2>
      <p class="source-title">${esc(s.title)}</p>
      <p class="source-meta">Published ${esc(s.date)}</p>
      <p><strong>Covers:</strong> ${esc(s.covers)}</p>
      <p class="fineprint">${esc(s.note)}</p>
    </article>`).join('')}
  </section>

  <section class="card">
    <h2>Methods and limits</h2>
    <ul class="methods">
      ${METHODS.map((m) => `<li>${esc(m)}</li>`).join('')}
    </ul>
    <p class="fineprint">This site is an independent presentation of published statistics. It is not
    affiliated with, or endorsed by, the National Bureau of Statistics of China or the World Bank,
    and it copies no branding, text or images from either.</p>
  </section>`;
}

export const PAGES = {
  home: renderHome,
  population: renderPopulation,
  economy: renderEconomy,
  work: renderWork,
  compare: renderCompare,
  sources: renderSources,
};
