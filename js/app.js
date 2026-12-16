import { REGIONS_DATA } from './world-land-data.js';
import { initLowPolyEarth } from './earth-globe.js';
import {
  loadTopicLiveData,
  loadSearchLiveData,
  initEnvironmentalCharts
} from './europa-data.js';

document.addEventListener('DOMContentLoaded', () => {
  // DOM references — 3D Earth & Inspector
  const canvas = document.getElementById('earth-canvas');
  const canvasWrap = document.getElementById('globe-canvas-wrap');
  const tooltipEl = document.getElementById('globe-tooltip');
  const quickStrip = document.getElementById('quick-region-strip');

  const inspectorBadge = document.getElementById('inspector-badge');
  const inspectorCoords = document.getElementById('inspector-coords');
  const inspectorTitle = document.getElementById('inspector-title');
  const inspectorCountry = document.getElementById('inspector-country');
  const inspectorMetricBox = document.getElementById('inspector-metric-box');
  const inspectorMetricValue = document.getElementById('inspector-metric-value');
  const inspectorMetricLabel = document.getElementById('inspector-metric-label');
  const inspectorFact = document.getElementById('inspector-fact');
  const inspectorCrisis = document.getElementById('inspector-crisis');
  const inspectorWildlife = document.getElementById('inspector-wildlife');
  const inspectorSpecies = document.getElementById('inspector-species');
  const regionCounter = document.getElementById('region-counter');

  const prevBtn = document.getElementById('prev-region-btn');
  const nextBtn = document.getElementById('next-region-btn');
  const toggleSpinBtn = document.getElementById('toggle-spin-btn');
  const spinIcon = document.getElementById('spin-icon');
  const spinLabel = document.getElementById('spin-label');
  const resetViewBtn = document.getElementById('reset-view-btn');
  const filterBtns = document.querySelectorAll('.filter-btn');

  let currentFilter = 'all';
  let currentRegion = REGIONS_DATA[0];

  function formatCoords(lat, lon) {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lonDir = lon >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(1)}° ${latDir}, ${Math.abs(lon).toFixed(1)}° ${lonDir}`;
  }

  function getFilteredRegions() {
    if (currentFilter === 'all') return REGIONS_DATA;
    return REGIONS_DATA.filter((r) => r.type === currentFilter);
  }

  function renderQuickChips() {
    const items = getFilteredRegions();
    quickStrip.innerHTML = '';
    items.forEach((region) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `region-chip ${region.type}${region.id === currentRegion.id ? ' active' : ''}`;
      btn.dataset.regionId = region.id;

      const dot = document.createElement('span');
      dot.className = 'chip-dot';
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(region.name));

      btn.addEventListener('click', () => {
        globeApi.focusRegion(region);
      });
      quickStrip.appendChild(btn);
    });
  }

  function updateInspector(region) {
    currentRegion = region;

    inspectorBadge.textContent =
      region.type === 'land' ? 'Terrestrial Biome' : 'Ocean Ecosystem';
    inspectorBadge.className = `region-badge ${region.type}`;
    inspectorCoords.textContent = formatCoords(region.lat, region.lon);

    inspectorTitle.textContent = region.name;
    inspectorCountry.textContent = `${region.country} · ${region.biome}`;

    inspectorMetricBox.className =
      region.type === 'ocean' ? 'metric-callout ocean-mode' : 'metric-callout';
    inspectorMetricValue.textContent = region.metricValue;
    inspectorMetricLabel.textContent = region.metricLabel;

    inspectorFact.textContent = region.fact;
    inspectorCrisis.textContent = region.crisis;
    inspectorWildlife.textContent = region.wildlife;

    inspectorSpecies.innerHTML = '';
    region.species.forEach((sp) => {
      const pill = document.createElement('span');
      pill.className = 'species-pill';
      pill.textContent = sp;
      inspectorSpecies.appendChild(pill);
    });

    const filtered = getFilteredRegions();
    const posIdx = filtered.findIndex((r) => r.id === region.id);
    if (posIdx >= 0) {
      regionCounter.textContent = `${posIdx + 1} / ${filtered.length}`;
    } else {
      const globalIdx = REGIONS_DATA.findIndex((r) => r.id === region.id);
      regionCounter.textContent = `${globalIdx + 1} / ${REGIONS_DATA.length}`;
    }

    document.querySelectorAll('.region-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.regionId === region.id);
    });
  }

  // Initialize 3D Low-Poly Earth
  const globeApi = initLowPolyEarth({
    canvas,
    container: canvasWrap,
    tooltipEl,
    onSelectRegion: updateInspector
  });

  // Initial state: Mediterranean / Europe or Amazon
  renderQuickChips();
  updateInspector(REGIONS_DATA[0]);

  // Filter buttons (All / Land / Oceans)
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      globeApi.setFilter(currentFilter);
      renderQuickChips();

      const filtered = getFilteredRegions();
      if (!filtered.some((r) => r.id === currentRegion.id) && filtered.length) {
        globeApi.focusRegion(filtered[0]);
      } else {
        updateInspector(currentRegion);
      }
    });
  });

  // Previous / Next region navigation
  function stepRegion(delta) {
    const items = getFilteredRegions();
    const idx = items.findIndex((r) => r.id === currentRegion.id);
    const nextIdx = idx === -1 ? 0 : (idx + delta + items.length) % items.length;
    globeApi.focusRegion(items[nextIdx]);
  }

  prevBtn.addEventListener('click', () => stepRegion(-1));
  nextBtn.addEventListener('click', () => stepRegion(1));

  // Spin & Reset View controls
  toggleSpinBtn.addEventListener('click', () => {
    const nextState = !globeApi.isAutoSpinning();
    globeApi.setAutoSpin(nextState);
    spinIcon.textContent = nextState ? '❚❚' : '▶';
    spinLabel.textContent = nextState ? 'Pause Spin' : 'Resume Spin';
  });

  resetViewBtn.addEventListener('click', () => {
    globeApi.resetView();
  });

  // =========================================================================
  // data.europa.eu & Chart.js Environmental Data Initialization
  // =========================================================================
  const europaStatusEl = document.getElementById('europa-api-status');
  const eurostatStatusEl = document.getElementById('eurostat-api-status');
  const datasetsGrid = document.getElementById('europa-datasets-grid');
  const topicTabs = document.querySelectorAll('.topic-tab');
  const searchForm = document.getElementById('europa-search-form');
  const searchInput = document.getElementById('europa-search-input');

  async function loadTopic(topicKey) {
    datasetsGrid.innerHTML =
      '<p style="grid-column: 1 / -1; color: var(--ink-soft); font-weight: 700;">Fetching live environmental data from data.europa.eu &amp; Eurostat…</p>';
    await loadTopicLiveData(topicKey, datasetsGrid, europaStatusEl);
  }

  async function runCustomSearch(query) {
    datasetsGrid.innerHTML =
      '<p style="grid-column: 1 / -1; color: var(--ink-soft); font-weight: 700;">Fetching live dataset streams from data.europa.eu…</p>';
    await loadSearchLiveData(query, datasetsGrid, europaStatusEl);
  }

  topicTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      topicTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      loadTopic(tab.dataset.topic);
    });
  });

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    if (!q) return;
    topicTabs.forEach((t) => t.classList.remove('active'));
    runCustomSearch(q);
  });

  initEnvironmentalCharts(eurostatStatusEl);
  loadTopic('biodiversity');
});
