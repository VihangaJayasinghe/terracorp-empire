/**
 * TerraCorp: Mine to Empire — Centralized Game Balance Configuration
 * ------------------------------------------------------------------
 * Edit this file to tune game pacing, mineral prices, per-mineral
 * upgrade curves, timed custom orders, businesses, currency suffixes,
 * HQ automation costs, and prestige (IPO) scaling.
 *
 * Compatible with both Browser/WebView (window.BALANCE) and Node.js
 * (module.exports) for automated balance testing.
 */
(function (root) {
  'use strict';

  const BALANCE = {
    version: 2,
    saveKey: 'terracorp_empire_v2',

    // Extended currency / number formatting suffixes (10^3 steps)
    currencyUnits: [
      'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No',
      'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'
    ],

    // Core pacing & global multipliers
    economy: {
      comboStep: 0.12,
      comboMax: 2.5,
      comboDuration: 1.6,
      overclockDuration: 30,
      overclockCooldown: 120,
      overclockMult: 2.0,
      marketTickSeconds: 10,
      marketMin: 0.72,
      marketMax: 1.48,
      offlineMaxSeconds: 28800, // 8 hours
      offlineBizEfficiency: 0.55,
      offlineDrillEfficiency: 0.30,
      ipoBaseThreshold: 25e6,   // $25M lifetime for first share
      shareBonusPerShare: 0.25  // +25% global profit per Equity Share
    },

    // Per-mineral upgrade curve formulas
    // (Individual mineral baseCost & costGrowth are defined on each mineral below)
    tools: {
      // Pickaxe yield per manual tap
      pickYield: (pickLv, scanLv) =>
        Math.pow(pickLv, 1.38) * (1 + scanLv * 0.22),

      // Scanner critical hit chance & multiplier
      critChance: (scanLv) =>
        Math.min(0.65, 0.05 + scanLv * 0.035),
      critMult: (scanLv) =>
        2.5 + scanLv * 0.15,

      // Auto-drill: intentionally much less efficient than tapping early on,
      // expensive to buy & upgrade, but very rewarding at higher levels.
      drillCyclesPerSec: (drillLv, scanLv) =>
        drillLv <= 0 ? 0 : 0.45 * Math.pow(1.14, Math.max(0, drillLv - 1)) * (1 + scanLv * 0.08),
      drillOrePerCycle: (drillLv, pickLv, scanLv) =>
        drillLv <= 0 ? 0 : Math.max(0.25, Math.pow(pickLv, 1.15) * (0.28 + drillLv * 0.06)) * (1 + scanLv * 0.12) * 1.2,

      // Upgrade cost calculators
      pickCost: (m, pickLv) =>
        Math.floor(m.tools.pickBaseCost * Math.pow(m.tools.pickGrowth, Math.max(0, pickLv - 1))),
      drillCost: (m, drillLv) =>
        Math.floor(m.tools.drillBaseCost * Math.pow(m.tools.drillGrowth, Math.max(0, drillLv))),
      scanCost: (m, scanLv) =>
        Math.floor(m.tools.scanBaseCost * Math.pow(m.tools.scanGrowth, Math.max(0, scanLv)))
    },

    // Timed Custom Orders (Supply Contracts)
    orders: {
      minDurationSec: 75,
      maxDurationSec: 180,
      extraDurationPerMineral: 30,
      singleRewardMin: 1.85,
      singleRewardMax: 2.25,
      comboBaseRewardMult: 2.15,
      comboBonusPerExtraMineral: 0.45,
      comboRandomBonusMax: 0.35,
      maxMineralsPerOrder: 3,
      multiMineralChance: 0.80, // When 2+ minerals unlocked, chance to request 2+ types
      baseQtyMultiplier: 14,
      pickQtyWeight: 6,
      drillQtyWeight: 3
    },

    // HQ Automation unlock costs
    automation: {
      brokerCost: 25e3,        // $25K
      autoContractCost: 180e3, // $180K
      autoBuyCost: 2.5e6       // $2.5M
    },

    // Business milestone multipliers
    businessMilestones: [
      { level: 10, mult: 2 },
      { level: 25, mult: 2 },
      { level: 50, mult: 2 },
      { level: 100, mult: 3 }
    ],

    // Minerals — ordered from shallowest to deepest.
    // To add a new mineral: append an entry here with unique `id`, `unlockCost`,
    // `base`, `tools` costs/growth, and color palette.
    // Notice: each mineral's auto-drill costs MORE than the next mineral's unlock,
    // encouraging players to push deeper before automating the previous vein.
    minerals: [
      {
        id: 'copper', name: 'Copper', layer: 'Copper Seam', depth: 120,
        base: 3, unlockCost: 0,
        tools: {
          pickBaseCost: 40,       pickGrowth: 1.75,
          scanBaseCost: 220,      scanGrowth: 2.25,
          drillBaseCost: 12000,   drillGrowth: 2.15
        },
        color: '#d97706', vein: '#fb923c', glow: '#fdba74', rock: '#2d1f18', wall: '#17110e'
      },
      {
        id: 'iron', name: 'Iron', layer: 'Iron Deposit', depth: 380,
        base: 18, unlockCost: 3500,
        tools: {
          pickBaseCost: 4500,     pickGrowth: 1.80,
          scanBaseCost: 22000,    scanGrowth: 2.30,
          drillBaseCost: 140000,  drillGrowth: 2.20
        },
        color: '#64748b', vein: '#cbd5e1', glow: '#e2e8f0', rock: '#1e2530', wall: '#0f141c'
      },
      {
        id: 'silver', name: 'Silver', layer: 'Silver Vein', depth: 820,
        base: 120, unlockCost: 65000,
        tools: {
          pickBaseCost: 85000,    pickGrowth: 1.85,
          scanBaseCost: 420000,   scanGrowth: 2.35,
          drillBaseCost: 2800000, drillGrowth: 2.25
        },
        color: '#94a3b8', vein: '#bae6fd', glow: '#f0f9ff', rock: '#192636', wall: '#0d141f'
      },
      {
        id: 'gold', name: 'Gold', layer: 'Gold Reef', depth: 1650,
        base: 900, unlockCost: 1400000,
        tools: {
          pickBaseCost: 1800000,   pickGrowth: 1.90,
          scanBaseCost: 9000000,   scanGrowth: 2.40,
          drillBaseCost: 65000000, drillGrowth: 2.30
        },
        color: '#ca8a04', vein: '#fde047', glow: '#fef08a', rock: '#292213', wall: '#141109'
      },
      {
        id: 'titanium', name: 'Titanium', layer: 'Titanium Core', depth: 2900,
        base: 7500, unlockCost: 35000000,
        tools: {
          pickBaseCost: 45000000,    pickGrowth: 1.95,
          scanBaseCost: 240000000,   scanGrowth: 2.45,
          drillBaseCost: 1800000000, drillGrowth: 2.35
        },
        color: '#0284c7', vein: '#38bdf8', glow: '#bae6fd', rock: '#102433', wall: '#08131d'
      },
      {
        id: 'aether', name: 'Aether', layer: 'Aether Crystal', depth: 5200,
        base: 75000, unlockCost: 1100000000,
        tools: {
          pickBaseCost: 1400000000,   pickGrowth: 2.00,
          scanBaseCost: 8000000000,   scanGrowth: 2.50,
          drillBaseCost: 65000000000, drillGrowth: 2.40
        },
        color: '#9333ea', vein: '#e879f9', glow: '#fae8ff', rock: '#231330', wall: '#11091a'
      }
    ],

    // Businesses — massive milestone investments with huge price gaps (70x–267x)
    // Starts humble with a Lemon Stand and scales into a cosmic empire.
    // To add a new business: append an entry here and optionally add its SVG shape in index.html.
    businesses: [
      { id: 'lemon',   name: 'Lemon Stand',          baseCost: 5e3,     costMult: 1.22, baseIncome: 22,     cycle: 2.0,  managerCost: 45e3,    managerName: 'Kid Timmy',       color: '#facc15' },
      { id: 'bakery',  name: 'Corner Bakery',        baseCost: 350e3,   costMult: 1.22, baseIncome: 950,    cycle: 3.0,  managerCost: 3.2e6,   managerName: 'Chef Marie',      color: '#fb923c' },
      { id: 'coffee',  name: 'Coffee Roastery',      baseCost: 28e6,    costMult: 1.22, baseIncome: 52e3,   cycle: 4.0,  managerCost: 260e6,   managerName: 'Barista Leo',     color: '#a16207' },
      { id: 'mill',    name: 'Ore Processing Mill',  baseCost: 2.8e9,   costMult: 1.22, baseIncome: 3.4e6,  cycle: 5.0,  managerCost: 25e9,    managerName: 'Foreman Briggs',  color: '#f59e0b' },
      { id: 'truck',   name: 'Haulage Trucking Co.', baseCost: 320e9,   costMult: 1.22, baseIncome: 260e6,  cycle: 6.0,  managerCost: 2.8e12,  managerName: 'Dispatcher Maya', color: '#38bdf8' },
      { id: 'foundry', name: 'Foundry & Smeltery',   baseCost: 45e12,   costMult: 1.22, baseIncome: 24e9,   cycle: 7.0,  managerCost: 400e12,  managerName: 'Director Sato',   color: '#fb7185' },
      { id: 'chip',    name: 'Semiconductor Fab',    baseCost: 7.5e15,  costMult: 1.22, baseIncome: 2.8e12, cycle: 8.5,  managerCost: 65e15,   managerName: 'VP Vance',        color: '#34d399' },
      { id: 'orbit',   name: 'Orbital Mining Corp',  baseCost: 1.5e18,  costMult: 1.22, baseIncome: 380e12, cycle: 10.0, managerCost: 14e18,   managerName: 'Cmdr. Vega',      color: '#c084fc' },
      { id: 'hq',      name: 'TerraCorp Holding HQ', baseCost: 400e18,  costMult: 1.24, baseIncome: 68e15,  cycle: 12.0, managerCost: 3.8e21,  managerName: 'CEO Sterling',    color: '#fbbf24' }
    ],

    // Corporate rank tiers (based on lifetime cash earned)
    tiers: [
      { min: 0,      name: 'Prospector' },
      { min: 5e3,    name: 'Stand Owner' },
      { min: 75e3,   name: 'Contractor' },
      { min: 1.5e6,  name: 'Industrialist' },
      { min: 35e6,   name: 'Mining Tycoon' },
      { min: 2e9,    name: 'Conglomerate' },
      { min: 100e12, name: 'Megacorp' },
      { min: 1e18,   name: 'Global Emperor' },
      { min: 1e21,   name: 'Cosmic Titan' }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BALANCE;
  } else {
    root.BALANCE = BALANCE;
  }
})(typeof window !== 'undefined' ? window : globalThis);
