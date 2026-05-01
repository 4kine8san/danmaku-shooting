import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, DEPTH } from '../constants';
import { Player } from '../objects/Player';
import { Enemy, createEnemyConfig } from '../objects/Enemy';
import { Boss } from '../objects/Boss';
import { EnemyBullet } from '../objects/Bullet';
import { StarField } from '../objects/StarField';
import { WAVES, BOSS_SPAWN_TIME } from '../data/waves';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private enemies: Enemy[] = [];
  private boss!: Boss;
  private enemyBullets!: Phaser.Physics.Arcade.Group;
  private starField!: StarField;

  private elapsedTime: number = 0;
  private waveIndex: number = 0;
  private bossSpawned: boolean = false;

  // UI elements
  private scoreText!: Phaser.GameObjects.Text;
  private chainText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private bombsText!: Phaser.GameObjects.Text;
  private stageText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.elapsedTime = 0;
    this.waveIndex = 0;
    this.bossSpawned = false;
    this.enemies = [];

    // Background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x000011, 0x000011, 0x110022, 0x110022, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    bg.setDepth(DEPTH.BACKGROUND);

    this.starField = new StarField(this);
    this.enemyBullets = this.physics.add.group({
      classType: EnemyBullet,
      maxSize: 400,
      runChildUpdate: true,
    });

    this.player = new Player(this);
    this.boss = new Boss(this, this.enemyBullets, this.player.sprite);

    this.setupCollisions();
    this.createUI();
  }

  private setupCollisions(): void {
    // Player shots hit enemies
    this.physics.add.overlap(
      this.player.shots,
      this.getEnemySprites(),
      (shot, _enemySprite) => {
        const s = shot as Phaser.Physics.Arcade.Sprite;
        s.destroy();
      }
    );

    // Player touched by enemy bullet
    this.physics.add.overlap(
      this.player.sprite,
      this.enemyBullets,
      (playerSprite, bulletObj) => {
        const bullet = bulletObj as EnemyBullet;
        if (bullet.active && !this.player.isInvincible && !this.player.isBombing) {
          bullet.setActive(false).setVisible(false);
          this.player.takeDamage();
          if (!this.player.isAlive) {
            this.time.delayedCall(1200, () => this.scene.start('GameOverScene', { score: this.player.score }));
          }
        }
      }
    );
  }

  private getEnemySprites(): Phaser.Physics.Arcade.Sprite[] {
    return this.enemies
      .filter(e => e.isAlive)
      .map(e => e.sprite);
  }

  private createUI(): void {
    const uiDepth = DEPTH.UI;

    // Left panel
    this.scoreText = this.add.text(8, 8, 'SCORE: 0', {
      fontSize: '14px', color: '#ffffff', fontFamily: 'monospace',
    }).setDepth(uiDepth);

    this.chainText = this.add.text(8, 26, '', {
      fontSize: '13px', color: '#ffff00', fontFamily: 'monospace',
    }).setDepth(uiDepth);

    // Right panel
    this.livesText = this.add.text(GAME_WIDTH - 8, 8, '♥♥♥', {
      fontSize: '14px', color: '#ff4444', fontFamily: 'monospace',
    }).setOrigin(1, 0).setDepth(uiDepth);

    this.bombsText = this.add.text(GAME_WIDTH - 8, 26, '✦✦✦', {
      fontSize: '14px', color: '#44aaff', fontFamily: 'monospace',
    }).setOrigin(1, 0).setDepth(uiDepth);

    this.stageText = this.add.text(GAME_WIDTH / 2, 8, 'STAGE 1', {
      fontSize: '13px', color: '#aaaaaa', fontFamily: 'monospace',
    }).setOrigin(0.5, 0).setDepth(uiDepth);
  }

  update(time: number, delta: number): void {
    this.elapsedTime += delta;

    this.starField.update();
    this.player.update(time, delta);

    this.spawnWaves();
    this.updateEnemies(delta);
    this.checkBossSpawn();

    this.updateBossCollisions();
    this.updateLaserCollisions();
    this.clearBombedBullets();

    this.boss.update(delta);
    this.updateUI();
  }

  private spawnWaves(): void {
    while (
      this.waveIndex < WAVES.length &&
      this.elapsedTime >= WAVES[this.waveIndex].time
    ) {
      const w = WAVES[this.waveIndex];
      const config = createEnemyConfig(w.type, w.x, -50, w.movePattern, w.bulletPattern);
      const enemy = new Enemy(this, config, this.enemyBullets, this.player.sprite);
      this.enemies.push(enemy);
      this.waveIndex++;
    }
  }

  private updateEnemies(delta: number): void {
    for (const enemy of this.enemies) {
      if (!enemy.isAlive) continue;
      enemy.update(delta);
    }

    // Check player shots vs enemies
    const activeShots = this.player.shots.getChildren() as Phaser.Physics.Arcade.Sprite[];
    for (const enemy of this.enemies) {
      if (!enemy.isAlive) continue;
      for (const shot of activeShots) {
        if (!shot.active) continue;
        if (Phaser.Geom.Intersects.RectangleToRectangle(
          shot.getBounds(), enemy.sprite.getBounds()
        )) {
          const killed = enemy.hit(shot.getData('damage') ?? 10);
          shot.destroy();
          if (killed) {
            this.player.addKill(enemy.score);
            this.showKillEffect(enemy.sprite.x, enemy.sprite.y, enemy.score);
          }
        }
      }
    }

    // Remove dead enemies
    this.enemies = this.enemies.filter(e => e.isAlive);
  }

  private checkBossSpawn(): void {
    if (this.bossSpawned) return;
    if (this.elapsedTime >= BOSS_SPAWN_TIME && this.enemies.length === 0) {
      this.bossSpawned = true;
      this.stageText.setText('BOSS');
      this.stageText.setColor('#ff4444');
      this.boss.spawn();
    }
  }

  private updateBossCollisions(): void {
    if (!this.boss.isAlive || !this.boss.isActive) return;

    const activeShots = this.player.shots.getChildren() as Phaser.Physics.Arcade.Sprite[];
    for (const shot of activeShots) {
      if (!shot.active) continue;
      if (Phaser.Geom.Intersects.RectangleToRectangle(
        shot.getBounds(), this.boss.sprite.getBounds()
      )) {
        const killed = this.boss.hit(shot.getData('damage') ?? 10);
        shot.destroy();
        if (killed) {
          this.player.addKill(this.boss.score);
          this.time.delayedCall(2500, () => this.scene.start('GameOverScene', {
            score: this.player.score, cleared: true,
          }));
        }
      }
    }
  }

  private updateLaserCollisions(): void {
    const lasers = this.player.lasers.getChildren() as Phaser.Physics.Arcade.Sprite[];
    if (lasers.length === 0 || !lasers[0].active) return;

    const laserX = this.player.sprite.x;
    const laserLeft = laserX - 8;
    const laserRight = laserX + 8;

    for (const enemy of this.enemies) {
      if (!enemy.isAlive) continue;
      const ex = enemy.sprite.x;
      const ey = enemy.sprite.y;
      const halfW = enemy.sprite.displayWidth / 2;
      if (ex + halfW > laserLeft && ex - halfW < laserRight && ey < this.player.sprite.y) {
        const killed = enemy.hit(2);
        if (killed) {
          this.player.addKill(enemy.score);
          this.showKillEffect(enemy.sprite.x, enemy.sprite.y, enemy.score);
        }
      }
    }

    if (this.boss.isAlive && this.boss.isActive) {
      const bx = this.boss.sprite.x;
      const by = this.boss.sprite.y;
      const bHalfW = this.boss.sprite.displayWidth / 2;
      if (bx + bHalfW > laserLeft && bx - bHalfW < laserRight && by < this.player.sprite.y) {
        const killed = this.boss.hit(2);
        if (killed) {
          this.player.addKill(this.boss.score);
          this.time.delayedCall(2500, () => this.scene.start('GameOverScene', {
            score: this.player.score, cleared: true,
          }));
        }
      }
    }

    // Deactivate laser objects each frame (recreated next frame if still firing)
    lasers.forEach(l => { l.setActive(false).setVisible(false); });
  }

  private clearBombedBullets(): void {
    if (!this.player.isBombing) return;
    const bullets = this.enemyBullets.getChildren() as EnemyBullet[];
    bullets.forEach(b => {
      if (b.active) {
        b.setActive(false).setVisible(false);
      }
    });
  }

  private showKillEffect(x: number, y: number, score: number): void {
    const text = this.add.text(x, y - 10, `+${score}`, {
      fontSize: '12px', color: '#ffff44', fontFamily: 'monospace',
    }).setDepth(DEPTH.UI - 1).setOrigin(0.5);

    this.tweens.add({
      targets: text,
      y: y - 40,
      alpha: 0,
      duration: 800,
      ease: 'Quad.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  private updateUI(): void {
    this.scoreText.setText(`SCORE: ${this.player.score.toString().padStart(8, '0')}`);

    if (this.player.chain >= 5) {
      this.chainText.setText(`CHAIN: ${this.player.chain}x`);
      this.chainText.setVisible(true);
    } else {
      this.chainText.setVisible(false);
    }

    const livesStr = '♥'.repeat(Math.max(0, this.player.lives)) +
                     '♡'.repeat(Math.max(0, 3 - this.player.lives));
    this.livesText.setText(livesStr);

    const bombStr = '✦'.repeat(Math.max(0, this.player.bombs)) +
                    '✧'.repeat(Math.max(0, 3 - this.player.bombs));
    this.bombsText.setText(bombStr);
  }
}
