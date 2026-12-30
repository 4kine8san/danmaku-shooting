import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, DEPTH, HUD_LAYOUT } from '../constants';
import { BulletPattern } from './BulletPattern';
import { StageConfig } from '../data/stages';

export class Boss {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private bulletPool: Phaser.Physics.Arcade.Group;
  private playerRef: { x: number; y: number };
  private stageConfig: StageConfig;

  hp: number;
  maxHp: number;
  isAlive: boolean = false;
  isActive: boolean = false;
  score: number;

  private phase: number = 0;
  private shootTimer: number = 0;
  private patternIndex: number = 0;
  private spiralAngle: number = 0;
  private moveTimer: number = 0;
  private targetX: number = GAME_WIDTH / 2;

  private hpBar: Phaser.GameObjects.Graphics;
  private hpBarBg: Phaser.GameObjects.Graphics;
  private nameText: Phaser.GameObjects.Text;
  private warningText: Phaser.GameObjects.Text | null = null;

  constructor(
    scene: Phaser.Scene,
    bulletPool: Phaser.Physics.Arcade.Group,
    playerRef: { x: number; y: number },
    stageConfig: StageConfig,
  ) {
    this.scene = scene;
    this.bulletPool = bulletPool;
    this.playerRef = playerRef;
    this.stageConfig = stageConfig;
    this.maxHp = stageConfig.bossHp;
    this.hp = this.maxHp;
    this.score = stageConfig.bossScore;

    this.sprite = scene.physics.add.sprite(GAME_WIDTH / 2, -120, 'boss');
    this.sprite.setDepth(DEPTH.ENEMY);
    this.sprite.setTint(stageConfig.bossTint);
    this.sprite.setActive(false).setVisible(false);

    this.hpBarBg = scene.add.graphics().setDepth(100);
    this.hpBar = scene.add.graphics().setDepth(101);
    this.nameText = scene.add
      .text(GAME_WIDTH / 2, HUD_LAYOUT.SECOND_ROW_Y, '', {
        fontSize: '14px',
        color: '#ff4444',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5, 0)
      .setDepth(101);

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
        this.nameText.setText(this.stageConfig.bossName);
        this.drawHpBar();
      },
    });
  }

  private showWarning(): void {
    this.warningText = this.scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'WARNING!!', {
        fontSize: '40px',
        color: '#ff0000',
        fontFamily: 'monospace',
        stroke: '#880000',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(200);

    this.scene.tweens.add({
      targets: this.warningText,
      alpha: 0,
      duration: 2000,
      ease: 'Linear',
      onComplete: () => {
        this.warningText?.destroy();
        this.warningText = null;
      },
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
    const phases = this.stageConfig.bossPhases;
    let newPhase = 0;
    for (let i = 0; i < phases.length; i++) {
      if (hpRatio > phases[i].hpThreshold) {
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
    const currentPhase = this.stageConfig.bossPhases[this.phase];
    const dx = this.targetX - this.sprite.x;
    if (Math.abs(dx) < 5) {
      this.targetX = Phaser.Math.Between(80, GAME_WIDTH - 80);
    }
    this.sprite.setVelocityX(Math.sign(dx) * currentPhase.speed);
    this.sprite.y = 100 + Math.sin(this.moveTimer / 1200) * 20;
  }

  private updateShooting(delta: number): void {
    this.shootTimer -= delta;
    if (this.shootTimer > 0) return;

    const currentPhase = this.stageConfig.bossPhases[this.phase];
    this.shootTimer = currentPhase.shootInterval;
    this.spiralAngle += 0.25;

    const pattern = currentPhase.patterns[this.patternIndex % currentPhase.patterns.length];
    this.patternIndex++;

    const spd = this.phase >= 2 ? 200 : 160;

    BulletPattern.fire(
      this.scene,
      this.bulletPool,
      pattern,
      this.sprite.x,
      this.sprite.y + 40,
      this.playerRef.x,
      this.playerRef.y,
      { speed: spd, count: 12 + this.phase * 4, offset: this.spiralAngle },
    );

    if (this.phase >= 2) {
      this.scene.time.delayedCall(150, () => {
        if (!this.isAlive) return;
        BulletPattern.fire(
          this.scene,
          this.bulletPool,
          'aimed',
          this.sprite.x - 40,
          this.sprite.y + 20,
          this.playerRef.x,
          this.playerRef.y,
          { speed: spd * 1.2 },
        );
        BulletPattern.fire(
          this.scene,
          this.bulletPool,
          'aimed',
          this.sprite.x + 40,
          this.sprite.y + 20,
          this.playerRef.x,
          this.playerRef.y,
          { speed: spd * 1.2 },
        );
      });
    }
  }

  private drawHpBar(): void {
    const barW = GAME_WIDTH - 40;
    const barX = 20,
      barY = HUD_LAYOUT.BOSS_HP_BAR_Y,
      barH = HUD_LAYOUT.BOSS_HP_BAR_HEIGHT;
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
    // 点滅の途中で止めると薄いまま残り、次の点滅がその薄さへ戻るため、先に濃さを戻す
    this.scene.tweens.killTweensOf(this.sprite);
    this.sprite.setAlpha(1);
    this.scene.tweens.add({ targets: this.sprite, alpha: 0.4, duration: 50, yoyo: true });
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
