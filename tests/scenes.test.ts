import Phaser from 'phaser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GAME_WIDTH, HUD_LAYOUT } from '../src/constants';
import { STAGE_WAVES } from '../src/data/waves';
import { Boss } from '../src/objects/Boss';
import { EnemyBullet } from '../src/objects/Bullet';
import { BulletPattern } from '../src/objects/BulletPattern';
import { Enemy } from '../src/objects/Enemy';
import { Player } from '../src/objects/Player';
import { GameOverScene } from '../src/scenes/GameOverScene';
import { GameScene } from '../src/scenes/GameScene';
import { StageClearScene } from '../src/scenes/StageClearScene';
import { TitleScene } from '../src/scenes/TitleScene';
import { HeadlessGame, bootGame } from './headlessGame';

/** テストから見る GameScene の中身 */
interface GameInternals extends Phaser.Scene {
  player: Player;
  boss: Boss;
  enemies: Enemy[];
  enemyBullets: Phaser.Physics.Arcade.Group;
  elapsedTime: number;
  waveIndex: number;
}

let headless: HeadlessGame;
beforeEach(async () => {
  headless = await bootGame(TitleScene, GameScene, StageClearScene, GameOverScene);
});
afterEach(() => {
  headless.game.destroy(true);
  vi.useRealTimers();
});

const startGame = (data: object = {}) => headless.start<GameInternals>('GameScene', data);

function startBossBattle(data: object = {}) {
  const game = startGame(data);
  game.waveIndex = STAGE_WAVES[0].length;
  game.elapsedTime = 20000;
  headless.advance(4000, () => game.boss.isActive);
  return game;
}

function addShot(game: GameInternals, target: { x: number; y: number }, damage: number) {
  const shot = game.player.shots.create(target.x, target.y, 'player_shot');
  shot.setData('damage', damage);
  return shot as Phaser.Physics.Arcade.Sprite;
}

function hitPlayer(game: GameInternals) {
  const { x, y } = game.player.sprite;
  BulletPattern.fire(game, game.enemyBullets, 'aimed', x, y, x, y + 1, { speed: 1 });
  headless.advance(100);
}

describe('GameScene', () => {
  it('出現表の時刻になると敵が出る', () => {
    const game = startGame();
    headless.advance(900);
    expect(game.enemies).toHaveLength(0);
    headless.advance(200);
    expect(game.enemies).toHaveLength(1);
  });

  it('前のステージの得点・残機・ボムを引き継ぐ', () => {
    const { player } = startGame({ stage: 2, score: 1234, lives: 1, bombs: 0 });
    expect(player).toMatchObject({ score: 1234, lives: 1, bombs: 0 });
  });

  it('自機の弾が当たった敵を倒すと得点が入り、弾は消える', () => {
    const game = startGame();
    headless.advance(1100);
    const shot = addShot(game, game.enemies[0].sprite, 30);
    headless.advance(16);
    expect(game.enemies).toHaveLength(0);
    expect(game.player.score).toBe(100);
    expect(shot.active).toBe(false);
  });

  it('敵弾に当たると残機が減る', () => {
    const game = startGame();
    hitPlayer(game);
    expect(game.player.lives).toBe(2);
  });

  it('最後の残機を失うとゲームオーバーになる', () => {
    hitPlayer(startGame({ lives: 1 }));
    headless.advance(2000);
    expect(headless.activeScenes()).toEqual(['GameOverScene']);
  });

  it('ボスを倒すとステージクリアへ進む', () => {
    const game = startBossBattle();
    addShot(game, game.boss.sprite, game.boss.maxHp);
    headless.advance(3000);
    expect(headless.activeScenes()).toEqual(['StageClearScene']);
  });

  it('ボスを倒した後は被弾しない', () => {
    const game = startBossBattle({ lives: 1 });
    addShot(game, game.boss.sprite, game.boss.maxHp);
    headless.advance(32);
    expect(game.boss.isAlive).toBe(false);
    hitPlayer(game);
    expect(game.player.lives).toBe(1);
  });

  it('同じフレームで当たった弾は、すべてダメージになる', () => {
    const game = startBossBattle();
    for (let i = 0; i < 3; i++) addShot(game, game.boss.sprite, 10);
    headless.advance(16);
    expect(game.boss.hp).toBe(game.boss.maxHp - 30);
  });

  it('敵を倒した後の弾は、使わずに残す', () => {
    const game = startGame();
    headless.advance(1100);
    const shots = [30, 30].map((damage) => addShot(game, game.enemies[0].sprite, damage));
    headless.advance(16);
    expect(shots.map((s) => s.active)).toEqual([false, true]);
  });

  it('ボスを倒すと、残っていた敵弾が消える', () => {
    const game = startBossBattle();
    BulletPattern.fire(game, game.enemyBullets, 'ring', 240, 200, 240, 560, { speed: 1 });
    addShot(game, game.boss.sprite, game.boss.maxHp);
    headless.advance(16);
    expect((game.enemyBullets.getChildren() as EnemyBullet[]).some((b) => b.active)).toBe(false);
  });

  it('ボス戦の画面上部の表示は、互いに重ならない', () => {
    const game = startBossBattle();
    for (let i = 0; i < 5; i++) game.player.addKill(100); // 連鎖数を表示させる
    headless.advance(16);
    const boxes = game.children.list
      .filter((o) => o instanceof Phaser.GameObjects.Text)
      .filter((t) => t.visible && t.y < 100)
      .map((t) => {
        // jsdom は文字の幅を測れないため、等幅フォントとして見積もる(全角は半角 2 文字分)
        const fontSize = parseInt(String(t.style.fontSize));
        const width = [...t.text].reduce((w, c) => w + (c < '\u0080' ? 0.6 : 1.2) * fontSize, 0);
        return new Phaser.Geom.Rectangle(t.x - width * t.originX, t.y, width, fontSize * 1.2);
      });
    expect(boxes).toHaveLength(6);
    boxes.push(new Phaser.Geom.Rectangle(20, HUD_LAYOUT.BOSS_HP_BAR_Y, GAME_WIDTH - 40, 10));
    const overlapping = boxes.filter((a, i) =>
      boxes.some((b, j) => i !== j && Phaser.Geom.Intersects.RectangleToRectangle(a, b)),
    );
    expect(overlapping).toEqual([]);
  });
});

describe('StageClearScene', () => {
  const clear = (stage: number) =>
    headless.start('StageClearScene', { stage, score: 100, lives: 2, bombs: 0, maxChain: 5 });
  const texts = (scene: Phaser.Scene) =>
    scene.children.list.filter((o) => o instanceof Phaser.GameObjects.Text).map((t) => t.text);

  it.each(['Z', 'SPACE'])('%s で次のステージへ進み、ボムを 1 つ以上持たせる', (key) => {
    clear(1);
    headless.press(key);
    headless.advance(32);
    const game = headless.game.scene.getScene('GameScene') as GameInternals;
    expect(headless.activeScenes()).toEqual(['GameScene']);
    expect(game.player).toMatchObject({ score: 100, lives: 2, bombs: 1 });
    expect(game['initStage' as keyof GameInternals]).toBe(2);
  });

  it('最終ステージでは全面クリアを表示する', () => {
    expect(texts(clear(5))).toContain('全面クリア！');
  });

  it.each(['Z', 'SPACE'])('全面クリアの後は、案内のとおり %s でタイトルへ戻る', (key) => {
    expect(texts(clear(5))).toContain('PRESS Z TO TITLE');
    headless.press(key);
    headless.advance(32);
    expect(headless.activeScenes()).toEqual(['TitleScene']);
  });
});

it.each([
  ['Z', 'GameScene'],
  ['ESC', 'TitleScene'],
])('ゲームオーバー画面で %s を押すと %s へ移る', (key, next) => {
  headless.start('GameOverScene', { score: 100 });
  headless.press(key);
  headless.advance(32);
  expect(headless.activeScenes()).toEqual([next]);
});
