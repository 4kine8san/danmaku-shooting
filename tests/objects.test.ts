import Phaser from 'phaser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getKeyConfig } from '../src/config/KeyConfig';
import { STAGES } from '../src/data/stages';
import { Boss } from '../src/objects/Boss';
import { EnemyBullet } from '../src/objects/Bullet';
import { BulletPattern, PatternName } from '../src/objects/BulletPattern';
import { Enemy, createEnemyConfig } from '../src/objects/Enemy';
import { Player } from '../src/objects/Player';
import { StarField } from '../src/objects/StarField';
import { HeadlessGame, bootGame } from './headlessGame';

class EmptyScene extends Phaser.Scene {
  constructor() {
    super('EmptyScene');
  }
}

let headless: HeadlessGame;
let scene: Phaser.Scene;
let bullets: Phaser.Physics.Arcade.Group;

beforeEach(async () => {
  headless = await bootGame(EmptyScene);
  scene = headless.start('EmptyScene');
  bullets = scene.physics.add.group({ classType: EnemyBullet, maxSize: 500 });
});
afterEach(() => {
  headless.game.destroy(true);
  vi.useRealTimers();
});

const firedBullets = () => bullets.getChildren() as EnemyBullet[];

describe('Player', () => {
  let player: Player;
  beforeEach(() => {
    player = new Player(scene, getKeyConfig());
  });

  it('10 連鎖ごとに得点の倍率が 0.5 ずつ上がる', () => {
    const gains = Array.from({ length: 20 }, () => {
      const before = player.score;
      player.addKill(100);
      return player.score - before;
    });
    expect([gains[0], gains[8], gains[9], gains[18], gains[19]]).toEqual([100, 100, 150, 150, 200]);
    expect(player.maxChain).toBe(20);
  });

  it('3 秒間倒さないと連鎖が切れるが、最大連鎖は残る', () => {
    player.addKill(100);
    player.update(0, 2999);
    expect(player.chain).toBe(1);
    player.update(0, 1);
    expect([player.chain, player.maxChain]).toEqual([0, 1]);
  });

  it('被弾すると残機が減り、しばらく無敵になる', () => {
    player.bombs = 0;
    player.addKill(100);
    player.takeDamage();
    player.takeDamage();
    expect(player).toMatchObject({ lives: 2, chain: 0, bombs: 1, isInvincible: true });
    player.update(0, 2500);
    player.takeDamage();
    expect(player.lives).toBe(1);
  });

  it('最後の残機を失うと倒れる', () => {
    player.lives = 1;
    player.takeDamage();
    expect(player).toMatchObject({ lives: 0, isAlive: false });
  });

  it('倒れたら、自機・当たり判定の点・チャージの輪をすべて隠す', () => {
    const graphics = () =>
      (['sprite', 'hitboxGraphic', 'chargeGraphic'] as const).map(
        (key) => (player as unknown as Record<string, { visible: boolean }>)[key].visible,
      );
    player.update(0, 16);
    expect(graphics()).toContain(true);
    player.lives = 1;
    player.takeDamage();
    expect(graphics()).toEqual([false, false, false]);
  });
});

describe('StarField', () => {
  it('画面の更新の頻度が違っても、同じ時間に同じ距離を流れる', () => {
    const star = scene.add.image(0, 0, 'star');
    vi.spyOn(scene.add, 'image').mockReturnValue(star);
    const field = new StarField(scene, 1);
    const distance = (frames: number) => {
      star.y = 0;
      for (let i = 0; i < frames; i++) field.update(1000 / frames);
      return star.y;
    };
    const at60Hz = distance(60);
    expect(at60Hz).toBeGreaterThanOrEqual(30);
    expect(at60Hz).toBeLessThanOrEqual(180);
    expect(distance(144)).toBeCloseTo(at60Hz);
  });
});

describe('Boss', () => {
  let boss: Boss;
  beforeEach(() => {
    boss = new Boss(scene, bullets, { x: 240, y: 560 }, STAGES[0]);
    boss.spawn();
    headless.advance(3000, () => boss.isActive);
  });

  // ステージ 1 の閾値は 0.75 / 0.5 / 0.25 / 0
  it.each([
    [1, 0],
    [0.76, 0],
    [0.75, 1],
    [0.5, 2],
    [0.25, 3],
    [0.01, 3],
  ])('残り HP の割合が %f なら形態 %i', (ratio, phase) => {
    boss.hp = boss.maxHp * ratio;
    boss.update(1);
    expect(boss['phase']).toBe(phase);
  });

  it('登場の演出が終わるまではダメージを受けない', () => {
    boss.spawn();
    boss.isActive = false;
    expect(boss.hit(100)).toBe(false);
    expect(boss.hp).toBe(boss.maxHp);
  });

  it('HP がなくなったときだけ撃破を返す', () => {
    expect(boss.hit(boss.maxHp - 1)).toBe(false);
    expect(boss.hit(1)).toBe(true);
    expect(boss.hit(1)).toBe(false);
  });

  it('連射した後、点滅が終わると元の濃さに戻る', () => {
    for (let i = 0; i < 5; i++) {
      boss.hit(1);
      headless.advance(32);
    }
    headless.advance(500);
    expect(boss.sprite.alpha).toBe(1);
  });
});

describe('Enemy', () => {
  const spawn = (type: 'small' | 'medium' | 'large') =>
    new Enemy(scene, createEnemyConfig(type, 240, 100, 'straight', 'aimed'), bullets, {
      x: 240,
      y: 560,
    });

  it.each([
    ['small', 30],
    ['medium', 120],
    ['large', 350],
  ] as const)('%s は %i ダメージで倒れる', (type, hp) => {
    const enemy = spawn(type);
    expect(enemy.hit(hp - 1)).toBe(false);
    expect(enemy.hit(1)).toBe(true);
    expect(enemy.isAlive).toBe(false);
  });

  it('連射した後、点滅が終わると元の濃さに戻る', () => {
    const enemy = spawn('large');
    for (let i = 0; i < 5; i++) {
      enemy.hit(1);
      headless.advance(32);
    }
    headless.advance(500);
    expect(enemy.sprite.alpha).toBe(1);
  });

  it('画面の下へ出ると、倒さなくても消える', () => {
    const enemy = spawn('small');
    enemy.sprite.y = 701;
    enemy.update(16);
    expect(enemy.isAlive).toBe(false);
  });
});

describe('BulletPattern', () => {
  const fire = (pattern: PatternName, options = {}) =>
    BulletPattern.fire(scene, bullets, pattern, 240, 100, 240, 500, options);
  const velocity = (b: EnemyBullet) => b.body!.velocity;

  it.each([
    ['radial', 8],
    ['aimed', 1],
    ['spread', 8],
    ['spiral', 8],
    ['ring', 8],
    ['cross', 8],
    ['aimed_burst', 5],
    ['flower', 24],
    ['dense_aimed', 9],
  ] as const)('%s は %i 発撃つ', (pattern, count) => {
    fire(pattern);
    expect(firedBullets().filter((b) => b.active)).toHaveLength(count);
  });

  it('aimed は自機へまっすぐ飛ぶ', () => {
    fire('aimed', { speed: 200 });
    expect(velocity(firedBullets()[0]).x).toBeCloseTo(0);
    expect(velocity(firedBullets()[0]).y).toBeCloseTo(200);
  });

  it('spread は自機の方向を中心に左右対称に広がる', () => {
    fire('spread', { count: 3, speed: 200 });
    const [left, center, right] = firedBullets().map((b) => velocity(b).x);
    expect(center).toBeCloseTo(0);
    expect(left).toBeCloseTo(-right);
  });

  it('画面の外へ出た弾を使い回す', () => {
    fire('aimed');
    firedBullets()[0].y = 700;
    firedBullets()[0].preUpdate(0, 16);
    expect(firedBullets()[0].active).toBe(false);
    fire('aimed');
    expect(firedBullets()).toHaveLength(1);
  });

  it('上限の 500 発に達しても、当たり判定の対象外の弾を出さない', () => {
    fire('ring', { count: 501 });
    const shown = scene.children.list.filter((o) => o instanceof EnemyBullet && o.visible);
    expect(shown.filter((b) => !bullets.contains(b))).toEqual([]);
  });
});
