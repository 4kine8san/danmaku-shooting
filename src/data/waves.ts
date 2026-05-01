import { GAME_WIDTH } from '../constants';
import { EnemyType } from '../objects/Enemy';
import { PatternName } from '../objects/BulletPattern';

export interface WaveEntry {
  time: number;
  type: EnemyType;
  x: number;
  movePattern: 'straight' | 'wave' | 'zigzag' | 'curve' | 'stationary';
  bulletPattern: PatternName;
}

export const WAVES: WaveEntry[] = [
  // Wave 1: Simple straights
  { time: 1000,  type: 'small',  x: GAME_WIDTH * 0.2,  movePattern: 'straight',   bulletPattern: 'aimed' },
  { time: 1200,  type: 'small',  x: GAME_WIDTH * 0.5,  movePattern: 'straight',   bulletPattern: 'aimed' },
  { time: 1400,  type: 'small',  x: GAME_WIDTH * 0.8,  movePattern: 'straight',   bulletPattern: 'aimed' },
  { time: 2000,  type: 'small',  x: GAME_WIDTH * 0.3,  movePattern: 'wave',       bulletPattern: 'radial' },
  { time: 2200,  type: 'small',  x: GAME_WIDTH * 0.7,  movePattern: 'wave',       bulletPattern: 'radial' },
  // Wave 2: Zigzag group
  { time: 4000,  type: 'small',  x: GAME_WIDTH * 0.2,  movePattern: 'zigzag',     bulletPattern: 'aimed' },
  { time: 4200,  type: 'small',  x: GAME_WIDTH * 0.4,  movePattern: 'zigzag',     bulletPattern: 'aimed' },
  { time: 4400,  type: 'small',  x: GAME_WIDTH * 0.6,  movePattern: 'zigzag',     bulletPattern: 'aimed' },
  { time: 4600,  type: 'small',  x: GAME_WIDTH * 0.8,  movePattern: 'zigzag',     bulletPattern: 'aimed' },
  // Wave 3: Medium enemies
  { time: 6000,  type: 'medium', x: GAME_WIDTH * 0.25, movePattern: 'stationary', bulletPattern: 'spread' },
  { time: 6500,  type: 'medium', x: GAME_WIDTH * 0.75, movePattern: 'stationary', bulletPattern: 'spread' },
  { time: 8000,  type: 'small',  x: GAME_WIDTH * 0.1,  movePattern: 'curve',      bulletPattern: 'radial' },
  { time: 8100,  type: 'small',  x: GAME_WIDTH * 0.3,  movePattern: 'curve',      bulletPattern: 'radial' },
  { time: 8200,  type: 'small',  x: GAME_WIDTH * 0.5,  movePattern: 'curve',      bulletPattern: 'radial' },
  { time: 8300,  type: 'small',  x: GAME_WIDTH * 0.7,  movePattern: 'curve',      bulletPattern: 'radial' },
  { time: 8400,  type: 'small',  x: GAME_WIDTH * 0.9,  movePattern: 'curve',      bulletPattern: 'radial' },
  // Wave 4: Large enemy
  { time: 10000, type: 'large',  x: GAME_WIDTH * 0.5,  movePattern: 'stationary', bulletPattern: 'flower' },
  { time: 11000, type: 'small',  x: GAME_WIDTH * 0.2,  movePattern: 'straight',   bulletPattern: 'aimed_burst' },
  { time: 11200, type: 'small',  x: GAME_WIDTH * 0.8,  movePattern: 'straight',   bulletPattern: 'aimed_burst' },
  // Wave 5: Dense formation
  { time: 13000, type: 'small',  x: GAME_WIDTH * 0.15, movePattern: 'wave',       bulletPattern: 'spread' },
  { time: 13200, type: 'small',  x: GAME_WIDTH * 0.35, movePattern: 'wave',       bulletPattern: 'spread' },
  { time: 13400, type: 'small',  x: GAME_WIDTH * 0.55, movePattern: 'wave',       bulletPattern: 'spread' },
  { time: 13600, type: 'small',  x: GAME_WIDTH * 0.75, movePattern: 'wave',       bulletPattern: 'spread' },
  { time: 14000, type: 'medium', x: GAME_WIDTH * 0.3,  movePattern: 'zigzag',     bulletPattern: 'ring' },
  { time: 14500, type: 'medium', x: GAME_WIDTH * 0.7,  movePattern: 'zigzag',     bulletPattern: 'ring' },
  // Wave 6: Pre-boss
  { time: 16000, type: 'large',  x: GAME_WIDTH * 0.25, movePattern: 'stationary', bulletPattern: 'spiral' },
  { time: 16000, type: 'large',  x: GAME_WIDTH * 0.75, movePattern: 'stationary', bulletPattern: 'spiral' },
  { time: 17000, type: 'medium', x: GAME_WIDTH * 0.5,  movePattern: 'stationary', bulletPattern: 'flower' },
  // Boss spawns at 20000ms (handled in GameScene)
];

export const BOSS_SPAWN_TIME = 20000;
