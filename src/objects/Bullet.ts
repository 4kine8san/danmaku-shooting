import Phaser from 'phaser';
import { DEPTH } from '../constants';

export type BulletType = 'normal' | 'fast' | 'aimed';

export class EnemyBullet extends Phaser.Physics.Arcade.Sprite {
  damage: number = 1;
  bulletType: BulletType = 'normal';

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'bullet');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.ENEMY_BULLET);
    this.setActive(false).setVisible(false);
  }

  fire(
    x: number,
    y: number,
    vx: number,
    vy: number,
    type: BulletType = 'normal',
    angle: number = 0,
  ): void {
    this.setPosition(x, y);
    this.setActive(true).setVisible(true);
    this.setVelocity(vx, vy);
    this.bulletType = type;

    if (type === 'fast') {
      this.setTexture('bullet_fast');
      this.setRotation(angle + Math.PI / 2);
    } else {
      this.setTexture('bullet');
      this.setRotation(0);
    }
  }

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    const margin = 40;
    const scene = this.scene as Phaser.Scene & {
      sys: { game: { config: { width: number; height: number } } };
    };
    const W = scene.sys.game.config.width as number;
    const H = scene.sys.game.config.height as number;
    if (this.x < -margin || this.x > W + margin || this.y < -margin || this.y > H + margin) {
      this.setActive(false).setVisible(false);
    }
  }
}
