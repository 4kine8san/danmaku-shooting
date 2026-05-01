export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 640;

export const PLAYER_SPEED = 220;
export const PLAYER_FOCUS_SPEED = 110;
export const PLAYER_SHOT_INTERVAL = 80;
export const PLAYER_LASER_DAMAGE = 2;
export const PLAYER_SHOT_DAMAGE = 10;
export const PLAYER_MAX_LIVES = 3;
export const PLAYER_MAX_BOMBS = 3;
export const PLAYER_INVINCIBLE_DURATION = 2500;

export const SCROLL_SPEED = 1.2;

export const ENEMY_BULLET_SPEED_NORMAL = 180;
export const ENEMY_BULLET_SPEED_FAST = 300;

export const COLORS = {
  PLAYER: 0x00ffff,
  PLAYER_SHOT: 0xffff00,
  PLAYER_LASER: 0xff4400,
  PLAYER_BOMB: 0xffffff,
  ENEMY_SMALL: 0xff4444,
  ENEMY_MEDIUM: 0xff8800,
  ENEMY_LARGE: 0xcc00ff,
  BOSS: 0xff0000,
  BULLET_NORMAL: 0xff6699,
  BULLET_FAST: 0xff0066,
  BULLET_AIMED: 0xffaa00,
  HIT_EFFECT: 0xffffff,
  EXPLOSION: 0xff8800,
  STAR: 0xffffff,
  UI_TEXT: 0xffffff,
  UI_ACCENT: 0x00ffff,
  CHAIN_TEXT: 0xffff00,
};

export const DEPTH = {
  BACKGROUND: 0,
  STARS: 1,
  ENEMY_BULLET: 5,
  ENEMY: 10,
  PLAYER_SHOT: 15,
  PLAYER: 20,
  PLAYER_BOMB: 25,
  EXPLOSION: 30,
  UI: 100,
};
