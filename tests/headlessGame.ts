/** 画面を描かずに本物の Phaser を動かし、時間を 1 フレームずつ手動で進める */
import Phaser from 'phaser';
import { vi } from 'vitest';

const FRAME_MS = 16;

/** BootScene が作る絵の大きさ。当たり判定はこの大きさで決まる */
const TEXTURE_SIZES: Record<string, [number, number]> = {
  player: [64, 64],
  enemy_small: [28, 28],
  enemy_medium: [40, 36],
  enemy_large: [64, 64],
  boss: [128, 112],
  bullet: [10, 10],
  bullet_fast: [4, 10],
  player_shot: [4, 12],
  bomb_shot: [64, 64],
  explosion: [32, 32],
  star: [2, 2],
};

export interface HeadlessGame {
  game: Phaser.Game;
  /** 条件を満たすか、指定した時間が過ぎるまで進める */
  advance: (ms: number, until?: () => boolean) => void;
  start: <T extends Phaser.Scene>(key: string, data?: object) => T;
  press: (key: string) => void;
  activeScenes: () => string[];
}

export async function bootGame(...scenes: (typeof Phaser.Scene)[]): Promise<HeadlessGame> {
  // Phaser の Tween は引数ではなく Date を見て進むため、時計も一緒に進める
  vi.useFakeTimers({ toFake: ['Date'] });

  const game = await new Promise<Phaser.Game>((resolve) => {
    new Phaser.Game({
      type: Phaser.HEADLESS,
      width: 480,
      height: 640,
      banner: false,
      audio: { noAudio: true },
      physics: { default: 'arcade' },
      callbacks: { postBoot: resolve },
    });
  });
  game.loop.stop();
  for (const [key, [width, height]] of Object.entries(TEXTURE_SIZES)) {
    game.textures.createCanvas(key, width, height);
  }
  for (const scene of scenes) {
    game.scene.add('', scene as unknown as Phaser.Types.Scenes.SceneType, false);
  }

  let now = 0;
  const step = () => {
    now += FRAME_MS;
    vi.advanceTimersByTime(FRAME_MS);
    game.headlessStep(now, FRAME_MS);
  };
  step();

  return {
    game,
    advance: (ms, until = () => false) => {
      for (let elapsed = 0; elapsed < ms && !until(); elapsed += FRAME_MS) step();
    },
    start: <T extends Phaser.Scene>(key: string, data?: object) => {
      game.scene.start(key, data);
      step();
      return game.scene.getScene(key) as T;
    },
    press: (key) => {
      const keyCode = Phaser.Input.Keyboard.KeyCodes[key as 'Z'];
      const event = new KeyboardEvent('keydown', { keyCode } as KeyboardEventInit);
      window.dispatchEvent(event);
      step();
    },
    activeScenes: () => game.scene.getScenes(true).map((s) => s.scene.key),
  };
}
