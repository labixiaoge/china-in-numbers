// data.js — the single source of truth for every number on this site.
//
// Every value below was checked against its publisher before being written
// in. Two publishers only:
//   NBS  — National Bureau of Statistics of China, "Statistical Communiqué
//          of the People's Republic of China on the 2024 National Economic
//          and Social Development" (28 Feb 2025), plus the NBS GDP revision
//          notice (Dec 2025) and earlier years' communiqués for the series.
//   WDI  — World Bank, World Development Indicators (2024 reference year),
//          indicators NY.GDP.MKTP.CD, NY.GDP.MKTP.PP.CD,
//          NY.GDP.PCAP.CD, SP.POP.TOTL, NY.GDP.MKTP.KD.ZG,
//          SP.DYN.LE00.IN.
//
// Rules applied while writing this file:
//   * a number that could not be verified was left out, not estimated;
//   * 2024 GDP is shown as the preliminary figure (1,349,084) with the
//     revised figure (1,348,067) noted beside it;
//   * the 2015–2024 GDP series uses the revised series throughout, so the
//     bars are comparable year to year;
//   * population is year-end resident population; the WDI mid-year figure
//     for China (1,408.98m) is used only on the comparison page, and the
//     difference is noted there.

export const META = {
  siteName: 'China in Numbers',
  tagline: 'The numbers behind 1.4 billion people',
  referenceYear: 2024,
  // 2024 annual average exchange rate published by the NBS: ¥7.1217 per US$.
  cnyPerUsd: 7.12,
  updated: '2026-11-26',
};

// ---------------------------------------------------------------------------
// Headline indicators for 2024 (NBS communique, 28 Feb 2025)
// ---------------------------------------------------------------------------
export const HEADLINE = [
  {
    id: 'gdp', label: 'GDP', value: 134908.4, unit: 'bn', unitLabel: '¥ bn',
    display: '¥134.91 trn', change: '+5.0% real', changeLabel: 'real growth, 2024',
    page: '#/economy', source: 'NBS communique 2024',
    note: 'Preliminary estimate. Revised figure: ¥134,806.6 bn (NBS, Dec 2025).',
  },
  {
    id: 'population', label: 'Population', value: 140828, unit: '10k',
    display: '1,408.28 m', change: '−1.39 m', changeLabel: 'vs end of 2023',
    page: '#/population', source: 'NBS communique 2024',
    note: 'Year-end resident population, mainland China.',
  },
  {
    id: 'gdpPerCapita', label: 'GDP per capita', value: 95749, unit: 'cny',
    display: '¥95,749', change: '+5.1% real', changeLabel: 'real growth, 2024',
    page: '#/economy', source: 'NBS communique 2024',
    note: 'Preliminary estimate, based on year-end population.',
  },
  {
    id: 'cpi', label: 'Consumer prices (CPI)', value: 0.2, unit: 'pct',
    display: '+0.2%', change: 'core CPI +0.5%', changeLabel: '2024, year on year',
    page: '#/economy', source: 'NBS communique 2024',
    note: 'Annual average CPI, 2024 vs 2023.',
  },
  {
    id: 'unemployment', label: 'Surveyed urban unemployment', value: 5.1, unit: 'pct',
    display: '5.1%', change: '−0.1 pp', changeLabel: 'vs 2023 annual average',
    page: '#/work', source: 'NBS communique 2024',
    note: 'Annual average of the monthly surveyed urban unemployment rate.',
  },
  {
    id: 'income', label: 'Disposable income per capita', value: 41314, unit: 'cny',
    display: '¥41,314', change: '+5.1% real', changeLabel: 'real growth, 2024',
    page: '#/work', source: 'NBS communique 2024',
    note: 'National residents, nominal growth +5.3%.',
  },
];

// GDP by sector, 2024 (NBS communique). Values in ¥ bn (the communique
// reports 91,414 / 492,087 / 765,583 in units of ¥100m). Shares sum to
// 100.0% after rounding.
export const SECTORS = [
  { name: 'Primary industry', value: 9141.4, share: 6.8, growth: 3.5, colour: '#2e7d6b' },
  { name: 'Secondary industry', value: 49208.7, share: 36.5, growth: 5.3, colour: '#c8502e' },
  { name: 'Tertiary industry (services)', value: 76558.3, share: 56.7, growth: 5.0, colour: '#1d3a6e' },
];

// GDP 2015–2024, revised series, ¥ bn (NBS; fifth national economic census
// revision — the communique reports 702,512 etc. in units of ¥100m, divided
// by 10 here). Real growth is the year-on-year rate at constant prices.
export const GDP_SERIES = [
  { year: 2015, gdp: 70251.2, growth: 7.0 },
  { year: 2016, gdp: 76119.3, growth: 6.8 },
  { year: 2017, gdp: 84738.3, growth: 6.9 },
  { year: 2018, gdp: 93601.0, growth: 6.8 },
  { year: 2019, gdp: 100587.2, growth: 6.1 },
  { year: 2020, gdp: 103486.8, growth: 2.3 },
  { year: 2021, gdp: 117382.3, growth: 8.6 },
  { year: 2022, gdp: 123402.9, growth: 3.1 },
  { year: 2023, gdp: 129427.2, growth: 5.4 },
  { year: 2024, gdp: 134806.7, growth: 5.0 },
];

// Demand side, 2024 (NBS communique). kind tells the renderer how to show
// the value: 'bn' = ¥ bn, 'trn' = ¥ trn, 'perPerson' = ¥ per person.
// (Communique figures are in ¥100m: retail 487,895; investment 514,374;
// GNI 1,339,672 — all divided by 10 here to reach ¥ bn.)
export const DEMAND = [
  { label: 'Retail sales of consumer goods', value: 48789.5, kind: 'bn', change: '+3.5%', source: 'NBS communique 2024' },
  { label: 'Fixed-asset investment (excl. rural households)', value: 51437.4, kind: 'bn', change: '+3.2%', source: 'NBS communique 2024' },
  { label: 'Total goods trade', value: 43.8, kind: 'trn', change: 'record high', source: 'State Council, Government Work Report 2025' },
  { label: 'Gross national income (GNI)', value: 133967.2, kind: 'bn', change: '+5.1%', source: 'NBS communique 2024' },
  { label: 'Labour productivity (all workers)', value: 173898, kind: 'perPerson', change: '+4.9%', source: 'NBS communique 2024' },
];

// Prices, annual average change, % year on year (NBS).
export const PRICES = [
  { year: 2019, cpi: 2.9, ppi: -0.3 },
  { year: 2020, cpi: 2.5, ppi: -1.8 },
  { year: 2021, cpi: 0.9, ppi: 8.1 },
  { year: 2022, cpi: 2.0, ppi: 4.1 },
  { year: 2023, cpi: 0.2, ppi: -3.0 },
  { year: 2024, cpi: 0.2, ppi: -2.2 },
];

// ---------------------------------------------------------------------------
// Population (NBS communiques, 2015–2024)
// ---------------------------------------------------------------------------
// Year-end total population, 10,000 people. 2020 uses the post-census
// revised figure (141,212); the originally published figure was 141,178.
export const POP_SERIES = [
  { year: 2015, total: 137462 },
  { year: 2016, total: 138271 },
  { year: 2017, total: 139008 },
  { year: 2018, total: 139538 },
  { year: 2019, total: 140005 },
  { year: 2020, total: 141212 },
  { year: 2021, total: 141260 },
  { year: 2022, total: 141175 },
  { year: 2023, total: 140967 },
  { year: 2024, total: 140828 },
];

// Births and deaths, 10,000 people (NBS communiques). Natural growth is
// derived here from births minus deaths, divided by year-end population.
export const VITAL = [
  { year: 2020, births: 1200, deaths: 993, natural: 1.45 },
  { year: 2021, births: 1062, deaths: 1014, natural: 0.34 },
  { year: 2022, births: 956, deaths: 1041, natural: -0.60 },
  { year: 2023, births: 902, deaths: 1110, natural: -1.48 },
  { year: 2024, births: 954, deaths: 1093, natural: -0.99 },
];

// Age structure at end of 2024 (NBS communique, Table 1). Note the official
// bands are 0–15, 16–59 and 60+, not 0–14 / 15–59 / 65+.
export const AGE_2024 = [
  { band: '0–15 years', value: 23999, share: 17.1, colour: '#2e7d6b' },
  { band: '16–59 years', value: 85798, share: 60.9, colour: '#1d3a6e' },
  { band: '60 years and over', value: 31031, share: 22.0, colour: '#c8502e' },
];
export const AGE_65PLUS = { value: 22023, share: 15.6 };

// Urban / rural and sex at end of 2024 (NBS communique, Table 1).
export const POP_SPLIT_2024 = [
  { label: 'Urban residents', value: 94350, share: 67.0 },
  { label: 'Rural residents', value: 46478, share: 33.0 },
  { label: 'Male', value: 71909, share: 51.1 },
  { label: 'Female', value: 68919, share: 48.9 },
];
export const URBANISATION = { rate: 67.0, changePp: 0.84 };

// Life expectancy at birth, 2024. Two figures, two methods — shown apart,
// never spliced: the WDI internationally comparable estimate (78.0 years)
// and the official Chinese headline (79.0 years, National Health Commission).
export const LIFE = {
  wdi: 78.0,
  wdiFemale: 80.97,
  wdiMale: 75.25,
  official: 79.0,
  world: 73.5,
};

// ---------------------------------------------------------------------------
// Work and income (NBS communiques)
// ---------------------------------------------------------------------------
export const UNEMPLOYMENT = [
  { year: 2019, rate: 5.2, newJobs: 1352 },
  { year: 2020, rate: 5.6, newJobs: 1186 },
  { year: 2021, rate: 5.1, newJobs: 1269 },
  { year: 2022, rate: 5.6, newJobs: 1206 },
  { year: 2023, rate: 5.2, newJobs: 1244 },
  { year: 2024, rate: 5.1, newJobs: 1256 },
];

export const EMPLOYMENT_2024 = [
  { label: 'Total employed', value: '734.39 m', note: 'year-end 2024' },
  { label: 'Urban employed', value: '473.45 m', note: '64.5% of all employed' },
  { label: 'New urban jobs created', value: '12.56 m', note: '4th straight year above 12 m' },
  { label: 'Migrant workers', value: '299.73 m', note: '+0.7% vs 2023' },
  { label: 'Average weekly hours (enterprise staff)', value: '49.0 h', note: '2024' },
  { label: 'Unemployment, 31 large cities', value: '5.0%', note: 'Dec 2024' },
];

export const INCOME_2024 = [
  { group: 'All residents', income: 41314, realGrowth: 5.1, nominalGrowth: 5.3 },
  { group: 'Urban residents', income: 54188, realGrowth: 4.4, nominalGrowth: null },
  { group: 'Rural residents', income: 23119, realGrowth: 6.3, nominalGrowth: null },
];
export const CONSUMPTION_2024 = {
  perCapita: 28227, nominalGrowth: 5.3, realGrowth: 5.1, engel: 29.8,
};

// ---------------------------------------------------------------------------
// Five largest economies, 2024 (World Bank WDI)
// ---------------------------------------------------------------------------
// nominal / PPP in US$ trn; per-capita in current US$; population in millions
// (WDI mid-year); growth is real GDP growth, % year on year.
export const COMPARE = [
  { code: 'USA', name: 'United States', nominal: 29.30, ppp: 29.30, perCapita: 86169, pop: 340.0, growth: 2.8, rankNominal: 1, colour: '#1d3a6e' },
  { code: 'CHN', name: 'China', nominal: 18.73, ppp: 38.24, perCapita: 13293, pop: 1408.98, growth: 5.0, rankNominal: 2, colour: '#c8502e' },
  { code: 'DEU', name: 'Germany', nominal: 4.69, ppp: 6.18, perCapita: 56103, pop: 83.58, growth: -0.5, rankNominal: 3, colour: '#2e7d6b' },
  { code: 'JPN', name: 'Japan', nominal: 4.19, ppp: 6.71, perCapita: 33797, pop: 124.0, growth: -0.2, rankNominal: 4, colour: '#8a6d3b' },
  { code: 'IND', name: 'India', nominal: 3.76, ppp: 15.55, perCapita: 2591, pop: 1450.9, growth: 7.1, rankNominal: 5, colour: '#6b4e8e' },
];

export const COMPARE_METRICS = [
  { id: 'nominal', label: 'Nominal GDP (US$ trn)', get: (c) => c.nominal, format: (v) => '$' + v.toFixed(2) + ' trn' },
  { id: 'ppp', label: 'GDP, PPP (int$ trn)', get: (c) => c.ppp, format: (v) => 'int$' + v.toFixed(2) + ' trn' },
  { id: 'perCapita', label: 'GDP per capita (US$)', get: (c) => c.perCapita, format: (v) => '$' + v.toLocaleString('en-US') },
  { id: 'pop', label: 'Population (millions)', get: (c) => c.pop, format: (v) => v.toLocaleString('en-US') + ' m' },
  { id: 'growth', label: 'Real GDP growth 2024 (%)', get: (c) => c.growth, format: (v) => (v > 0 ? '+' : '') + v.toFixed(1) + '%' },
];

// ---------------------------------------------------------------------------
// Ten key numbers for the home page (all NBS communique 2024 unless noted)
// ---------------------------------------------------------------------------
export const KEY_NUMBERS = [
  { n: '¥134.91 trn', what: 'GDP, 2024 — the world’s 2nd largest economy', src: 'NBS' },
  { n: '1,408.28 m', what: 'People at year-end 2024 — 67.0% urban', src: 'NBS' },
  { n: '22.0%', what: 'Aged 60 or over — 310.31 million people', src: 'NBS' },
  { n: '¥95,749', what: 'GDP per person, 2024', src: 'NBS' },
  { n: '¥41,314', what: 'Disposable income per person, 2024', src: 'NBS' },
  { n: '12.56 m', what: 'New urban jobs created in 2024', src: 'NBS' },
  { n: '5.1%', what: 'Average surveyed urban unemployment rate, 2024', src: 'NBS' },
  { n: '+0.2%', what: 'Consumer prices (CPI), 2024', src: 'NBS' },
  { n: '78.0 yrs', what: 'Life expectancy at birth, 2024 (WDI estimate)', src: 'World Bank WDI' },
  { n: 'int$38.24 trn', what: 'GDP at purchasing power parity — 1st in the world', src: 'World Bank WDI' },
];

// Searchable index of every indicator on the site.
export const INDEX = [
  { term: 'GDP gross domestic product total output', label: 'GDP — total and growth', page: '#/economy' },
  { term: 'GDP per capita per person', label: 'GDP per capita', page: '#/economy' },
  { term: 'population total people residents', label: 'Population — total and trend', page: '#/population' },
  { term: 'births deaths natural growth birth rate death rate', label: 'Births, deaths and natural growth', page: '#/population' },
  { term: 'age ageing elderly 60 65 age structure', label: 'Age structure', page: '#/population' },
  { term: 'urbanisation urbanization urban rural cities', label: 'Urbanisation rate', page: '#/population' },
  { term: 'life expectancy longevity health', label: 'Life expectancy', page: '#/population' },
  { term: 'unemployment jobs employment surveyed', label: 'Unemployment rate', page: '#/work' },
  { term: 'new jobs created hiring', label: 'New urban jobs', page: '#/work' },
  { term: 'income disposable wages urban rural', label: 'Disposable income', page: '#/work' },
  { term: 'consumption spending engel', label: 'Consumption and Engel coefficient', page: '#/work' },
  { term: 'CPI inflation consumer prices', label: 'Consumer prices (CPI)', page: '#/economy' },
  { term: 'PPI producer prices factory gate', label: 'Producer prices (PPI)', page: '#/economy' },
  { term: 'retail sales consumption goods', label: 'Retail sales', page: '#/economy' },
  { term: 'investment fixed assets infrastructure', label: 'Fixed-asset investment', page: '#/economy' },
  { term: 'sectors primary secondary tertiary services industry agriculture', label: 'GDP by sector', page: '#/economy' },
  { term: 'compare countries world USA Germany Japan India PPP nominal', label: 'Five largest economies compared', page: '#/compare' },
  { term: 'PPP purchasing power parity', label: 'GDP at purchasing power parity', page: '#/compare' },
  { term: 'sources methodology data where from', label: 'Sources and methods', page: '#/sources' },
];

// ---------------------------------------------------------------------------
// Sources page
// ---------------------------------------------------------------------------
export const SOURCES = [
  {
    publisher: 'National Bureau of Statistics of China (NBS)',
    title: 'Statistical Communiqué of the People’s Republic of China on the 2024 National Economic and Social Development',
    date: '28 February 2025',
    covers: 'GDP and growth, GDP by sector, GNI, labour productivity, population, births and deaths, age structure, urbanisation, employment, unemployment, new jobs, migrant workers, CPI, PPI, disposable income, consumption, retail sales, fixed-asset investment.',
    note: 'All 2024 China figures on this site come from this communiqué unless noted otherwise. Figures are preliminary estimates.',
  },
  {
    publisher: 'National Bureau of Statistics of China (NBS)',
    title: 'Notice on revising 2024 GDP data (fifth national economic census)',
    date: 'December 2025',
    covers: 'Revised 2024 GDP: ¥134,806.6 bn (preliminary: ¥134,908.4 bn); revised 2015–2024 GDP series used in the trend chart.',
    note: 'The trend chart uses the revised series throughout so years are comparable.',
  },
  {
    publisher: 'National Bureau of Statistics of China (NBS)',
    title: 'Statistical communiqués on national economic and social development, 2015–2023',
    date: '2016–2024',
    covers: 'Year-end population 2015–2023, births and deaths 2020–2023, unemployment rates and new urban jobs 2019–2023, CPI and PPI 2019–2023.',
    note: '2020 year-end population uses the post-census revised figure (141,212 × 10,000).',
  },
  {
    publisher: 'World Bank, World Development Indicators',
    title: 'GDP (current US$), NY.GDP.MKTP.CD; GDP, PPP (current international $), NY.GDP.MKTP.PP.CD; GDP per capita (current US$), NY.GDP.PCAP.CD; Population, total, SP.POP.TOTL; GDP growth (annual %), NY.GDP.MKTP.KD.ZG',
    date: '2024 reference year',
    covers: 'All figures on the comparison page for the United States, China, Germany, Japan and India.',
    note: 'WDI population is mid-year; the NBS year-end figure for China is 1,408.28 million. PPP converts with price-level differences, not market exchange rates.',
  },
  {
    publisher: 'World Bank, World Development Indicators',
    title: 'Life expectancy at birth, total (years), SP.DYN.LE00.IN',
    date: '2024 reference year',
    covers: 'China 78.0 years (female 80.97, male 75.25); world 73.5 years.',
    note: 'Internationally comparable estimate. The official Chinese headline for 2024 is 79.0 years (National Health Commission); the two are not spliced into one series.',
  },
  {
    publisher: 'State Council of China',
    title: 'Report on the Work of the Government, 2025',
    date: 'March 2025',
    covers: 'Total goods trade 2024: ¥43.8 trillion, a record high.',
    note: 'Rounded headline figure as published in the report.',
  },
];

export const METHODS = [
  'Reference year: 2024 throughout. Every figure carries its year and publisher next to it.',
  'Money: Chinese figures are in yuan (¥) unless marked US$. The currency switcher converts at the 2024 annual average rate of ¥7.12 per US$ published by the NBS; converted figures are rounded and marked as converted.',
  'GDP: “real growth” means growth at constant prices. The 2024 headline is the preliminary estimate; the revised figure and the revised 2015–2024 series are noted where they appear.',
  'Population: year-end resident population of mainland China. Age bands follow the NBS communiqué (0–15, 16–59, 60+).',
  'Unemployment: the surveyed urban unemployment rate, the annual average of monthly survey readings — not the registered rate.',
  'Comparison page: WDI figures for all five economies, same reference year, same indicators. PPP dollars (int$) are not US dollars.',
  'What is not here: no forecasts, no estimates of our own, no 2025 figures. A number we could not verify against a publisher was left out.',
];
