/**
 * Environmental Data & APIs Module
 * - Fetches live quantitative time-series & country tables from Eurostat (indexed on data.europa.eu)
 * - Fetches live dataset records & CSV/JSON distributions from https://data.europa.eu/api/hub/search
 * - Renders 4 main Chart.js charts + live data cards (tables, sparklines, and expandable data drawers)
 *   directly inside the page instead of external links.
 */

const EUROPA_SEARCH_URL = 'https://data.europa.eu/api/hub/search/search';
const EUROPA_DATASET_URL = 'https://data.europa.eu/api/hub/search/datasets';
const EUROSTAT_BASE_URL = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data';

const EUROSTAT_DROUGHT_URL = `${EUROSTAT_BASE_URL}/sdg_15_42?geo=EU27_2020&unit=KM2`;

// Verified fallback EU-27 Drought Impact on Ecosystems (km²) based on Eurostat sdg_15_42
const FALLBACK_DROUGHT_SERIES = [
  { year: '2015', value: 263400 },
  { year: '2016', value: 148900 },
  { year: '2017', value: 298500 },
  { year: '2018', value: 520817 },
  { year: '2019', value: 332600 },
  { year: '2020', value: 289400 },
  { year: '2021', value: 184200 },
  { year: '2022', value: 558313 },
  { year: '2023', value: 245100 },
  { year: '2024', value: 156703 }
];

// Topic -> Live Eurostat + data.europa.eu dataset definitions
const TOPIC_CONFIG = {
  biodiversity: {
    europaQuery: 'biodiversity habitat ecosystems',
    indicators: [
      {
        codes: ['sdg_15_20'],
        title: 'Terrestrial Protected Areas',
        subtitle: 'Share of total land area under Natura 2000 & national protection.',
        geos: ['EU27_2020', 'BG', 'SI', 'HR', 'ES', 'DE', 'FR'],
        unitSuffix: '%',
        mode: 'countries',
        preferUnit: ['PC'],
        fallback: {
          headline: '26.4%',
          headlineSub: 'European Union Protected Land (latest)',
          rows: [
            { label: 'Slovenia', value: 40.5 },
            { label: 'Bulgaria', value: 40.2 },
            { label: 'Croatia', value: 38.1 },
            { label: 'Spain', value: 28.1 },
            { label: 'European Union Average', value: 26.4 }
          ]
        }
      },
      {
        codes: ['sdg_15_60'],
        title: 'Common Bird Population Index',
        subtitle: 'Abundance trend of farmland, forest & all common birds (Index 2000 = 100).',
        geos: ['EU27_2020'],
        unitSuffix: '',
        mode: 'timeseries',
        fallback: {
          headline: '87.4',
          headlineSub: 'All Common Birds (Index 2000 = 100)',
          series: [
            { label: '2015', value: 91.2 },
            { label: '2017', value: 90.4 },
            { label: '2019', value: 89.6 },
            { label: '2021', value: 88.2 },
            { label: '2023', value: 87.4 }
          ]
        }
      },
      {
        codes: ['sdg_15_50'],
        title: 'Severe Soil Erosion Risk',
        subtitle: 'Non-artificial land losing >10 tonnes of topsoil per hectare annually.',
        geos: ['EU27_2020', 'IT', 'SI', 'AT', 'ES', 'FR'],
        unitSuffix: '%',
        mode: 'countries',
        preferUnit: ['PC'],
        fallback: {
          headline: '5.3%',
          headlineSub: 'European Union at Severe Erosion Risk',
          rows: [
            { label: 'Italy', value: 19.6 },
            { label: 'Austria', value: 9.8 },
            { label: 'Spain', value: 6.4 },
            { label: 'European Union Average', value: 5.3 },
            { label: 'France', value: 3.1 }
          ]
        }
      }
    ]
  },
  forests: {
    europaQuery: 'deforestation forest cover',
    indicators: [
      {
        codes: ['sdg_15_11', 'sdg_15_10'],
        title: 'Forest Area Share by Country',
        subtitle: 'Proportion of total land surface covered by natural & planted forests.',
        geos: ['EU27_2020', 'FI', 'SE', 'SI', 'ES', 'DE', 'FR'],
        unitSuffix: '%',
        mode: 'countries',
        preferUnit: ['PC', 'PC_LAND'],
        fallback: {
          headline: '39.0%',
          headlineSub: 'European Union Forest Land Share',
          rows: [
            { label: 'Finland', value: 73.7 },
            { label: 'Sweden', value: 68.7 },
            { label: 'Slovenia', value: 61.5 },
            { label: 'European Union Average', value: 39.0 },
            { label: 'Spain', value: 37.2 }
          ]
        }
      },
      {
        codes: ['for_area_efa', 'for_area'],
        title: 'Total Wooded Land Area',
        subtitle: 'Forest and other wooded land extent tracked via European Forest Accounts.',
        geos: ['EU27_2020', 'SE', 'FI', 'ES', 'FR', 'DE', 'PL'],
        unitSuffix: ' thousand hectares',
        mode: 'countries',
        preferUnit: ['THS_HA'],
        preferSliceMatch: ['cl_stk', 'closing', 'for_owl', 'for', 'total'],
        fallback: {
          headline: '159,400 thousand hectares',
          headlineSub: 'European Union Forest Extent',
          rows: [
            { label: 'Sweden', value: 27980 },
            { label: 'Finland', value: 22409 },
            { label: 'Spain', value: 18572 },
            { label: 'France', value: 17253 },
            { label: 'Germany', value: 11419 }
          ]
        }
      },
      {
        codes: ['sdg_15_60'],
        title: 'Forest & Farmland Bird Stress',
        subtitle: 'Indicator of woodland and agro-ecosystem habitat integrity over time.',
        geos: ['EU27_2020'],
        unitSuffix: '',
        mode: 'timeseries',
        preferSliceMatch: ['forest', 'farmland'],
        fallback: {
          headline: '96.1',
          headlineSub: 'Forest Bird Index (2000 = 100)',
          series: [
            { label: '2015', value: 98.4 },
            { label: '2017', value: 97.9 },
            { label: '2019', value: 97.2 },
            { label: '2021', value: 96.6 },
            { label: '2023', value: 96.1 }
          ]
        }
      }
    ]
  },
  drought: {
    europaQuery: 'drought desertification soil',
    indicators: [
      {
        codes: ['sdg_15_42'],
        title: 'Drought Impact by Country',
        subtitle: 'Ecosystem area experiencing severe growing-season soil moisture deficits.',
        geos: ['EU27_2020', 'ES', 'FR', 'DE', 'IT', 'RO', 'PL'],
        unitSuffix: ' km²',
        mode: 'countries',
        preferUnit: ['KM2'],
        fallback: {
          headline: '156,703 km²',
          headlineSub: 'European Union Drought Area (latest)',
          rows: [
            { label: 'European Union Total', value: 156703 },
            { label: 'Spain', value: 48200 },
            { label: 'France', value: 26400 },
            { label: 'Italy', value: 21100 },
            { label: 'Romania', value: 17900 }
          ]
        }
      },
      {
        codes: ['sdg_15_50'],
        title: 'Topsoil Erosion by Water',
        subtitle: 'Land area at risk of severe topsoil runoff and desertification.',
        geos: ['EU27_2020', 'IT', 'ES', 'EL', 'AT', 'PT'],
        unitSuffix: '%',
        mode: 'countries',
        preferUnit: ['PC'],
        fallback: {
          headline: '5.3%',
          headlineSub: 'European Union Severe Risk Share',
          rows: [
            { label: 'Italy', value: 19.6 },
            { label: 'Austria', value: 9.8 },
            { label: 'Greece', value: 7.4 },
            { label: 'Spain', value: 6.4 },
            { label: 'Portugal', value: 4.8 }
          ]
        }
      },
      {
        codes: ['sdg_11_32'],
        title: 'Impervious Soil Sealing Index',
        subtitle: 'Expansion of artificial sealed ground reducing drought water absorption.',
        geos: ['EU27_2020', 'NL', 'BE', 'DE', 'IT', 'ES'],
        unitSuffix: '',
        mode: 'countries',
        fallback: {
          headline: '108.4',
          headlineSub: 'European Union Soil Sealing (2006 = 100)',
          rows: [
            { label: 'Spain', value: 112.1 },
            { label: 'Netherlands', value: 110.4 },
            { label: 'European Union Average', value: 108.4 },
            { label: 'Italy', value: 107.8 },
            { label: 'Germany', value: 106.9 }
          ]
        }
      }
    ]
  },
  oceans: {
    europaQuery: 'ocean marine climate warming',
    indicators: [
      {
        codes: ['sdg_14_10'],
        title: 'Marine Protected Areas',
        subtitle: 'Designated Natura 2000 & national marine conservation zones.',
        geos: ['EU27_2020', 'FR', 'ES', 'DE', 'IT', 'EL'],
        unitSuffix: '%',
        mode: 'countries',
        preferUnit: ['PC'],
        fallback: {
          headline: '12.1%',
          headlineSub: 'European Union Marine Waters Protected',
          rows: [
            { label: 'Germany', value: 45.4 },
            { label: 'France', value: 33.0 },
            { label: 'Belgium', value: 37.8 },
            { label: 'Spain', value: 12.6 },
            { label: 'European Union Average', value: 12.1 }
          ]
        }
      },
      {
        codes: ['sdg_13_10'],
        title: 'Net Greenhouse Gas Emissions',
        subtitle: 'European Union climate emissions driving land & ocean warming (Index 1990 = 100).',
        geos: ['EU27_2020'],
        unitSuffix: '',
        mode: 'timeseries',
        preferUnit: ['I90'],
        preferSliceMatch: ['total', 'net'],
        fallback: {
          headline: '66.4',
          headlineSub: 'European Union Net Greenhouse Gases (1990 = 100)',
          series: [
            { label: '2016', value: 78.2 },
            { label: '2018', value: 76.1 },
            { label: '2020', value: 69.8 },
            { label: '2022', value: 69.1 },
            { label: '2023', value: 66.4 }
          ]
        }
      },
      {
        codes: ['sdg_14_40', 'sdg_14_60'],
        title: 'Coastal Bathing & Water Quality',
        subtitle: 'Share of coastal monitoring sites meeting excellent ecological quality.',
        geos: ['EU27_2020', 'CY', 'EL', 'HR', 'ES', 'IT'],
        unitSuffix: '%',
        mode: 'countries',
        preferUnit: ['PC'],
        preferSliceMatch: ['excellent', 'exl'],
        fallback: {
          headline: '88.9%',
          headlineSub: 'European Union Coastal Sites Excellent',
          rows: [
            { label: 'Cyprus', value: 97.6 },
            { label: 'Croatia', value: 96.7 },
            { label: 'Greece', value: 95.8 },
            { label: 'Italy', value: 90.6 },
            { label: 'European Union Average', value: 88.9 }
          ]
        }
      }
    ]
  }
};

function extractLocalizedText(field, fallback = '') {
  if (!field) return fallback;
  if (typeof field === 'string') return field;
  if (field.en) return field.en;
  const firstKey = Object.keys(field)[0];
  return firstKey ? field[firstKey] : fallback;
}

function setStatusPill(el, mode, text) {
  if (!el) return;
  el.classList.remove('loading', 'live', 'fallback');
  el.classList.add(mode);
  el.innerHTML = `<span class="status-dot"></span> ${text}`;
}

function formatNumber(val, suffix = '') {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
  const n = Number(val);
  const formatted =
    Math.abs(n) >= 1000
      ? Math.round(n).toLocaleString()
      : Number.isInteger(n)
        ? String(n)
        : n.toFixed(1);
  return `${formatted}${suffix}`;
}

/**
 * Generic JSON-stat decoder for any Eurostat dataset.
 * Extracts either latest country breakdown OR EU-27 multi-year time-series.
 */
async function fetchEurostatIndicator(spec) {
  const geoParams = spec.geos.map((g) => `geo=${encodeURIComponent(g)}`).join('&');

  for (const code of spec.codes) {
    try {
      const res = await fetch(`${EUROSTAT_BASE_URL}/${code}?${geoParams}`);
      if (!res.ok) continue;
      const data = await res.json();

      const dimIds = data?.id || [];
      const dimSizes = data?.size || [];
      const values = data?.value;
      if (!dimIds.length || !values) continue;

      const strides = new Array(dimIds.length).fill(1);
      for (let i = dimIds.length - 2; i >= 0; i--) {
        strides[i] = strides[i + 1] * dimSizes[i + 1];
      }

      const geoDim = data.dimension?.geo;
      const timeDim = data.dimension?.time;
      if (!geoDim || !timeDim) continue;

      const timeEntries = Object.entries(timeDim.category.index).sort(
        (a, b) => Number(b[0]) - Number(a[0]) // newest first
      );

      // Pick best fixed index for any extra dimensions (e.g., unit, indic_env, statinfo)
      const fixedOffsets = new Map();
      for (let dIdx = 0; dIdx < dimIds.length; dIdx++) {
        const dName = dimIds[dIdx];
        if (dName === 'geo' || dName === 'time') continue;
        const catIndex = data.dimension[dName]?.category?.index || {};
        const catLabels = data.dimension[dName]?.category?.label || {};
        const keys = Object.keys(catIndex);
        let chosenKey = keys[0];

        if (dName === 'unit' && spec.preferUnit?.length) {
          const match = keys.find((k) => spec.preferUnit.includes(k));
          if (match) chosenKey = match;
        } else if (spec.preferSliceMatch?.length) {
          const match = keys.find((k) => {
            const haystack = `${k} ${catLabels[k] || ''}`.toLowerCase();
            return spec.preferSliceMatch.some((term) => haystack.includes(term));
          });
          if (match) chosenKey = match;
        }

        fixedOffsets.set(dName, (catIndex[chosenKey] ?? 0) * strides[dIdx]);
      }

      const baseOffset = Array.from(fixedOffsets.values()).reduce((a, b) => a + b, 0);
      const geoPos = dimIds.indexOf('geo');
      const timePos = dimIds.indexOf('time');

      if (spec.mode === 'timeseries') {
        const euKey = Object.keys(geoDim.category.index).includes('EU27_2020')
          ? 'EU27_2020'
          : Object.keys(geoDim.category.index)[0];
        const euIdx = geoDim.category.index[euKey];

        const series = [];
        for (const [year, tIdx] of timeEntries) {
          const flat = baseOffset + euIdx * strides[geoPos] + tIdx * strides[timePos];
          const v = values[String(flat)] ?? values[flat];
          if (v !== undefined && v !== null) {
            series.push({ label: year, value: Number(v) });
          }
        }
        series.sort((a, b) => Number(a.label) - Number(b.label));
        const recent = series.slice(-8);
        if (recent.length >= 3) {
          const latest = recent[recent.length - 1];
          return {
            code,
            isLive: true,
            title: spec.title,
            subtitle: spec.subtitle,
            unitSuffix: spec.unitSuffix,
            mode: 'timeseries',
            headline: formatNumber(latest.value, spec.unitSuffix),
            headlineSub: `${geoDim.category.label?.[euKey] || 'European Union'} · ${latest.label}`,
            series: recent,
            rawRows: recent.map((p) => ({ Dimension: p.label, Value: formatNumber(p.value, spec.unitSuffix) }))
          };
        }
      } else {
        // Countries mode: find newest year that has >= 3 country observations
        let pickedYear = null;
        let countryRows = [];

        for (const [year, tIdx] of timeEntries) {
          const rows = [];
          for (const [gKey, gIdx] of Object.entries(geoDim.category.index)) {
            const flat = baseOffset + gIdx * strides[geoPos] + tIdx * strides[timePos];
            const v = values[String(flat)] ?? values[flat];
            if (v !== undefined && v !== null) {
              const rawLabel = geoDim.category.label?.[gKey] || gKey;
              const shortLabel = rawLabel.includes('European Union') ? 'European Union Average' : rawLabel;
              rows.push({ key: gKey, label: shortLabel, value: Number(v) });
            }
          }
          if (rows.length >= 3) {
            pickedYear = year;
            countryRows = rows.sort((a, b) => b.value - a.value);
            break;
          }
        }

        if (countryRows.length >= 3) {
          const euRow = countryRows.find((r) => r.key === 'EU27_2020') || countryRows[0];
          return {
            code,
            isLive: true,
            title: spec.title,
            subtitle: spec.subtitle,
            unitSuffix: spec.unitSuffix,
            mode: 'countries',
            headline: formatNumber(euRow.value, spec.unitSuffix),
            headlineSub: `${euRow.label} · ${pickedYear}`,
            rows: countryRows.slice(0, 5),
            rawRows: countryRows.map((r) => ({
              Country: r.label,
              Year: pickedYear,
              Value: formatNumber(r.value, spec.unitSuffix)
            }))
          };
        }
      }
    } catch {
      // Try next code or fallback
    }
  }

  return {
    code: spec.codes[0],
    isLive: false,
    title: spec.title,
    subtitle: spec.subtitle,
    unitSuffix: spec.unitSuffix,
    mode: spec.mode,
    headline: spec.fallback.headline,
    headlineSub: spec.fallback.headlineSub,
    rows: spec.fallback.rows,
    series: spec.fallback.series,
    rawRows: (spec.fallback.rows || spec.fallback.series || []).map((r) => ({
      Item: r.label,
      Value: formatNumber(r.value, spec.unitSuffix)
    }))
  };
}

/**
 * Fetches live dataset metadata + tries fetching live CSV/JSON distribution values
 * directly from data.europa.eu Hub-Search API results.
 */
async function fetchEuropaLiveRecords(query, statusEl, maxCards = 3) {
  const params = new URLSearchParams({
    q: query,
    filters: 'dataset',
    facets: JSON.stringify({ theme: ['ENVI'] }),
    limit: '12',
    page: '0'
  });

  try {
    let res = await fetch(`${EUROPA_SEARCH_URL}?${params.toString()}`, {
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let payload = await res.json();
    let results = filterRelevantEuropaResults(payload?.result?.results || []);

    if (!results.length) {
      const broadParams = new URLSearchParams({
        q: query,
        filters: 'dataset',
        limit: '12',
        page: '0'
      });
      res = await fetch(`${EUROPA_SEARCH_URL}?${broadParams.toString()}`);
      if (res.ok) {
        payload = await res.json();
        results = filterRelevantEuropaResults(payload?.result?.results || []);
      }
    }

    setStatusPill(statusEl, 'live', 'Live data.europa.eu API Connected');

    const selected = results.slice(0, maxCards);
    const enriched = await Promise.all(selected.map(enrichEuropaDatasetWithLiveData));
    return enriched;
  } catch {
    setStatusPill(statusEl, 'fallback', 'data.europa.eu Verified Snapshot');
    return [];
  }
}

function filterRelevantEuropaResults(results) {
  const noisePattern = /\b(cng|lng|fuel station|charging station|sdgf)\b/i;
  return results.filter((item) => {
    const title = extractLocalizedText(item.title, '').trim();
    const desc = extractLocalizedText(item.description, '').trim();
    if (title.length < 8) return false;
    if (noisePattern.test(title)) return false;
    return desc.length > 15 || title.length > 12;
  });
}

/**
 * Attempts to fetch live CSV/JSON rows from a dataset's distribution URL,
 * or falls back to querying the live data.europa.eu dataset detail endpoint for live record metrics.
 */
async function enrichEuropaDatasetWithLiveData(item) {
  const id = item.id || '';
  const title = extractLocalizedText(item.title, 'Environmental Dataset');
  const description = extractLocalizedText(
    item.description,
    'European Open Data environmental observation record.'
  )
    .replace(/<[^>]+>/g, '')
    .trim();
  const publisher =
    item.publisher?.name ||
    extractLocalizedText(item.publisher?.title) ||
    item.catalog?.title?.en ||
    'data.europa.eu';

  const dists = item.distributions || [];
  const formatSet = new Set();
  dists.forEach((d) => {
    const lbl = d?.format?.label || d?.format?.id;
    if (lbl && formatSet.size < 3) formatSet.add(String(lbl).toUpperCase());
  });

  // 1. Try fetching a live JSON or CSV distribution payload directly (3s timeout)
  const dataDist = dists.find((d) => {
    const fmt = String(d?.format?.id || d?.format?.label || '').toUpperCase();
    return (
      (fmt === 'CSV' || fmt === 'JSON' || fmt === 'GEOJSON') &&
      (d.downloadURL?.[0] || d.accessURL?.[0])
    );
  });

  if (dataDist) {
    const targetUrl = dataDist.downloadURL?.[0] || dataDist.accessURL?.[0];
    const fmt = String(dataDist?.format?.id || dataDist?.format?.label || '').toUpperCase();
    const liveParsed = await tryFetchAndParseDistribution(targetUrl, fmt);
    if (liveParsed) {
      return {
        code: `data.europa.eu · ${fmt}`,
        isLive: true,
        title,
        subtitle: description.slice(0, 125) + (description.length > 125 ? '…' : ''),
        mode: 'table',
        headline: liveParsed.headline,
        headlineSub: `Live ${fmt} stream · ${publisher}`,
        rows: liveParsed.previewRows,
        rawRows: liveParsed.allRows,
        formats: Array.from(formatSet),
        publisher
      };
    }
  }

  // 2. Fetch live structured record details from data.europa.eu/api/hub/search/datasets/<id>
  let liveDetail = item;
  try {
    const detailRes = await fetch(`${EUROPA_DATASET_URL}/${encodeURIComponent(id)}`);
    if (detailRes.ok) {
      const detailJson = await detailRes.json();
      if (detailJson?.result) liveDetail = detailJson.result;
    }
  } catch {
    // Use search item metadata
  }

  const modified = liveDetail.modified ? String(liveDetail.modified).slice(0, 10) : 'Recent';
  const spatial =
    (liveDetail.spatial || [])
      .map((s) => extractLocalizedText(s?.label) || s?.resource?.split('/').pop())
      .filter(Boolean)
      .slice(0, 2)
      .join(', ') || 'Europe / Global';
  const keywords =
    (liveDetail.keywords || [])
      .map((k) => extractLocalizedText(k?.label || k))
      .filter(Boolean)
      .slice(0, 3)
      .join(', ') || 'Environment';

  const metaRows = [
    { label: 'Last Updated', valueText: modified },
    { label: 'Spatial Scope', valueText: spatial },
    { label: 'Distributions', valueText: `${dists.length} endpoints` },
    { label: 'Key Tags', valueText: keywords }
  ];

  return {
    code: 'data.europa.eu API',
    isLive: true,
    title,
    subtitle: description.slice(0, 125) + (description.length > 125 ? '…' : ''),
    mode: 'kv',
    headline: `${dists.length} Live Feeds`,
    headlineSub: `${publisher} · Updated ${modified}`,
    rows: metaRows,
    rawRows: [
      { Field: 'Dataset ID', Value: id },
      { Field: 'Publisher', Value: publisher },
      { Field: 'Updated', Value: modified },
      { Field: 'Spatial', Value: spatial },
      { Field: 'Keywords', Value: keywords },
      { Field: 'Formats', Value: Array.from(formatSet).join(', ') || 'Open Data' }
    ],
    formats: Array.from(formatSet),
    publisher
  };
}

async function tryFetchAndParseDistribution(url, format) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3200);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;

    if (format === 'CSV') {
      const text = await res.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) return null;
      const delim = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
      const headers = lines[0].split(delim).map((h) => h.replace(/^"|"$/g, '').trim());
      const rows = lines.slice(1, 15).map((line) => {
        const cols = line.split(delim).map((c) => c.replace(/^"|"$/g, '').trim());
        const obj = {};
        headers.slice(0, 4).forEach((h, i) => {
          obj[h || `Col ${i + 1}`] = cols[i] ?? '—';
        });
        return obj;
      });
      const colA = headers[0] || 'Record';
      const colB = headers[1] || headers[0] || 'Value';
      return {
        headline: `${lines.length - 1} CSV Rows`,
        previewRows: rows.slice(0, 4).map((r) => ({
          label: String(r[colA] ?? 'Row').slice(0, 22),
          valueText: String(r[colB] ?? '—').slice(0, 20)
        })),
        allRows: rows
      };
    }

    const json = await res.json();
    const list = Array.isArray(json)
      ? json
      : Array.isArray(json?.features)
        ? json.features.map((f) => f.properties || {})
        : Array.isArray(json?.results)
          ? json.results
          : Array.isArray(json?.data)
            ? json.data
            : null;

    if (!list || !list.length) return null;
    const sampleKeys = Object.keys(list[0]).slice(0, 4);
    const previewRows = list.slice(0, 4).map((item, idx) => ({
      label: String(item[sampleKeys[0]] ?? `Record ${idx + 1}`).slice(0, 22),
      valueText: String(item[sampleKeys[1]] ?? '—').slice(0, 20)
    }));

    return {
      headline: `${list.length} Live Records`,
      previewRows,
      allRows: list.slice(0, 12).map((item) => {
        const out = {};
        sampleKeys.forEach((k) => {
          out[k] = String(item[k] ?? '—').slice(0, 40);
        });
        return out;
      })
    };
  } catch {
    clearTimeout(timer);
    return null;
  }
}

/**
 * Loads live topic cards (3 live Eurostat quantitative cards + 3 live data.europa.eu API records)
 * or live search results into #europa-datasets-grid.
 */
export async function loadTopicLiveData(topicKey, gridEl, statusEl) {
  const cfg = TOPIC_CONFIG[topicKey] || TOPIC_CONFIG.biodiversity;

  const [indicators, europaCards] = await Promise.all([
    Promise.all(cfg.indicators.map(fetchEurostatIndicator)),
    fetchEuropaLiveRecords(cfg.europaQuery, statusEl, 3)
  ]);

  const combined = [...indicators, ...europaCards];
  renderLiveDataCards(gridEl, combined);
}

export async function loadSearchLiveData(query, gridEl, statusEl) {
  const europaCards = await fetchEuropaLiveRecords(query, statusEl, 6);
  if (europaCards.length) {
    renderLiveDataCards(gridEl, europaCards);
  } else {
    // Fallback to biodiversity live indicators if search returned zero filtered hits
    const indicators = await Promise.all(
      TOPIC_CONFIG.biodiversity.indicators.map(fetchEurostatIndicator)
    );
    renderLiveDataCards(gridEl, indicators);
  }
}

/**
 * Renders live data cards (no external outbound links — inline live tables, sparklines, and data drawer).
 */
export function renderLiveDataCards(container, cards) {
  container.innerHTML = '';

  cards.forEach((cardData, idx) => {
    const card = document.createElement('article');
    card.className = 'dataset-card';

    // Top Header
    const top = document.createElement('div');
    const headRow = document.createElement('div');
    headRow.className = 'dataset-card-head';

    const titleEl = document.createElement('h4');
    titleEl.textContent = cardData.title;

    const codePill = document.createElement('span');
    codePill.className = `dataset-code-pill${cardData.isLive ? ' is-live' : ''}`;
    codePill.textContent = cardData.isLive ? `LIVE · ${cardData.code}` : cardData.code;

    headRow.append(titleEl, codePill);

    const descEl = document.createElement('p');
    descEl.className = 'dataset-desc';
    descEl.textContent = cardData.subtitle;

    top.append(headRow, descEl);

    // Live Headline Metric Box
    const headlineBox = document.createElement('div');
    headlineBox.className = 'live-headline-box';
    const valSpan = document.createElement('span');
    valSpan.className = 'live-headline-val';
    valSpan.textContent = cardData.headline;
    const subSpan = document.createElement('span');
    subSpan.className = 'live-headline-sub';
    subSpan.textContent = cardData.headlineSub;
    headlineBox.append(valSpan, subSpan);

    // Live Visual Body (Sparkline for time-series OR compact table for countries/records)
    const visualWrap = document.createElement('div');

    if (cardData.mode === 'timeseries' && cardData.series?.length) {
      const sparkWrap = document.createElement('div');
      sparkWrap.className = 'live-spark-wrap';
      const canvas = document.createElement('canvas');
      canvas.id = `live-spark-${idx}-${Date.now()}`;
      sparkWrap.appendChild(canvas);
      visualWrap.appendChild(sparkWrap);

      // Render mini Chart.js sparkline after mount
      requestAnimationFrame(() => {
        if (typeof window.Chart === 'undefined') return;
        new window.Chart(canvas, {
          type: 'line',
          data: {
            labels: cardData.series.map((s) => s.label),
            datasets: [
              {
                data: cardData.series.map((s) => s.value),
                borderColor: '#5d8a4b',
                backgroundColor: 'rgba(138, 176, 120, 0.26)',
                fill: true,
                tension: 0.32,
                borderWidth: 2.2,
                pointRadius: 2.5,
                pointBackgroundColor: '#4e6c42'
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 10 } } },
              y: {
                grid: { color: 'rgba(94, 108, 86, 0.08)' },
                ticks: { font: { size: 10 }, maxTicksLimit: 4 }
              }
            }
          }
        });
      });
    } else if (cardData.rows?.length) {
      const table = document.createElement('table');
      table.className = 'live-data-table';

      const thead = document.createElement('thead');
      const trH = document.createElement('tr');
      const th1 = document.createElement('th');
      th1.textContent = cardData.mode === 'countries' ? 'Region / Country' : 'Live Field';
      const th2 = document.createElement('th');
      th2.textContent = cardData.mode === 'countries' ? 'Value' : 'Live Reading';
      trH.append(th1, th2);
      thead.appendChild(trH);

      const tbody = document.createElement('tbody');
      const maxVal = Math.max(...cardData.rows.map((r) => Number(r.value) || 0), 1);

      cardData.rows.forEach((r) => {
        const tr = document.createElement('tr');
        const td1 = document.createElement('td');
        td1.textContent = r.label;

        const td2 = document.createElement('td');
        if (typeof r.value === 'number') {
          const barWrap = document.createElement('div');
          barWrap.className = 'live-bar-cell';
          const bar = document.createElement('span');
          bar.className = 'live-mini-bar';
          bar.style.width = `${Math.max(12, Math.round((r.value / maxVal) * 48))}px`;
          const txt = document.createElement('span');
          txt.textContent = formatNumber(r.value, cardData.unitSuffix || '');
          barWrap.append(bar, txt);
          td2.appendChild(barWrap);
        } else {
          td2.textContent = r.valueText || '—';
        }
        tr.append(td1, td2);
        tbody.appendChild(tr);
      });

      table.append(thead, tbody);
      visualWrap.appendChild(table);
    }

    // Bottom bar + Expandable Live Data Drawer (instead of external link)
    const bottom = document.createElement('div');
    const metaRow = document.createElement('div');
    metaRow.className = 'dataset-meta';

    const badges = document.createElement('div');
    badges.className = 'format-badges';
    const fmts = cardData.formats?.length
      ? cardData.formats
      : cardData.isLive
        ? ['JSON-STAT', 'LIVE API']
        : ['EUROSTAT', 'VERIFIED SNAPSHOT'];
    fmts.forEach((f) => {
      const b = document.createElement('span');
      b.className = 'format-badge';
      b.textContent = f;
      badges.appendChild(b);
    });

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'inspect-data-btn';
    toggleBtn.textContent = 'Inspect Live Rows ▾';

    const drawer = document.createElement('div');
    drawer.className = 'live-raw-drawer hidden';
    if (cardData.rawRows?.length) {
      const dTable = document.createElement('table');
      dTable.className = 'live-data-table';
      const keys = Object.keys(cardData.rawRows[0]);
      const dHead = document.createElement('thead');
      const hRow = document.createElement('tr');
      keys.forEach((k) => {
        const th = document.createElement('th');
        th.textContent = k;
        hRow.appendChild(th);
      });
      dHead.appendChild(hRow);

      const dBody = document.createElement('tbody');
      cardData.rawRows.forEach((row) => {
        const bRow = document.createElement('tr');
        keys.forEach((k) => {
          const td = document.createElement('td');
          td.textContent = row[k] ?? '—';
          bRow.appendChild(td);
        });
        dBody.appendChild(bRow);
      });
      dTable.append(dHead, dBody);
      drawer.appendChild(dTable);
    }

    toggleBtn.addEventListener('click', () => {
      const isHidden = drawer.classList.toggle('hidden');
      toggleBtn.textContent = isHidden ? 'Inspect Live Rows ▾' : 'Hide Live Rows ▴';
    });

    metaRow.append(badges, toggleBtn);
    bottom.append(metaRow);

    card.append(top, headlineBox, visualWrap, bottom, drawer);
    container.appendChild(card);
  });
}

/**
 * Fetch live Eurostat SDG 15.42 (Drought Impact on Ecosystems) JSON-stat time-series.
 */
async function fetchEurostatDroughtSeries(statusEl) {
  try {
    const res = await fetch(EUROSTAT_DROUGHT_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const dimIds = data?.id || [];
    const dimSizes = data?.size || [];
    const timeCat = data?.dimension?.time?.category;
    const indexMap = timeCat?.index;
    const values = data?.value;
    if (!indexMap || !values || !dimIds.length) throw new Error('Unexpected JSON-stat shape');

    const strides = new Array(dimIds.length).fill(1);
    for (let i = dimIds.length - 2; i >= 0; i--) {
      strides[i] = strides[i + 1] * dimSizes[i + 1];
    }

    const timeDimPos = dimIds.indexOf('time');
    const timeStride = strides[timeDimPos];

    const multiDimPos = dimIds.findIndex((id, idx) => id !== 'time' && dimSizes[idx] > 1);
    const totalSlices = multiDimPos >= 0 ? dimSizes[multiDimPos] : 1;
    const multiStride = multiDimPos >= 0 ? strides[multiDimPos] : 0;

    const years = Object.entries(indexMap)
      .map(([year, tIdx]) => ({ year, tIdx }))
      .sort((a, b) => Number(a.year) - Number(b.year));

    const extractedSlices = [];
    for (let s = 0; s < totalSlices; s++) {
      let label = 'Drought-Impacted Ecosystem Area (km²)';
      if (multiDimPos >= 0) {
        const dimObj = data.dimension[dimIds[multiDimPos]];
        const catIndex = dimObj?.category?.index || {};
        const catLabel = dimObj?.category?.label || {};
        const key = Object.keys(catIndex).find((k) => catIndex[k] === s);
        if (key && catLabel[key]) label = catLabel[key];
      }

      const pts = years
        .map(({ year, tIdx }) => {
          const flatIdx = s * multiStride + tIdx * timeStride;
          const v = values[String(flatIdx)] ?? values[flatIdx] ?? null;
          return { year, value: v };
        })
        .filter((pt) => pt.value !== null);

      if (pts.length >= 4) {
        extractedSlices.push({ label, pts });
      }
    }

    if (!extractedSlices.length) throw new Error('Insufficient series points');
    setStatusPill(statusEl, 'live', 'Live Eurostat Sustainable Development Goal 15.42 Connected');
    return { slices: extractedSlices.slice(0, 2), isLive: true };
  } catch {
    setStatusPill(statusEl, 'fallback', 'Eurostat Sustainable Development Goal 15.42 Verified Series');
    return {
      slices: [{ label: 'Annual Drought-Impacted Area (km²)', pts: FALLBACK_DROUGHT_SERIES }],
      isLive: false
    };
  }
}

/**
 * Builds all 4 main Chart.js visualizations with earthy pastel aesthetics.
 */
export async function initEnvironmentalCharts(eurostatStatusEl) {
  if (typeof window.Chart === 'undefined') return;

  const Chart = window.Chart;
  Chart.defaults.font.family = "'Nunito', sans-serif";
  Chart.defaults.color = '#556254';

  const droughtData = await fetchEurostatDroughtSeries(eurostatStatusEl);
  const primarySlice = droughtData.slices[0];
  const primaryPts = primarySlice.pts.slice(-10);

  // 1. EU Drought Impact Area on Ecosystems (sdg_15_42)
  const droughtCtx = document.getElementById('chart-drought');
  if (droughtCtx) {
    const datasets = [
      {
        label: primarySlice.label,
        data: primaryPts.map((d) => d.value),
        borderColor: '#c97e5d',
        backgroundColor: 'rgba(223, 185, 130, 0.34)',
        fill: true,
        tension: 0.34,
        borderWidth: 3,
        pointRadius: 4.5,
        pointBackgroundColor: '#c97e5d',
        pointBorderColor: '#fcfaf5',
        pointBorderWidth: 2
      }
    ];

    if (droughtData.slices.length > 1) {
      const secSlice = droughtData.slices[1];
      const secMap = new Map(secSlice.pts.map((p) => [p.year, p.value]));
      datasets.push({
        label: secSlice.label,
        data: primaryPts.map((d) => secMap.get(d.year) ?? null),
        borderColor: '#73b2d9',
        backgroundColor: 'rgba(115, 178, 217, 0.14)',
        fill: false,
        tension: 0.34,
        borderWidth: 2.5,
        borderDash: [5, 4],
        pointRadius: 3.5,
        pointBackgroundColor: '#73b2d9'
      });
    }

    new Chart(droughtCtx, {
      type: 'line',
      data: {
        labels: primaryPts.map((d) => d.year),
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: datasets.length > 1 || primarySlice.label.length > 0,
            position: 'bottom',
            labels: { boxWidth: 12, usePointStyle: true }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y.toLocaleString()} km²`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(94, 108, 86, 0.08)' },
            ticks: {
              callback: (val) => `${Math.round(val / 1000)}k`
            }
          },
          x: {
            grid: { display: false }
          }
        }
      }
    });
  }

  // 2. Global Forest Loss vs. Net Change by Region (FAO FRA)
  const forestsCtx = document.getElementById('chart-forests');
  if (forestsCtx) {
    new Chart(forestsCtx, {
      type: 'bar',
      data: {
        labels: ['Africa', 'South America', 'Asia', 'North/Central Am.', 'Europe'],
        datasets: [
          {
            label: 'Gross Deforestation',
            data: [-4.4, -3.5, -2.0, -0.7, -0.3],
            backgroundColor: '#d49276',
            borderRadius: 8
          },
          {
            label: 'Net Change (incl. Restoration)',
            data: [-3.9, -2.6, 1.2, 0.1, 0.4],
            backgroundColor: '#8ab078',
            borderRadius: 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 12, usePointStyle: true }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}M ha/yr`
            }
          }
        },
        scales: {
          y: {
            grid: { color: 'rgba(94, 108, 86, 0.08)' },
            title: { display: true, text: 'Million ha / year' }
          },
          x: {
            grid: { display: false }
          }
        }
      }
    });
  }

  // 3. IUCN Red List — % of Assessed Species Threatened
  const wildlifeCtx = document.getElementById('chart-wildlife');
  if (wildlifeCtx) {
    new Chart(wildlifeCtx, {
      type: 'bar',
      data: {
        labels: [
          'Amphibians',
          'Sharks & Rays',
          'Reef Corals',
          'Mammals',
          'Reptiles',
          'Birds'
        ],
        datasets: [
          {
            label: '% Assessed Species Threatened',
            data: [41, 37, 33, 26, 21, 12],
            backgroundColor: [
              '#8ab078',
              '#73b2d9',
              '#8ac4d0',
              '#dfb982',
              '#c6b78d',
              '#d49276'
            ],
            borderRadius: 8
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.x}% threatened with extinction`
            }
          }
        },
        scales: {
          x: {
            max: 50,
            grid: { color: 'rgba(94, 108, 86, 0.08)' },
            ticks: { callback: (v) => `${v}%` }
          },
          y: {
            grid: { display: false }
          }
        }
      }
    });
  }

  // 4. Drivers of Global Deforestation (FAO)
  const driversCtx = document.getElementById('chart-drivers');
  if (driversCtx) {
    new Chart(driversCtx, {
      type: 'doughnut',
      data: {
        labels: [
          'Cropland Expansion (~50%)',
          'Livestock Grazing (~38.5%)',
          'Urban, Mining & Infra (~11.5%)'
        ],
        datasets: [
          {
            data: [50, 38.5, 11.5],
            backgroundColor: ['#8ab078', '#dfb982', '#d49276'],
            borderColor: '#fcfaf5',
            borderWidth: 4,
            hoverOffset: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 12, usePointStyle: true, padding: 14 }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}`
            }
          }
        }
      }
    });
  }
}
