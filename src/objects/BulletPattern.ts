import Phaser from 'phaser';
import { EnemyBullet, BulletType } from './Bullet';
import { ENEMY_BULLET_SPEED_NORMAL } from '../constants';

export type PatternName =
  | 'radial'
  | 'aimed'
  | 'spread'
  | 'spiral'
  | 'ring'
  | 'cross'
  | 'aimed_burst'
  | 'flower'
  | 'dense_aimed';

export class BulletPattern {
  static fire(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    pattern: PatternName,
    x: number,
    y: number,
    targetX: number,
    targetY: number,
    options: { speed?: number; count?: number; offset?: number } = {},
  ): void {
    const speed = options.speed ?? ENEMY_BULLET_SPEED_NORMAL;
    const count = options.count ?? 8;
    const offset = options.offset ?? 0;

    switch (pattern) {
      case 'radial':
        BulletPattern.radial(scene, pool, x, y, count, speed, offset);
        break;
      case 'aimed':
        BulletPattern.aimed(scene, pool, x, y, targetX, targetY, speed);
        break;
      case 'spread':
        BulletPattern.spread(scene, pool, x, y, targetX, targetY, count, speed);
        break;
      case 'spiral':
        BulletPattern.spiral(scene, pool, x, y, count, speed, offset);
        break;
      case 'ring':
        BulletPattern.ring(scene, pool, x, y, count, speed);
        break;
      case 'cross':
        BulletPattern.cross(scene, pool, x, y, speed);
        break;
      case 'aimed_burst':
        BulletPattern.aimedBurst(scene, pool, x, y, targetX, targetY, speed);
        break;
      case 'flower':
        BulletPattern.flower(scene, pool, x, y, count, speed, offset);
        break;
      case 'dense_aimed':
        BulletPattern.denseAimed(scene, pool, x, y, targetX, targetY, speed);
        break;
    }
  }

  private static spawnBullet(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    vx: number,
    vy: number,
    type: BulletType = 'normal',
  ): void {
    let bullet = pool.getFirstDead(false) as EnemyBullet | null;
    if (!bullet) {
      // 上限に達したグループには追加できず、当たり判定の無い弾が画面に残ってしまう
      if (pool.isFull()) return;
      bullet = new EnemyBullet(scene, x, y);
      pool.add(bullet);
    }
    const angle = Math.atan2(vy, vx);
    bullet.fire(x, y, vx, vy, type, angle);
  }

  private static radial(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    count: number,
    speed: number,
    offset: number,
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + offset;
      this.spawnBullet(scene, pool, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed);
    }
  }

  private static aimed(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    tx: number,
    ty: number,
    speed: number,
  ): void {
    const angle = Math.atan2(ty - y, tx - x);
    this.spawnBullet(scene, pool, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, 'aimed');
  }

  private static spread(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    tx: number,
    ty: number,
    count: number,
    speed: number,
  ): void {
    const baseAngle = Math.atan2(ty - y, tx - x);
    const spread = Math.PI / 8;
    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (i - (count - 1) / 2) * (spread / (count - 1));
      this.spawnBullet(
        scene,
        pool,
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        'aimed',
      );
    }
  }

  private static spiral(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    arms: number,
    speed: number,
    offset: number,
  ): void {
    for (let i = 0; i < arms; i++) {
      const angle = (Math.PI * 2 * i) / arms + offset;
      this.spawnBullet(scene, pool, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed);
    }
  }

  private static ring(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    count: number,
    speed: number,
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      this.spawnBullet(scene, pool, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed);
    }
  }

  private static cross(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    speed: number,
  ): void {
    const dirs = [
      0,
      Math.PI / 2,
      Math.PI,
      (Math.PI * 3) / 2,
      Math.PI / 4,
      (Math.PI * 3) / 4,
      (Math.PI * 5) / 4,
      (Math.PI * 7) / 4,
    ];
    dirs.forEach((angle) => {
      this.spawnBullet(scene, pool, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed);
    });
  }

  private static aimedBurst(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    tx: number,
    ty: number,
    speed: number,
  ): void {
    const baseAngle = Math.atan2(ty - y, tx - x);
    const spread = Math.PI / 12;
    for (let i = -2; i <= 2; i++) {
      const angle = baseAngle + i * spread;
      this.spawnBullet(
        scene,
        pool,
        x,
        y,
        Math.cos(angle) * speed * (1 + Math.abs(i) * 0.1),
        Math.sin(angle) * speed * (1 + Math.abs(i) * 0.1),
        'fast',
      );
    }
  }

  private static flower(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    petals: number,
    speed: number,
    offset: number,
  ): void {
    const rings = 2;
    for (let r = 0; r < rings; r++) {
      const count = petals * (r + 1);
      const s = speed * (0.7 + r * 0.3);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + offset + (r * Math.PI) / petals;
        this.spawnBullet(scene, pool, x, y, Math.cos(angle) * s, Math.sin(angle) * s);
      }
    }
  }

  private static denseAimed(
    scene: Phaser.Scene,
    pool: Phaser.Physics.Arcade.Group,
    x: number,
    y: number,
    tx: number,
    ty: number,
    speed: number,
  ): void {
    const baseAngle = Math.atan2(ty - y, tx - x);
    for (let i = -4; i <= 4; i++) {
      const angle = baseAngle + i * (Math.PI / 32);
      const spd = speed + Phaser.Math.Between(-20, 20);
      this.spawnBullet(scene, pool, x, y, Math.cos(angle) * spd, Math.sin(angle) * spd, 'fast');
    }
  }
}
