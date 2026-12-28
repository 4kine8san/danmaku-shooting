import { PatternName } from '../objects/BulletPattern';

export interface BossPhaseConfig {
  hpThreshold: number;
  patterns: PatternName[];
  shootInterval: number;
  speed: number;
}

export interface StageConfig {
  stage: number;
  nameJP: string;
  nameEN: string;
  bgTopLeft: number;
  bgTopRight: number;
  bgBotLeft: number;
  bgBotRight: number;
  particleTint: number;
  bossName: string;
  bossHp: number;
  bossTint: number;
  bossScore: number;
  bossPhases: BossPhaseConfig[];
}

export const STAGES: StageConfig[] = [
  {
    stage: 1,
    nameJP: '神社参道',
    nameEN: 'SHRINE PATH',
    bgTopLeft: 0x0a0010,
    bgTopRight: 0x0a0010,
    bgBotLeft: 0x1a0018,
    bgBotRight: 0x1a0018,
    particleTint: 0xffaacc,
    bossName: '鳥居の門番',
    bossHp: 6000,
    bossTint: 0xff4422,
    bossScore: 50000,
    bossPhases: [
      { hpThreshold: 0.75, patterns: ['radial', 'aimed'], shootInterval: 1400, speed: 60 },
      { hpThreshold: 0.5, patterns: ['spiral', 'aimed_burst'], shootInterval: 1100, speed: 80 },
      { hpThreshold: 0.25, patterns: ['flower', 'dense_aimed'], shootInterval: 900, speed: 100 },
      { hpThreshold: 0.0, patterns: ['dense_aimed', 'ring'], shootInterval: 700, speed: 120 },
    ],
  },
  {
    stage: 2,
    nameJP: '深い森',
    nameEN: 'DEEP FOREST',
    bgTopLeft: 0x000a05,
    bgTopRight: 0x000a05,
    bgBotLeft: 0x001a0a,
    bgBotRight: 0x001a0a,
    particleTint: 0x44ff88,
    bossName: '森の主',
    bossHp: 7500,
    bossTint: 0x22bb44,
    bossScore: 70000,
    bossPhases: [
      { hpThreshold: 0.75, patterns: ['radial', 'spread'], shootInterval: 1300, speed: 70 },
      { hpThreshold: 0.5, patterns: ['ring', 'aimed_burst'], shootInterval: 1000, speed: 90 },
      { hpThreshold: 0.25, patterns: ['flower', 'spiral'], shootInterval: 850, speed: 110 },
      {
        hpThreshold: 0.0,
        patterns: ['dense_aimed', 'ring', 'flower'],
        shootInterval: 650,
        speed: 130,
      },
    ],
  },
  {
    stage: 3,
    nameJP: '川のほとり',
    nameEN: 'RIVERSIDE',
    bgTopLeft: 0x000510,
    bgTopRight: 0x000510,
    bgBotLeft: 0x000f28,
    bgBotRight: 0x000f28,
    particleTint: 0x44aaff,
    bossName: '河童の王',
    bossHp: 9000,
    bossTint: 0x2288cc,
    bossScore: 90000,
    bossPhases: [
      { hpThreshold: 0.75, patterns: ['ring', 'aimed'], shootInterval: 1200, speed: 80 },
      { hpThreshold: 0.5, patterns: ['spiral', 'ring'], shootInterval: 950, speed: 100 },
      { hpThreshold: 0.25, patterns: ['flower', 'dense_aimed'], shootInterval: 800, speed: 120 },
      {
        hpThreshold: 0.0,
        patterns: ['dense_aimed', 'spiral', 'flower'],
        shootInterval: 600,
        speed: 140,
      },
    ],
  },
  {
    stage: 4,
    nameJP: '村の中',
    nameEN: 'VILLAGE',
    bgTopLeft: 0x100800,
    bgTopRight: 0x100800,
    bgBotLeft: 0x201200,
    bgBotRight: 0x201200,
    particleTint: 0xffaa44,
    bossName: '鬼の頭領',
    bossHp: 11000,
    bossTint: 0xff6600,
    bossScore: 120000,
    bossPhases: [
      { hpThreshold: 0.75, patterns: ['flower', 'aimed'], shootInterval: 1100, speed: 90 },
      { hpThreshold: 0.5, patterns: ['spiral', 'aimed_burst'], shootInterval: 900, speed: 110 },
      { hpThreshold: 0.25, patterns: ['ring', 'dense_aimed'], shootInterval: 750, speed: 130 },
      {
        hpThreshold: 0.0,
        patterns: ['dense_aimed', 'flower', 'ring'],
        shootInterval: 550,
        speed: 150,
      },
    ],
  },
  {
    stage: 5,
    nameJP: 'お城の中',
    nameEN: 'CASTLE',
    bgTopLeft: 0x050505,
    bgTopRight: 0x050505,
    bgBotLeft: 0x100808,
    bgBotRight: 0x100808,
    particleTint: 0xffdd44,
    bossName: '城主',
    bossHp: 14000,
    bossTint: 0xddbb00,
    bossScore: 200000,
    bossPhases: [
      { hpThreshold: 0.75, patterns: ['spiral', 'aimed_burst'], shootInterval: 1000, speed: 100 },
      { hpThreshold: 0.5, patterns: ['flower', 'ring'], shootInterval: 800, speed: 120 },
      { hpThreshold: 0.25, patterns: ['dense_aimed', 'spiral'], shootInterval: 650, speed: 140 },
      {
        hpThreshold: 0.0,
        patterns: ['dense_aimed', 'ring', 'flower', 'spiral'],
        shootInterval: 500,
        speed: 160,
      },
    ],
  },
];
