import Phaser from 'phaser';
import { COLORS, DEPTH } from '../constants';
import { BulletPattern, PatternName } from './BulletPattern';

export type EnemyType = 'small' | 'medium' | 'large';

interface EnemyConfig {
  type: EnemyType;
  x: number;
  y: number;
  hp: number;
  score: number;
  movePattern: 'straight' | 'wave' | 'zigzag' | 'curve' | 'stationary';
  bulletPattern: PatternName;
  shootInterval: number;
  speed: number;
}

export class Enemy {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private bulletPool: Phaser.Physics.Arcade.Group;
  private playerRef: { x: number; y: number };

  type: EnemyType;
  hp: number;
  maxHp: number;
  score: number;
  isAlive: boolean = true;

  private movePattern: EnemyConfig['movePattern'];
  private bulletPattern: PatternName;
  private shootInterval: number;
  private shootTimer: number = 0;
  private moveTimer: number = 0;
  private speed: number;
  private spiralAngle: number = 0;
  private startX: number;

  constructor(
    scene: Phaser.Scene,
    config: EnemyConfig,
    bulletPool: Phaser.Physics.Arcade.Group,
    playerRef: { x: number; y: number },
  ) {
    this.scene = scene;
    this.bulletPool = bulletPool;
    this.playerRef = playerRef;
    this.type = config.type;
    this.hp = config.hp;
    this.maxHp = config.hp;
    this.score = config.score;
    this.movePattern = config.movePattern;
    this.bulletPattern = config.bulletPattern;
    this.shootInterval = config.shootInterval;
    this.speed = config.speed;
    this.startX = config.x;
    this.shootTimer = Phaser.Math.Between(200, this.shootInterval);

    const textureKey =
      config.type === 'small'
        ? 'enemy_small'
        : config.type === 'medium'
          ? 'enemy_medium'
          : 'enemy_large';
    this.sprite = scene.physics.add.sprite(config.x, config.y, textureKey);
    this.sprite.setDepth(DEPTH.ENEMY);
  }

  update(delta: number): void {
    if (!this.isAlive) return;

    this.updateMovement(delta);
    this.updateShooting(delta);

    // Despawn if off screen
    if (this.sprite.y > 700 || this.sprite.y < -100) {
      this.isAlive = false;
      this.sprite.destroy();
    }
  }

  private updateMovement(delta: number): void {
    this.moveTimer += delta;
    const t = this.moveTimer / 1000;

    switch (this.movePattern) {
      case 'straight':
        this.sprite.setVelocityY(this.speed);
        break;
      case 'wave':
        this.sprite.setVelocityY(this.speed);
        this.sprite.setVelocityX(Math.sin(t * 2) * this.speed * 0.8);
        break;
      case 'zigzag':
        this.sprite.setVelocityY(this.speed * 0.7);
        this.sprite.setVelocityX(Math.sign(Math.sin(t * 3)) * this.speed);
        break;
      case 'curve':
        this.sprite.setVelocityY(this.speed * 0.8);
        this.sprite.x = this.startX + Math.sin(t * 1.5) * 120;
        break;
      case 'stationary':
        if (this.sprite.y < 120) {
          this.sprite.setVelocityY(this.speed * 0.5);
        } else {
          this.sprite.setVelocity(0, 0);
        }
        break;
    }
  }

  private updateShooting(delta: number): void {
    this.shootTimer -= delta;
    if (this.shootTimer <= 0) {
      this.shootTimer = this.shootInterval;
      this.spiralAngle += 0.3;

      BulletPattern.fire(
        this.scene,
        this.bulletPool,
        this.bulletPattern,
        this.sprite.x,
        this.sprite.y,
        this.playerRef.x,
        this.playerRef.y,
        { offset: this.spiralAngle },
      );
    }
  }

  hit(damage: number): boolean {
    if (!this.isAlive) return false;
    this.hp -= damage;

    // Flash effect (連射で点滅が重なると薄いまま残るため、前の点滅を止めて濃さを戻す)
    this.scene.tweens.killTweensOf(this.sprite);
    this.sprite.setAlpha(1);
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.3,
      duration: 60,
      yoyo: true,
    });

    if (this.hp <= 0) {
      this.die();
      return true;
    }
    return false;
  }

  private die(): void {
    this.isAlive = false;
    this.spawnExplosion();
    this.sprite.destroy();
  }

  private spawnExplosion(): void {
    const size = this.type === 'small' ? 1 : this.type === 'medium' ? 1.8 : 2.8;
    const exp = this.scene.add.image(this.sprite.x, this.sprite.y, 'explosion');
    exp.setDepth(DEPTH.EXPLOSION);
    exp.setScale(0.3);
    exp.setTint(COLORS.EXPLOSION);

    this.scene.tweens.add({
      targets: exp,
      scale: size,
      alpha: 0,
      duration: 350,
      ease: 'Quad.easeOut',
      onComplete: () => exp.destroy(),
    });
  }
}

// Factory for creating enemies based on wave data
export interface WaveEnemy {
  type: EnemyType;
  x: number;
  delay: number;
  movePattern: EnemyConfig['movePattern'];
  bulletPattern: PatternName;
}

export function createEnemyConfig(
  type: EnemyType,
  x: number,
  y: number,
  movePattern: EnemyConfig['movePattern'],
  bulletPattern: PatternName,
): EnemyConfig {
  const configs: Record<EnemyType, Partial<EnemyConfig>> = {
    small: { hp: 30, score: 100, shootInterval: 2000, speed: 120 },
    medium: { hp: 120, score: 500, shootInterval: 1500, speed: 80 },
    large: { hp: 350, score: 2000, shootInterval: 1200, speed: 50 },
  };
  return { type, x, y, movePattern, bulletPattern, ...configs[type] } as EnemyConfig;
}
