/**
 * World Continent & Major Island Polygons (lon, lat in degrees)
 * Used to extrude crisp 3D low-poly landmasses over the faceted ocean sphere,
 * plus 14 interactive terrestrial & ocean region datasets for UN SDG 15.
 */

export const LAND_POLYGONS = [
  // North America (mainland + Alaska + Central America)
  [
    [-168, 65], [-162, 70], [-145, 70], [-130, 70], [-115, 69], [-98, 69],
    [-88, 66], [-80, 62], [-92, 57], [-79, 53], [-66, 60], [-56, 52],
    [-60, 46], [-68, 44], [-74, 40], [-81, 31], [-80, 25], [-83, 29],
    [-90, 29], [-97, 26], [-96, 19], [-90, 21], [-87, 21], [-88, 16],
    [-83, 14], [-83, 9], [-78, 8], [-80, 7], [-85, 10], [-92, 14],
    [-104, 19], [-110, 24], [-114, 31], [-117, 32], [-122, 37], [-124, 42],
    [-124, 48], [-132, 54], [-139, 59], [-152, 60], [-161, 56], [-166, 60]
  ],

  // Greenland
  [
    [-52, 60], [-43, 60], [-36, 65], [-24, 70], [-18, 76], [-22, 82],
    [-42, 83], [-58, 81], [-70, 77], [-56, 72], [-53, 66]
  ],

  // Cuba / Greater Antilles
  [
    [-85, 22], [-79, 23], [-74, 20], [-77, 19], [-83, 21]
  ],

  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-42, -3], [-35, -6],
    [-38, -13], [-40, -21], [-48, -26], [-53, -33], [-58, -38], [-64, -41],
    [-66, -47], [-68, -54], [-73, -54], [-75, -46], [-72, -37], [-70, -24],
    [-71, -18], [-77, -12], [-81, -5], [-79, 2]
  ],

  // Europe + Eurasia Western & Mediterranean detail
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54],
    [8, 57], [12, 56], [10, 59], [5, 61], [11, 65], [18, 69],
    [28, 71], [32, 69], [40, 67], [44, 66], [60, 69], [72, 72],
    [90, 76], [112, 75], [135, 72], [160, 70], [178, 66], [172, 61],
    [162, 59], [157, 51], [161, 55], [150, 60], [140, 56], [136, 46],
    [131, 43], [128, 36], [126, 38], [121, 39], [122, 32], [118, 25],
    [109, 21], [108, 16], [109, 11], [103, 9], [104, 2], [100, 5],
    [98, 15], [91, 22], [84, 19], [79, 9], [77, 8], [73, 17],
    [68, 23], [61, 25], [56, 26], [51, 25], [56, 22], [58, 17],
    [45, 13], [43, 13], [39, 21], [35, 28], [34, 31], [36, 36],
    [27, 36], [26, 40], [29, 41], [23, 38], [20, 40], [14, 45],
    [17, 40], [15, 38], [12, 41], [9, 44], [4, 43], [0, 39], [-5, 36]
  ],

  // Great Britain & Ireland
  [
    [-6, 50], [-4, 54], [-6, 58], [-2, 58], [1, 53], [1, 51]
  ],
  [
    [-10, 52], [-9, 55], [-6, 55], [-6, 52]
  ],

  // Iceland
  [
    [-24, 64], [-22, 66], [-14, 66], [-15, 64]
  ],

  // Africa
  [
    [-17, 15], [-16, 21], [-12, 28], [-6, 35], [4, 36], [11, 37],
    [12, 33], [20, 32], [25, 31], [32, 31], [35, 26], [41, 16],
    [43, 12], [51, 12], [47, 4], [41, -2], [40, -10], [35, -19],
    [33, -26], [27, -33], [19, -35], [15, -28], [12, -16], [13, -6],
    [9, 3], [2, 6], [-8, 5], [-14, 10]
  ],

  // Madagascar
  [
    [44, -25], [44, -18], [49, -12], [50, -17], [47, -25]
  ],

  // Japan
  [
    [130, 32], [135, 34], [140, 36], [142, 42], [145, 44], [140, 41], [136, 37], [131, 34]
  ],

  // Borneo
  [
    [109, -3], [111, 2], [117, 6], [118, 1], [115, -4]
  ],

  // Sumatra
  [
    [95, 5], [99, 3], [105, -5], [103, -6], [97, 0]
  ],

  // New Guinea
  [
    [132, -2], [141, -3], [150, -9], [145, -9], [136, -5]
  ],

  // Philippines
  [
    [120, 14], [122, 18], [126, 11], [124, 7], [121, 11]
  ],

  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [146, -17],
    [153, -26], [151, -34], [146, -38], [139, -36], [132, -32], [122, -34],
    [115, -34], [114, -27]
  ],

  // New Zealand
  [
    [167, -46], [172, -41], [178, -37], [175, -41], [170, -45]
  ],

  // Antarctica (polar ring)
  [
    [-180, -72], [-140, -74], [-100, -73], [-62, -64], [-55, -67],
    [-20, -71], [20, -70], [70, -68], [120, -67], [168, -71],
    [180, -72], [180, -90], [-180, -90]
  ]
];

/**
 * Ray-casting point-in-polygon check in (lon, lat) space.
 */
export function isPointInPolygon(lon, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    const intersect = ((yi > lat) !== (yj > lat)) &&
      (lon < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isLandCoordinate(lon, lat) {
  for (let i = 0; i < LAND_POLYGONS.length; i++) {
    if (isPointInPolygon(lon, lat, LAND_POLYGONS[i])) return true;
  }
  return false;
}

/**
 * Classifies a land triangle centroid into earthy pastel biome colors & relief height,
 * matching the reference aesthetic (soft sage/meadow greens, warm desert sand, polar snow).
 */
export function classifyLandBiome(lon, lat, seed = 0) {
  const jitter = ((Math.sin(seed * 12.9898) * 43758.5453) % 1 + 1) % 1;

  // Polar ice caps (Arctic sea ice cap, Antarctica, high Greenland)
  if (lat < -64 || lat > 74 || (lat > 62 && lon < -20 && lon > -62)) {
    return {
      biome: 'ice',
      height: 0.068 + jitter * 0.014,
      color: jitter > 0.45 ? 0xf3f7f8 : 0xe5eef2,
      cliffColor: 0xcbd9e0
    };
  }

  // Arid / Desert belts (Sahara, Arabian Peninsula, Central Asian steppe, Outback, Atacama/Sonoran)
  const inSaharaArabia = lat >= 14 && lat <= 33 && lon >= -17 && lon <= 62;
  const inCentralAsiaDesert = lat >= 36 && lat <= 48 && lon >= 55 && lon <= 108;
  const inAusOutback = lat <= -19 && lat >= -33 && lon >= 115 && lon <= 143;
  const inSWNorthAmerica = lat >= 22 && lat <= 36 && lon >= -116 && lon <= -102;
  const inAtacama = lat <= -17 && lat >= -28 && lon >= -72 && lon <= -66;

  if (inSaharaArabia || inCentralAsiaDesert || inAusOutback || inSWNorthAmerica || inAtacama) {
    const sandPalette = [0xe6c38c, 0xdcb47b, 0xecd0a1, 0xd8ab70];
    return {
      biome: 'desert',
      height: 0.056 + jitter * 0.016,
      color: sandPalette[Math.floor(jitter * sandPalette.length)],
      cliffColor: 0xc29861
    };
  }

  // Dryland / Savanna / Mediterranean transition
  const inSahelSavanna = lat >= 6 && lat < 14 && lon >= -16 && lon <= 48;
  const inSouthernAfricaDry = lat <= -16 && lat >= -32 && lon >= 14 && lon <= 32;
  const inMedTransition = lat >= 34 && lat <= 43 && lon >= -10 && lon <= 42;
  const inCerrado = lat <= -10 && lat >= -24 && lon >= -58 && lon <= -40;

  if (inSahelSavanna || inSouthernAfricaDry || inMedTransition || inCerrado) {
    const savannaPalette = [0xc2d478, 0xb6cc6b, 0xd1cf80, 0xa8c268];
    return {
      biome: 'savanna',
      height: 0.058 + jitter * 0.015,
      color: savannaPalette[Math.floor(jitter * savannaPalette.length)],
      cliffColor: 0x9ab05a
    };
  }

  // High mountain relief accents (Himalayas / Andes / Rockies)
  const inHimalayas = lat >= 27 && lat <= 37 && lon >= 74 && lon <= 100;
  const inAndes = lat <= 4 && lat >= -42 && lon >= -76 && lon <= -66;
  if (inHimalayas || inAndes) {
    return {
      biome: 'mountain',
      height: 0.088 + jitter * 0.022,
      color: jitter > 0.65 ? 0xd9d8cf : 0xa3bd79,
      cliffColor: 0x869a68
    };
  }

  // Boreal / Temperate Northern Forests
  if (lat > 52) {
    const borealPalette = [0x8eb86d, 0x80ab62, 0x9cc379, 0x769f58];
    return {
      biome: 'boreal',
      height: 0.058 + jitter * 0.014,
      color: borealPalette[Math.floor(jitter * borealPalette.length)],
      cliffColor: 0x678a4d
    };
  }

  // Lush Tropical & Temperate Forest / Grassland default
  const lushPalette = [0xa4d169, 0x95c55e, 0xb4da78, 0x8ab957];
  return {
    biome: 'forest',
    height: 0.058 + jitter * 0.015,
    color: lushPalette[Math.floor(jitter * lushPalette.length)],
    cliffColor: 0x739c47
  };
}

/**
 * 14 Interactive Terrestrial Biomes & Ocean Ecosystems
 */
export const REGIONS_DATA = [
  {
    id: 'amazon',
    type: 'land',
    name: 'Amazon Rainforest',
    country: 'Brazil & Pan-Amazon Basin · South America',
    biome: 'Tropical Moist Broadleaf Forest',
    lat: -3.4,
    lon: -62.2,
    metricValue: '~17% Cleared',
    metricLabel: 'Historic primary rainforest lost, nearing ecological tipping points',
    fact: 'Spanning nine nations, the Amazon holds roughly 10% of all known species on Earth and generates up to half of its own rainfall through forest transpiration.',
    crisis: 'Cattle ranching, soy expansion, illegal logging, and record 2023–2024 El Niño droughts are drying forest edges and turning patches from carbon sinks into net carbon sources.',
    wildlife: 'Fragmented corridors isolate Jaguars and Harpy Eagles, while unprecedented river heat (>39 °C in Lake Tefé) caused mass mortality among endangered Pink River Dolphins.',
    species: ['Jaguar', 'Pink River Dolphin', 'Harpy Eagle', 'Scarlet Macaw']
  },
  {
    id: 'sahel',
    type: 'land',
    name: 'Sahel & Lake Chad Drylands',
    country: 'Niger, Chad, Mali & Senegal · West-Central Africa',
    biome: 'Semi-Arid Savanna & Desert Margin',
    lat: 14.5,
    lon: 11.0,
    metricValue: 'Up to 80% Degraded',
    metricLabel: 'Dryland soil vulnerability and extreme multi-year rainfall swings',
    fact: 'The Sahel forms a 5,400 km ecological buffer between the Sahara Desert and Sudanian savannas, supporting pastoralists and trans-Saharan migratory flyways.',
    crisis: 'Desertification, overgrazing, fuelwood clearing, and climate-amplified droughts have shrunk Lake Chad dramatically since the 1960s and eroded fertile topsoil.',
    wildlife: 'Addax Antelope and Dama Gazelle hover on the brink of wild extinction (<100 individuals left), while wetlands vital to millions of Eurasian migratory birds vanish.',
    species: ['Addax Antelope', 'Dama Gazelle', 'West African Giraffe', 'African Crowned Crane']
  },
  {
    id: 'congo',
    type: 'land',
    name: 'Congo Basin Rainforest',
    country: 'Democratic Republic of the Congo, Republic of Congo & Gabon · Central Africa',
    biome: 'Equatorial Rainforest & Peatland',
    lat: -0.8,
    lon: 21.5,
    metricValue: '30 Billion Tonnes Carbon',
    metricLabel: 'Stored inside the Cuvette Centrale tropical peatlands alone',
    fact: 'Earth’s second-largest tropical rainforest acts as the "lungs of Africa," regulating regional rainfall as far away as the Ethiopian Highlands and Nile headwaters.',
    crisis: 'Small-scale agricultural clearing, commercial logging roads, charcoal production, and rising dry-season temperatures threaten intact primary canopy and peatland stability.',
    wildlife: 'African Forest Elephants have declined by over 80% in recent decades due to habitat loss and poaching, directly threatening tree seed dispersal alongside Bonobos and Okapis.',
    species: ['Forest Elephant', 'Bonobo', 'Mountain Gorilla', 'Okapi']
  },
  {
    id: 'mediterranean',
    type: 'land',
    name: 'Mediterranean & Southern Europe',
    country: 'Spain, Greece, Italy & Portugal · Southern Europe',
    biome: 'Mediterranean Shrubland & Oak Woodland',
    lat: 39.8,
    lon: 6.5,
    metricValue: '558,313 km²',
    metricLabel: 'European Union land hit by severe drought stress during 2022 peak (Eurostat)',
    fact: 'A global biodiversity hotspot hosting over 25,000 plant species—more than half endemic—sustained by delicate seasonal rain and cork-oak agroforestry.',
    crisis: 'Warming ~20% faster than the global average, the region suffers prolonged soil moisture deficits, wildfire megablasts, and creeping desertification across southern Iberia and Greece.',
    wildlife: 'Wildfires and drying wetlands squeeze the Iberian Lynx, European Pond Turtle, and Mediterranean pollinators, reducing wild bee and butterfly abundance.',
    species: ['Iberian Lynx', 'European Pond Turtle', 'Spanish Imperial Eagle', 'Monk Seal']
  },
  {
    id: 'borneo',
    type: 'land',
    name: 'Sundaland & Borneo Rainforests',
    country: 'Indonesia & Malaysia · Southeast Asia',
    biome: 'Tropical Dipterocarp & Peat Swamp Forest',
    lat: 0.8,
    lon: 114.2,
    metricValue: '>30% Peatland Lost',
    metricLabel: 'Converted since 1990 for palm oil, pulp plantations, and timber',
    fact: 'Borneo’s ancient rainforests—over 130 million years old—shelter more tree species in a single hectare than all of North America.',
    crisis: 'Draining carbon-rich peat swamps for industrial palm oil and timber exposes dry peat to devastating haze-producing fires during El Niño drought years.',
    wildlife: 'Critically endangered Bornean Orangutans have lost over half their habitat in 60 years, alongside Sumatran Tigers, Pygmy Elephants, and Helmeted Hornbills.',
    species: ['Bornean Orangutan', 'Borneo Pygmy Elephant', 'Clouded Leopard', 'Helmeted Hornbill']
  },
  {
    id: 'outback',
    type: 'land',
    name: 'Australian Outback & Murray-Darling',
    country: 'Australia · Oceania',
    biome: 'Arid Scrubland & Eucalyptus Woodland',
    lat: -25.5,
    lon: 135.5,
    metricValue: '3 Billion Animals Affected',
    metricLabel: 'Estimated vertebrates killed or displaced in 2019–20 Black Summer fires',
    fact: 'Australia hosts unmatched evolutionary endemism—over 80% of its mammals, reptiles, and frogs exist nowhere else on Earth.',
    crisis: 'Intensifying mega-droughts, extreme heatwaves, river extraction in the Murray-Darling Basin, and catastrophic bushfires are accelerating aridification.',
    wildlife: 'Koala populations in eastern states plummeted enough to be listed as endangered, while Greater Bilbies, Platypuses, and Glossy Black Cockatoos lose refuge habitat.',
    species: ['Koala', 'Greater Bilby', 'Platypus', 'Malleefowl']
  },
  {
    id: 'boreal',
    type: 'land',
    name: 'Boreal Taiga & Arctic Tundra',
    country: 'Canada, Northern Europe & Siberia',
    biome: 'Circumpolar Boreal Forest & Permafrost',
    lat: 62.0,
    lon: 95.0,
    metricValue: '3–4× Faster Warming',
    metricLabel: 'Arctic amplification warming rate compared to the global mean',
    fact: 'The boreal belt is the planet’s largest terrestrial biome and stores nearly one-third of all land-based carbon in frozen soils and mossy peat.',
    crisis: 'Rapid warming thaws permafrost—releasing methane—while hotter, drier summers ignite unprecedented megafires across Canada and Siberia and fuel bark-beetle outbreaks.',
    wildlife: 'Migratory Caribou/Reindeer herds have fallen sharply as lichen pastures ice over or burn; Snowy Owls and Arctic Foxes face shrinking tundra breeding grounds.',
    species: ['Woodland Caribou', 'Arctic Fox', 'Snowy Owl', 'Siberian Tiger']
  },
  {
    id: 'greatplains',
    type: 'land',
    name: 'Great Plains & Sonoran Drylands',
    country: 'United States & Mexico · North America',
    biome: 'Temperate Grassland & Arid Desert',
    lat: 35.5,
    lon: -102.0,
    metricValue: '>70% Prairie Altered',
    metricLabel: 'Native tallgrass & mixed-grass prairie converted or fragmented',
    fact: 'Deep-rooted prairie grasses once built some of Earth’s richest topsoil and sequestered vast stores of carbon underground.',
    crisis: 'Intensive monoculture, Ogallala Aquifer groundwater depletion, prolonged southwestern megadroughts, and invasive grasses intensify wildfire and soil erosion.',
    wildlife: 'North American grassland birds have declined by over 50% since 1970, while migrating Monarch Butterflies, Pronghorns, and Lesser Prairie-Chickens struggle for corridors.',
    species: ['Monarch Butterfly', 'Pronghorn', 'Lesser Prairie-Chicken', 'Burrowing Owl']
  },

  /* ---------------- OCEAN ECOSYSTEMS ---------------- */
  {
    id: 'coral-triangle',
    type: 'ocean',
    name: 'Western Pacific & Coral Triangle',
    country: 'Indonesia, Philippines & Papua New Guinea Seas',
    biome: 'Tropical Marine Biodiversity Epicentre',
    lat: -3.5,
    lon: 132.0,
    metricValue: '76% of Coral Species',
    metricLabel: 'Found within just 1.6% of the planet’s total ocean area',
    fact: 'Often called the "Amazon of the Seas," the Coral Triangle supports over 2,000 reef fish species and feeds more than 120 million coastal residents.',
    crisis: 'Marine heatwaves trigger repeated coral bleaching, while ocean acidification lowers carbonate ions needed to build reef skeletons—compounded by plastic runoff.',
    wildlife: '33% of reef-building corals face extinction globally; Hawksbill Turtles, Reef Manta Rays, and Dugongs lose seagrass meadows and reef nurseries.',
    species: ['Hawksbill Sea Turtle', 'Reef Manta Ray', 'Staghorn Coral', 'Whale Shark']
  },
  {
    id: 'gbr',
    type: 'ocean',
    name: 'Great Barrier Reef & Coral Sea',
    country: 'Off Northeastern Australia · South Pacific',
    biome: 'Barrier Reef Lagoon & Pelagic Basin',
    lat: -18.2,
    lon: 150.5,
    metricValue: '5 Mass Bleaching Events',
    metricLabel: 'Widespread thermal bleaching waves recorded between 2016 and 2024',
    fact: 'Stretching 2,300 km, the Great Barrier Reef is the largest living structure on Earth and buffers Queensland’s coast from storm surges.',
    crisis: 'Rising sea surface temperatures (>1.5 °C above pre-industrial peaks), agricultural sediment runoff, and Crown-of-Thorns starfish outbreaks overwhelm reef recovery windows.',
    wildlife: 'Bleached corals starve and crumble, displacing reef fish, Green Sea Turtles, Dugongs, and migrating Humpback Whales that calve in sheltered lagoon waters.',
    species: ['Green Sea Turtle', 'Dugong', 'Humpback Whale', 'Clownfish']
  },
  {
    id: 'north-atlantic',
    type: 'ocean',
    name: 'North Atlantic Ocean',
    country: 'Between Europe & North America',
    biome: 'Temperate Pelagic & Continental Shelf',
    lat: 44.0,
    lon: -34.0,
    metricValue: '+1.2 °C Anomaly',
    metricLabel: 'Record North Atlantic surface temperature spikes observed in 2023–2024',
    fact: 'The North Atlantic drives global ocean circulation (Atlantic Meridional Overturning Circulation) and once hosted some of the most productive cold-water fisheries on Earth.',
    crisis: 'Rapid sea surface warming shifts plankton blooms northward, alters Gulf Stream currents, and compounds decades of industrial bottom-trawling pressure.',
    wildlife: 'Fewer than 370 North Atlantic Right Whales remain due to shifting copepod prey, vessel strikes, and gear entanglements, while Atlantic Puffins starve from sandeel shifts.',
    species: ['North Atlantic Right Whale', 'Atlantic Puffin', 'Atlantic Cod', 'Basking Shark']
  },
  {
    id: 'south-atlantic',
    type: 'ocean',
    name: 'South Atlantic & Benguela Upwelling',
    country: 'Between South America & Southern Africa',
    biome: 'Cold Upwelling Current & Subtropical Gyre',
    lat: -21.0,
    lon: -12.0,
    metricValue: '37% Sharks Threatened',
    metricLabel: 'Global pelagic shark and ray extinction risk driven by overfishing & warming',
    fact: 'Nutrient-rich upwelling off Namibia and South Africa fuels dense phytoplankton blooms that sustain vast shoals of sardines and anchovies.',
    crisis: 'Shifting trade winds alter upwelling timing, coastal low-oxygen zones expand, and ocean gyres trap floating microplastics across foraging routes.',
    wildlife: 'African Penguins face severe population drops (endangered) as sardines shift away from nesting islands, alongside Leatherback Turtles and Cape Fur Seals.',
    species: ['African Penguin', 'Leatherback Turtle', 'Heaviside’s Dolphin', 'Blue Shark']
  },
  {
    id: 'indian-ocean',
    type: 'ocean',
    name: 'Indian Ocean Basin',
    country: 'East Africa to Western Australia & South Asia',
    biome: 'Warm Tropical Monsoonal Ocean',
    lat: -10.5,
    lon: 74.0,
    metricValue: 'Fastest Warming',
    metricLabel: 'Tropical ocean basin experiencing steady multi-decade heat uptake',
    fact: 'Monsoon winds reverse Indian Ocean currents seasonally, sustaining productive coastal mangroves, seagrass beds, and pelagic tuna corridors.',
    crisis: 'Accelerated warming fuels stronger tropical cyclones, marine heatwaves across Seychelles and Maldives atolls, and expanding ocean oxygen-minimum zones.',
    wildlife: 'Mangrove clearing and thermal stress hit Whale Sharks, Indo-Pacific Bottlenose Dolphins, Blue Whales, and nesting Olive Ridley Sea Turtles.',
    species: ['Whale Shark', 'Blue Whale', 'Olive Ridley Turtle', 'Spinner Dolphin']
  },
  {
    id: 'polar-seas',
    type: 'ocean',
    name: 'Southern & Arctic Polar Seas',
    country: 'Antarctic & High Arctic Marine Zones',
    biome: 'Sea-Ice Edge & Polar Pelagic Ecosystem',
    lat: -63.0,
    lon: 20.0,
    metricValue: '~12% / Decade Loss',
    metricLabel: 'Long-term Arctic summer sea-ice decline plus record Antarctic lows',
    fact: 'Cold polar waters absorb disproportionately high amounts of atmospheric CO₂ and nurture Antarctic krill—the keystone species of Southern Ocean food webs.',
    crisis: 'Retreating sea ice removes reflective albedo, intensifies ocean acidification in cold waters, and disrupts seasonal ice-algae blooms.',
    wildlife: 'Emperor Penguin colonies suffer catastrophic chick losses when fast ice breaks up early; Polar Bears lose hunting platforms and Antarctic Krill habitats shrink southward.',
    species: ['Emperor Penguin', 'Polar Bear', 'Antarctic Krill', 'Orca']
  }
];

/**
 * Given any clicked (lat, lon) on the 3D globe and whether it hit land or ocean,
 * find the best matching region from REGIONS_DATA using angular (great-circle) distance.
 */
export function findNearestRegion(lat, lon, preferredType = null) {
  const candidates = preferredType
    ? REGIONS_DATA.filter((r) => r.type === preferredType)
    : REGIONS_DATA;

  const toRad = (deg) => (deg * Math.PI) / 180;
  const lat1 = toRad(lat);
  const lon1 = toRad(lon);

  let best = candidates[0];
  let minDist = Infinity;

  for (const region of candidates) {
    const lat2 = toRad(region.lat);
    const lon2 = toRad(region.lon);
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    const dist = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (dist < minDist) {
      minDist = dist;
      best = region;
    }
  }
  return best;
}
