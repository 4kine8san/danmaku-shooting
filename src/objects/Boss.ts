import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, DEPTH } from '../constants';
import { BulletPattern, PatternName } from './BulletPattern';

interface Phase {
  hpThreshold: number;
  patterns: PatternName[];
  shootInterval: number;
  speed: number;
}

export class Boss {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private bulletPool: Phaser.Physics.Arcade.Group;
  private playerRef: { x: number; y: number };

  hp: number;
  maxHp: number = 8000;
  isAlive: boolean = false;
  isActive: boolean = false;
  score: number = 50000;

  private phase: number = 0;
  private readonly phases: Phase[] = [
    { hpThreshold: 0.75, patterns: ['radial', 'aimed'],      shootInterval: 1400, speed: 60 },
    { hpThreshold: 0.50, patterns: ['spiral', 'aimed_burst'], shootInterval: 1100, speed: 80 },
    { hpThreshold: 0.25, patterns: ['flower', 'dense_aimed'], shootInterval: 900,  speed: 100 },
    { hpThreshold: 0.00, patterns: ['dense_aimed', 'ring', 'flower'], shootInterval: 700, speed: 120 },
  ];

  private shootTimer: number = 0;
  private patternIndex: number = 0;
  private spiralAngle: number = 0;
  private moveDir: number = 1;
  private moveTimer: number = 0;
  private targetX: number = GAME_WIDTH / 2;

  private hpBar: Phaser.GameObjects.Graphics;
  private hpBarBg: Phaser.GameObjects.Graphics;
  private nameText: Phaser.GameObjects.Text;
  private warningText: Phaser.GameObjects.Text | null = null;

  constructor(
    scene: Phaser.Scene,
    bulletPool: Phaser.Physics.Arcade.Group,
    playerRef: { x: number; y: number }
  ) {
    this.scene = scene;
    this.bulletPool = bulletPool;
    this.playerRef = playerRef;
    this.hp = this.maxHp;

    this.sprite = scene.physics.add.sprite(GAME_WIDTH / 2, -120, 'boss');
    this.sprite.setDepth(DEPTH.ENEMY);
    this.sprite.setActive(false).setVisible(false);

    this.hpBarBg = scene.add.graphics().setDepth(100);
    this.hpBar   = scene.add.graphics().setDepth(101);
    this.nameText = scene.add.text(GAME_WIDTH / 2, 10, '', {
      fontSize: '14px', color: '#ff4444', fontFamily: 'monospace',
    }).setOrigin(0.5, 0).setDepth(101);

    this.hpBarBg.setVisible(false);
    this.hpBar.setVisible(false);
    this.nameText.setVisible(false);
  }

  spawn(): void {
    this.isAlive = true;
    this.hp = this.maxHp;
    this.phase = 0;
    this.sprite.setActive(true).setVisible(true);
    this.sprite.setPosition(GAME_WIDTH / 2, -120);

    this.showWarning();

    this.scene.tweens.add({
      targets: this.sprite,
      y: 100,
      duration: 2500,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.isActive = true;
        this.shootTimer = 500;
        this.hpBarBg.setVisible(true);
        this.hpBar.setVisible(true);
        this.nameText.setVisible(true);
        this.nameText.setText('BOSS');
        this.drawHpBar();
      },
    });
  }

  private showWarning(): void {
    this.warningText = this.scene.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'WARNING!!', {
      fontSize: '40px',
      color: '#ff0000',
      fontFamily: 'monospace',
      stroke: '#880000',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(200);

    this.scene.tweens.add({
      targets: this.warningText,
      alpha: 0,
      duration: 2000,
      ease: 'Linear',
      onComplete: () => { this.warningText?.destroy(); this.warningText = null; },
    });
  }

  update(delta: number): void {
    if (!this.isAlive || !this.isActive) return;

    this.updatePhase();
    this.updateMovement(delta);
    this.updateShooting(delta);
    this.drawHpBar();
  }

  private updatePhase(): void {
    const hpRatio = this.hp / this.maxHp;
    let newPhase = 0;
    for (let i = this.phases.length - 1; i >= 0; i--) {
      if (hpRatio <= this.phases[i].hpThreshold) {
        newPhase = i + 1 < this.phases.length ? i + 1 : i;
        break;
      }
    }
    // Phase advances as HP drops
    for (let i = 0; i < this.phases.length; i++) {
      if (hpRatio > this.phases[i].hpThreshold) {
        newPhase = i;
        break;
      }
    }

    if (newPhase !== this.phase) {
      this.phase = newPhase;
      this.patternIndex = 0;
      this.shootTimer = 300;
      this.scene.cameras.main.flash(400, 255, 100, 0);
    }
  }

  private updateMovement(delta: number): void {
    this.moveTimer += delta;
    const currentPhase = this.phases[this.phase];

    // Horizontal patrol with occasional dashes
    const dx = this.targetX - this.sprite.x;
    if (Math.abs(dx) < 5) {
      const margin = 80;
      this.targetX = Phaser.Math.Between(margin, GAME_WIDTH - margin);
    }
    this.sprite.setVelocityX(Math.sign(dx) * currentPhase.speed);

    // Slight vertical bob
    this.sprite.y = 100 + Math.sin(this.moveTimer / 1200) * 20;
  }

  private updateShooting(delta: number): void {
    this.shootTimer -= delta;
    if (this.shootTimer > 0) return;

    const currentPhase = this.phases[this.phase];
    this.shootTimer = currentPhase.shootInterval;
    this.spiralAngle += 0.25;

    const pattern = currentPhase.patterns[this.patternIndex % currentPhase.patterns.length];
    this.patternIndex++;

    const spd = this.phase >= 2 ? 200 : 160;

    BulletPattern.fire(
      this.scene, this.bulletPool, pattern,
      this.sprite.x, this.sprite.y + 40,
      this.playerRef.x, this.playerRef.y,
      { speed: spd, count: 12 + this.phase * 4, offset: this.spiralAngle }
    );

    // Extra patterns in later phases
    if (this.phase >= 2) {
      this.scene.time.delayedCall(150, () => {
        if (!this.isAlive) return;
        BulletPattern.fire(
          this.scene, this.bulletPool, 'aimed',
          this.sprite.x - 40, this.sprite.y + 20,
          this.playerRef.x, this.playerRef.y,
          { speed: spd * 1.2 }
        );
        BulletPattern.fire(
          this.scene, this.bulletPool, 'aimed',
          this.sprite.x + 40, this.sprite.y + 20,
          this.playerRef.x, this.playerRef.y,
          { speed: spd * 1.2 }
        );
      });
    }
  }

  private drawHpBar(): void {
    const barW = GAME_WIDTH - 40;
    const barH = 10;
    const barX = 20;
    const barY = 24;

    this.hpBarBg.clear();
    this.hpBarBg.fillStyle(0x330000, 1);
    this.hpBarBg.fillRect(barX, barY, barW, barH);

    this.hpBar.clear();
    const ratio = Math.max(0, this.hp / this.maxHp);
    const color = ratio > 0.5 ? 0x00ff44 : ratio > 0.25 ? 0xffaa00 : 0xff2200;
    this.hpBar.fillStyle(color, 1);
    this.hpBar.fillRect(barX, barY, barW * ratio, barH);
    this.hpBar.lineStyle(1, 0xffffff, 0.5);
    this.hpBar.strokeRect(barX, barY, barW, barH);
  }

  hit(damage: number): boolean {
    if (!this.isAlive || !this.isActive) return false;
    this.hp -= damage;

    this.scene.tweens.killTweensOf(this.sprite);
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.4,
      duration: 50,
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
    this.isActive = false;
    this.hpBarBg.setVisible(false);
    this.hpBar.setVisible(false);
    this.nameText.setVisible(false);

    // Chain explosions
    for (let i = 0; i < 8; i++) {
      this.scene.time.delayedCall(i * 150, () => {
        const ex = this.sprite.x + Phaser.Math.Between(-50, 50);
        const ey = this.sprite.y + Phaser.Math.Between(-40, 40);
        const exp = this.scene.add.image(ex, ey, 'explosion');
        exp.setDepth(DEPTH.EXPLOSION);
        exp.setTint(COLORS.EXPLOSION);
        this.scene.tweens.add({
          targets: exp,
          scale: 3 + i * 0.5,
          alpha: 0,
          duration: 500,
          onComplete: () => exp.destroy(),
        });
      });
    }

    this.scene.time.delayedCall(1200, () => {
      this.sprite.setVisible(false);
    });
  }

  destroy(): void {
    this.hpBarBg.destroy();
    this.hpBar.destroy();
    this.nameText.destroy();
    this.warningText?.destroy();
  }
}
