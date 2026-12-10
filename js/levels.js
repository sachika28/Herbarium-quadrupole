/**
 * Level definitions & Signed Distance Field (SDF) tube geometry for
 * G0617: Herbarium Quadrupole (10 unique, progressive levels).
 */

const STAGE_WIDTH = 960;
const STAGE_HEIGHT = 560;
const ION_RADIUS = 11;

const LEVELS = [
  {
    id: 1,
    name: 'Botanical Beginning',
    tag: 'INTRO • BASIC DRIFT',
    brief: 'Use WASD, Arrow Keys, or the Flora buttons to collect 2 Dew Pearls and reach the Bloom.',
    description: 'Learn quadrupole ion steering inside a gentle bioluminescent glass conduit.',
    parTime: 25,
    start: { x: 130, y: 310 },
    goal: { x: 825, y: 250, r: 28, label: 'Bloom' },
    paths: [
      {
        radius: 48,
        points: [
          { x: 130, y: 310 },
          { x: 300, y: 295 },
          { x: 480, y: 235 },
          { x: 660, y: 265 },
          { x: 825, y: 250 }
        ]
      }
    ],
    chambers: [],
    collectibles: [
      { x: 365, y: 270, r: 15, label: 'Dew Pearl' },
      { x: 605, y: 258, r: 15, label: 'Dew Pearl' }
    ],
    relays: [],
    spores: [],
    brambles: [],
    tide: null
  },
  {
    id: 2,
    name: 'The Winding Path',
    tag: 'CORRIDORS • CURVES',
    brief: 'Navigate the winding serpentine aqueduct and gather 3 Pollen Cores to unlock the Bloom.',
    description: 'Master smooth U-turns and directional momentum around botanical bends.',
    parTime: 35,
    start: { x: 125, y: 145 },
    goal: { x: 760, y: 420, r: 28, label: 'Bloom' },
    paths: [
      {
        radius: 42,
        points: [
          { x: 125, y: 145 },
          { x: 320, y: 145 },
          { x: 320, y: 420 },
          { x: 540, y: 420 },
          { x: 540, y: 145 },
          { x: 760, y: 145 },
          { x: 825, y: 280 },
          { x: 760, y: 420 }
        ]
      }
    ],
    chambers: [],
    collectibles: [
      { x: 320, y: 282, r: 15, label: 'Pollen Core' },
      { x: 540, y: 282, r: 15, label: 'Pollen Core' },
      { x: 798, y: 222, r: 15, label: 'Pollen Core' }
    ],
    relays: [],
    spores: [],
    brambles: [],
    tide: null
  },
  {
    id: 3,
    name: 'Flora Control',
    tag: 'QUADRUPOLE • 4 RELAYS',
    brief: 'Coordinate all 4 directions to energize the North, East, South & West Flora Relays, then exit East.',
    description: 'Synchronize all four directional flora control points across the diamond conservatory.',
    parTime: 38,
    start: { x: 440, y: 280 },
    goal: { x: 825, y: 280, r: 28, label: 'East Spire' },
    paths: [
      {
        radius: 40,
        points: [
          { x: 155, y: 280 },
          { x: 825, y: 280 }
        ]
      },
      {
        radius: 40,
        points: [
          { x: 440, y: 105 },
          { x: 440, y: 455 }
        ]
      },
      {
        radius: 36,
        points: [
          { x: 440, y: 115 },
          { x: 615, y: 280 },
          { x: 440, y: 445 },
          { x: 265, y: 280 },
          { x: 440, y: 115 }
        ]
      }
    ],
    chambers: [{ x: 440, y: 280, r: 58 }],
    collectibles: [],
    relays: [
      { x: 440, y: 115, r: 18, dir: 'N', label: 'North Auxin' },
      { x: 665, y: 280, r: 18, dir: 'E', label: 'East Phloem' },
      { x: 440, y: 445, r: 18, dir: 'S', label: 'South Rhizome' },
      { x: 175, y: 280, r: 18, dir: 'W', label: 'West Stoma' }
    ],
    spores: [],
    brambles: [],
    tide: null
  },
  {
    id: 4,
    name: 'Moving Spores',
    tag: 'CONTAMINATION • STEALTH',
    brief: 'Avoid the patrolling Toxic Spores, gather 2 Dew Pearls from the twin wings, and reach the Bloom.',
    description: 'Read patrol rhythms and use the central bridge to slip past moving spore hazards.',
    parTime: 40,
    start: { x: 120, y: 280 },
    goal: { x: 830, y: 280, r: 28, label: 'Bloom' },
    paths: [
      {
        radius: 42,
        points: [
          { x: 120, y: 280 },
          { x: 245, y: 150 },
          { x: 705, y: 150 },
          { x: 830, y: 280 }
        ]
      },
      {
        radius: 42,
        points: [
          { x: 120, y: 280 },
          { x: 245, y: 410 },
          { x: 705, y: 410 },
          { x: 830, y: 280 }
        ]
      },
      {
        radius: 38,
        points: [
          { x: 475, y: 150 },
          { x: 475, y: 410 }
        ]
      }
    ],
    chambers: [],
    collectibles: [
      { x: 475, y: 150, r: 15, label: 'Dew Pearl' },
      { x: 475, y: 410, r: 15, label: 'Dew Pearl' }
    ],
    relays: [],
    spores: [
      { type: 'patrol', ax: 285, ay: 150, bx: 655, by: 150, r: 13, speed: 1.35, phase: 0 },
      { type: 'patrol', ax: 655, ay: 410, bx: 285, by: 410, r: 13, speed: 1.45, phase: 0.4 }
    ],
    brambles: [],
    tide: null
  },
  {
    id: 5,
    name: 'Tide Reversal',
    tag: 'CURRENTS • EBB & FLOOD',
    brief: 'Flood pushes East, Ebb pulls West every 4.5s. Catch the Ebb to claim the lower pearl, then ride Flood!',
    description: 'Adapt your quadrupole thrust to periodic reversing tidal currents.',
    parTime: 44,
    start: { x: 135, y: 280 },
    goal: { x: 825, y: 280, r: 28, label: 'Tide Gate' },
    paths: [
      {
        radius: 42,
        points: [
          { x: 135, y: 280 },
          { x: 325, y: 280 },
          { x: 480, y: 170 },
          { x: 660, y: 170 },
          { x: 825, y: 280 }
        ]
      },
      {
        radius: 40,
        points: [
          { x: 325, y: 280 },
          { x: 235, y: 415 },
          { x: 525, y: 415 },
          { x: 660, y: 280 },
          { x: 825, y: 280 }
        ]
      }
    ],
    chambers: [],
    collectibles: [
      { x: 235, y: 415, r: 15, label: 'Tidal Pearl' },
      { x: 480, y: 170, r: 15, label: 'Tidal Pearl' },
      { x: 660, y: 280, r: 15, label: 'Tidal Pearl' }
    ],
    relays: [],
    spores: [],
    brambles: [],
    tide: {
      period: 9.0,
      strength: 210,
      zones: [{ x: 0, y: 0, w: 960, h: 560, flood: { x: 1, y: 0 } }]
    }
  },
  {
    id: 6,
    name: 'The Complex Conservatory',
    tag: 'MULTI-WING • PRECISION',
    brief: 'Explore the 3 conservatory wings, collect 3 Bio-Lock Cores, and evade 3 spore patrols.',
    description: 'Combine winding switchbacks, tight 4-way steering, and moving spore evasion.',
    parTime: 50,
    start: { x: 125, y: 420 },
    goal: { x: 825, y: 140, r: 28, label: 'Conservatory Exit' },
    paths: [
      {
        radius: 38,
        points: [
          { x: 125, y: 420 },
          { x: 125, y: 140 },
          { x: 350, y: 140 },
          { x: 350, y: 290 },
          { x: 225, y: 290 }
        ]
      },
      {
        radius: 38,
        points: [
          { x: 350, y: 290 },
          { x: 585, y: 290 },
          { x: 585, y: 140 },
          { x: 825, y: 140 }
        ]
      },
      {
        radius: 38,
        points: [
          { x: 350, y: 290 },
          { x: 350, y: 430 },
          { x: 760, y: 430 },
          { x: 760, y: 290 },
          { x: 585, y: 290 }
        ]
      }
    ],
    chambers: [],
    collectibles: [
      { x: 225, y: 290, r: 15, label: 'Bio-Lock Core' },
      { x: 560, y: 430, r: 15, label: 'Bio-Lock Core' },
      { x: 705, y: 140, r: 15, label: 'Bio-Lock Core' }
    ],
    relays: [],
    spores: [
      { type: 'patrol', ax: 155, ay: 140, bx: 325, by: 140, r: 13, speed: 1.5, phase: 0 },
      { type: 'patrol', ax: 380, ay: 430, bx: 725, by: 430, r: 13, speed: 1.65, phase: 1.2 },
      { type: 'patrol', ax: 585, ay: 170, bx: 585, by: 390, r: 13, speed: 1.45, phase: 0.7 }
    ],
    brambles: [],
    tide: null
  },
  {
    id: 7,
    name: 'Spore Storm',
    tag: 'GAUNTLET • 6 HAZARDS',
    brief: 'Brave the twin orbital spore vortexes, harvest 3 Storm Seeds, and break through to the East Spire.',
    description: 'High-density spore turbulence featuring rotating orbital clusters and fast patrols.',
    parTime: 52,
    start: { x: 115, y: 280 },
    goal: { x: 845, y: 280, r: 28, label: 'East Spire' },
    paths: [
      {
        radius: 38,
        points: [
          { x: 115, y: 280 },
          { x: 740, y: 280 },
          { x: 845, y: 280 }
        ]
      },
      {
        radius: 40,
        points: [
          { x: 220, y: 280 },
          { x: 340, y: 140 },
          { x: 620, y: 140 },
          { x: 740, y: 280 }
        ]
      },
      {
        radius: 40,
        points: [
          { x: 220, y: 280 },
          { x: 340, y: 420 },
          { x: 620, y: 420 },
          { x: 740, y: 280 }
        ]
      }
    ],
    chambers: [
      { x: 350, y: 280, r: 62 },
      { x: 610, y: 280, r: 62 }
    ],
    collectibles: [
      { x: 480, y: 140, r: 15, label: 'Storm Seed' },
      { x: 480, y: 280, r: 15, label: 'Storm Seed' },
      { x: 480, y: 420, r: 15, label: 'Storm Seed' }
    ],
    relays: [],
    spores: [
      { type: 'orbit', cx: 350, cy: 280, rx: 42, ry: 42, r: 12, speed: 1.85, phase: 0 },
      { type: 'orbit', cx: 350, cy: 280, rx: 42, ry: 42, r: 12, speed: 1.85, phase: Math.PI },
      { type: 'orbit', cx: 610, cy: 280, rx: 42, ry: 42, r: 12, speed: -1.95, phase: 0.6 },
      { type: 'orbit', cx: 610, cy: 280, rx: 42, ry: 42, r: 12, speed: -1.95, phase: Math.PI + 0.6 },
      { type: 'patrol', ax: 365, ay: 140, bx: 595, by: 140, r: 13, speed: 1.85, phase: 0.2 },
      { type: 'patrol', ax: 595, ay: 420, bx: 365, by: 420, r: 13, speed: 1.85, phase: 0.9 }
    ],
    brambles: [],
    tide: null
  },
  {
    id: 8,
    name: 'Reversing Currents',
    tag: 'DUAL TIDES • FAST CYCLE',
    brief: 'Currents reverse every 2.8s—vertical on the West side, horizontal on the East! Claim 3 Core Seals.',
    description: 'Faster tide reversals across dual-axis current zones with spore sentries.',
    parTime: 56,
    start: { x: 140, y: 440 },
    goal: { x: 815, y: 425, r: 28, label: 'Estuary Lock' },
    paths: [
      {
        radius: 38,
        points: [
          { x: 140, y: 440 },
          { x: 140, y: 130 },
          { x: 340, y: 130 },
          { x: 340, y: 430 },
          { x: 540, y: 430 },
          { x: 540, y: 130 },
          { x: 815, y: 130 },
          { x: 815, y: 425 }
        ]
      },
      {
        radius: 34,
        points: [
          { x: 340, y: 280 },
          { x: 540, y: 280 }
        ]
      }
    ],
    chambers: [],
    collectibles: [
      { x: 140, y: 130, r: 15, label: 'Core Seal' },
      { x: 340, y: 430, r: 15, label: 'Core Seal' },
      { x: 685, y: 130, r: 15, label: 'Core Seal' }
    ],
    relays: [],
    spores: [
      { type: 'patrol', ax: 175, ay: 130, bx: 310, by: 130, r: 13, speed: 1.7, phase: 0 },
      { type: 'patrol', ax: 375, ay: 430, bx: 505, by: 430, r: 13, speed: 1.8, phase: 1.0 },
      { type: 'patrol', ax: 815, ay: 170, bx: 815, by: 370, r: 13, speed: 1.9, phase: 0.4 }
    ],
    brambles: [],
    tide: {
      period: 5.6,
      strength: 235,
      zones: [
        { x: 0, y: 0, w: 440, h: 560, flood: { x: 0, y: -1 } },
        { x: 440, y: 0, w: 520, h: 560, flood: { x: 1, y: 0 } }
      ]
    }
  },
  {
    id: 9,
    name: 'Botanical Master Challenge',
    tag: 'MASTER • ALL MECHANICS',
    brief: 'Energize 4 Relays & gather 3 Amber Cores amid diagonal tide surges, brambles, and 6 spores.',
    description: 'True mastery test combining quadrupole relays, thorny brambles, spores, and diagonal tides.',
    parTime: 65,
    start: { x: 135, y: 425 },
    goal: { x: 480, y: 280, r: 28, label: 'Sanctum Core' },
    paths: [
      {
        radius: 38,
        points: [
          { x: 135, y: 135 },
          { x: 825, y: 135 },
          { x: 825, y: 425 },
          { x: 135, y: 425 },
          { x: 135, y: 135 }
        ]
      },
      {
        radius: 36,
        points: [
          { x: 480, y: 135 },
          { x: 480, y: 425 }
        ]
      },
      {
        radius: 36,
        points: [
          { x: 135, y: 280 },
          { x: 825, y: 280 }
        ]
      }
    ],
    chambers: [{ x: 480, y: 280, r: 62 }],
    collectibles: [
      { x: 255, y: 135, r: 15, label: 'Amber Core' },
      { x: 705, y: 135, r: 15, label: 'Amber Core' },
      { x: 705, y: 425, r: 15, label: 'Amber Core' }
    ],
    relays: [
      { x: 480, y: 135, r: 17, dir: 'N', label: 'North Auxin' },
      { x: 825, y: 280, r: 17, dir: 'E', label: 'East Phloem' },
      { x: 480, y: 425, r: 17, dir: 'S', label: 'South Rhizome' },
      { x: 135, y: 280, r: 17, dir: 'W', label: 'West Stoma' }
    ],
    spores: [
      { type: 'orbit', cx: 480, cy: 280, rx: 44, ry: 44, r: 12, speed: 1.95, phase: 0 },
      { type: 'orbit', cx: 480, cy: 280, rx: 44, ry: 44, r: 12, speed: 1.95, phase: Math.PI },
      { type: 'patrol', ax: 185, ay: 135, bx: 430, by: 135, r: 13, speed: 1.8, phase: 0.2 },
      { type: 'patrol', ax: 530, ay: 425, bx: 780, by: 425, r: 13, speed: 1.9, phase: 1.1 },
      { type: 'patrol', ax: 135, ay: 175, bx: 135, by: 385, r: 13, speed: 1.75, phase: 0.5 },
      { type: 'patrol', ax: 825, ay: 385, bx: 825, by: 175, r: 13, speed: 1.85, phase: 0.8 }
    ],
    brambles: [
      { x: 305, y: 256, r: 11 },
      { x: 655, y: 304, r: 11 }
    ],
    tide: {
      period: 5.0,
      strength: 225,
      zones: [{ x: 0, y: 0, w: 960, h: 560, flood: { x: 0.85, y: 0.52 } }]
    }
  },
  {
    id: 10,
    name: 'Ultimate Herbarium Finale',
    tag: 'FINALE • SHEAR TIDES & 8 SPORES',
    brief: 'Synchronize 4 Relays & 3 Heart Seeds through opposing shear currents and 8 spores to reach the Herbarium Heart!',
    description: 'The grand conservatory finale: opposing tidal currents, thorny brambles, and 8 relentless spore sentinels.',
    parTime: 75,
    start: { x: 120, y: 280 },
    goal: { x: 840, y: 280, r: 26, label: 'Heart of Herbarium' },
    paths: [
      {
        radius: 36,
        points: [
          { x: 120, y: 280 },
          { x: 120, y: 125 },
          { x: 840, y: 125 },
          { x: 840, y: 435 },
          { x: 120, y: 435 },
          { x: 120, y: 280 }
        ]
      },
      {
        radius: 36,
        points: [
          { x: 120, y: 280 },
          { x: 340, y: 280 },
          { x: 340, y: 125 },
          { x: 340, y: 280 },
          { x: 620, y: 280 },
          { x: 620, y: 125 }
        ]
      },
      {
        radius: 36,
        points: [
          { x: 480, y: 280 },
          { x: 480, y: 435 }
        ]
      }
    ],
    chambers: [
      { x: 480, y: 280, r: 56 },
      { x: 840, y: 280, r: 56 }
    ],
    collectibles: [
      { x: 230, y: 280, r: 15, label: 'Heart Seed' },
      { x: 660, y: 435, r: 15, label: 'Heart Seed' },
      { x: 740, y: 125, r: 15, label: 'Heart Seed' }
    ],
    relays: [
      { x: 120, y: 125, r: 17, dir: 'W', label: 'West Stoma' },
      { x: 480, y: 125, r: 17, dir: 'N', label: 'North Auxin' },
      { x: 300, y: 435, r: 17, dir: 'S', label: 'South Rhizome' },
      { x: 620, y: 280, r: 17, dir: 'E', label: 'East Phloem' }
    ],
    spores: [
      { type: 'orbit', cx: 480, cy: 280, rx: 38, ry: 38, r: 11, speed: 2.15, phase: 0 },
      { type: 'orbit', cx: 480, cy: 280, rx: 38, ry: 38, r: 11, speed: 2.15, phase: Math.PI },
      { type: 'orbit', cx: 840, cy: 280, rx: 38, ry: 38, r: 11, speed: -2.25, phase: 0.7 },
      { type: 'orbit', cx: 840, cy: 280, rx: 38, ry: 38, r: 11, speed: -2.25, phase: Math.PI + 0.7 },
      { type: 'patrol', ax: 165, ay: 125, bx: 305, by: 125, r: 12, speed: 2.0, phase: 0 },
      { type: 'patrol', ax: 165, ay: 435, bx: 440, by: 435, r: 12, speed: 2.05, phase: 0.9 },
      { type: 'patrol', ax: 380, ay: 125, bx: 580, by: 125, r: 12, speed: 2.1, phase: 0.5 },
      { type: 'patrol', ax: 840, ay: 165, bx: 840, by: 395, r: 12, speed: 2.15, phase: 0.3 }
    ],
    brambles: [
      { x: 230, y: 103, r: 11 },
      { x: 480, y: 312, r: 11 },
      { x: 730, y: 413, r: 11 }
    ],
    tide: {
      period: 4.4,
      strength: 245,
      zones: [
        { x: 0, y: 0, w: 960, h: 280, flood: { x: 1, y: 0 } },
        { x: 0, y: 280, w: 960, h: 280, flood: { x: -1, y: 0 } }
      ]
    }
  }
];

/**
 * Signed distance from point (px, py) to segment (ax, ay)-(bx, by).
 */
function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq === 0) {
    return Math.hypot(px - ax, py - ay);
  }
  let t = ((px - ax) * vx + (py - ay) * vy) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const cx = ax + t * vx;
  const cy = ay + t * vy;
  return Math.hypot(px - cx, py - cy);
}

/**
 * Signed distance to the union of all tube capsules and chambers in a level.
 * Values <= 0 are inside the tube lumen; > 0 are outside.
 */
function levelSDF(level, px, py) {
  let minD = Infinity;

  for (let i = 0; i < level.paths.length; i++) {
    const path = level.paths[i];
    const pts = path.points;
    for (let j = 0; j < pts.length - 1; j++) {
      const d = distToSegment(px, py, pts[j].x, pts[j].y, pts[j + 1].x, pts[j + 1].y) - path.radius;
      if (d < minD) minD = d;
    }
  }

  for (let i = 0; i < level.chambers.length; i++) {
    const c = level.chambers[i];
    const d = Math.hypot(px - c.x, py - c.y) - c.r;
    if (d < minD) minD = d;
  }

  return minD;
}

/**
 * Inward-pointing unit normal at (px, py) computed from the SDF gradient.
 */
function levelInwardNormal(level, px, py) {
  const eps = 1.0;
  const gx = levelSDF(level, px + eps, py) - levelSDF(level, px - eps, py);
  const gy = levelSDF(level, px, py + eps) - levelSDF(level, px, py - eps);
  const len = Math.hypot(gx, gy) || 1;
  // Gradient points outward (increasing SDF), so inward normal is -grad
  return { x: -gx / len, y: -gy / len };
}

if (typeof window !== 'undefined') {
  window.STAGE_WIDTH = STAGE_WIDTH;
  window.STAGE_HEIGHT = STAGE_HEIGHT;
  window.ION_RADIUS = ION_RADIUS;
  window.LEVELS = LEVELS;
  window.levelSDF = levelSDF;
  window.levelInwardNormal = levelInwardNormal;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { STAGE_WIDTH, STAGE_HEIGHT, ION_RADIUS, LEVELS, levelSDF, levelInwardNormal };
}
