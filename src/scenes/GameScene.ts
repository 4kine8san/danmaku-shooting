import Phaser from 'phaser';
import { GAME_WIDTH, DEPTH, HUD_LAYOUT } from '../constants';
import { Player } from '../objects/Player';
import { getKeyConfig } from '../config/KeyConfig';
import { Enemy, createEnemyConfig } from '../objects/Enemy';
import { Boss } from '../objects/Boss';
import { EnemyBullet } from '../objects/Bullet';
import { StarField } from '../objects/StarField';
import { STAGE_WAVES, BOSS_SPAWN_TIME } from '../data/waves';
import { STAGES, StageConfig } from '../data/stages';
import { StageBackground } from '../objects/StageBackground';

interface GameSceneData {
  stage?: number;
  score?: number;
  lives?: number;
  bombs?: number;
}

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private enemies: Enemy[] = [];
  private boss!: Boss;
  private enemyBullets!: Phaser.Physics.Arcade.Group;
  private starField!: StarField;
  private stageConfig!: StageConfig;

  private elapsedTime = 0;
  private waveIndex = 0;
  private bossSpawned = false;
  private stageClearTriggered = false;
  private gameOverTriggered = false;

  private initStage = 1;
  private initScore = 0;
  private initLives = -1;
  private initBombs = -1;

  private scoreText!: Phaser.GameObjects.Text;
  private chainText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private bombsText!: Phaser.GameObjects.Text;
  private stageText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: GameSceneData): void {
    this.initStage = data.stage ?? 1;
    this.initScore = data.score ?? 0;
    this.initLives = data.lives ?? -1;
    this.initBombs = data.bombs ?? -1;
  }

  create(): void {
    this.stageConfig = STAGES[this.initStage - 1];
    this.elapsedTime = 0;
    this.waveIndex = 0;
    this.bossSpawned = false;
    this.stageClearTriggered = false;
    this.gameOverTriggered = false;
    this.enemies = [];

    StageBackground.draw(this, this.initStage);

    this.starField = new StarField(this, 80, this.stageConfig.particleTint);

    this.enemyBullets = this.physics.add.group({
      classType: EnemyBullet,
      maxSize: 500,
      runChildUpdate: true,
    });

    this.player = new Player(this, getKeyConfig());
    if (this.initLives >= 0) this.player.lives = this.initLives;
    if (this.initBombs >= 0) this.player.bombs = this.initBombs;
    if (this.initScore > 0) this.player.score = this.initScore;

    this.boss = new Boss(this, this.enemyBullets, this.player.sprite, this.stageConfig);

    this.setupCollisions();
    this.createUI();
  }

  private setupCollisions(): void {
    this.physics.add.overlap(this.player.sprite, this.enemyBullets, (_playerSprite, bulletObj) => {
      if (this.stageClearTriggered) return;
      const bullet = bulletObj as EnemyBullet;
      if (bullet.active && !this.player.isInvincible && !this.player.isBombing) {
        bullet.setActive(false).setVisible(false);
        this.player.takeDamage();
        if (!this.player.isAlive && !this.gameOverTriggered) {
          this.gameOverTriggered = true;
          this.time.delayedCall(1200, () =>
            this.scene.start('GameOverScene', { score: this.player.score }),
          );
        }
      }
    });
  }

  private createUI(): void {
    const d = DEPTH.UI;
    this.scoreText = this.add
      .text(8, HUD_LAYOUT.TOP_ROW_Y, 'SCORE: 0', {
        fontSize: '14px',
        color: '#ffffff',
        fontFamily: 'monospace',
      })
      .setDepth(d);

    this.chainText = this.add
      .text(8, HUD_LAYOUT.SECOND_ROW_Y, '', {
        fontSize: '13px',
        color: '#ffff00',
        fontFamily: 'monospace',
      })
      .setDepth(d);

    this.livesText = this.add
      .text(GAME_WIDTH - 8, HUD_LAYOUT.TOP_ROW_Y, '♥♥♥', {
        fontSize: '14px',
        color: '#ff4444',
        fontFamily: 'monospace',
      })
      .setOrigin(1, 0)
      .setDepth(d);

    this.bombsText = this.add
      .text(GAME_WIDTH - 8, HUD_LAYOUT.SECOND_ROW_Y, '✦✦✦', {
        fontSize: '14px',
        color: '#44aaff',
        fontFamily: 'monospace',
      })
      .setOrigin(1, 0)
      .setDepth(d);

    this.stageText = this.add
      .text(
        GAME_WIDTH / 2,
        HUD_LAYOUT.TOP_ROW_Y,
        `STAGE ${this.initStage}  ${this.stageConfig.nameJP}`,
        {
          fontSize: '12px',
          color: '#aaaaaa',
          fontFamily: 'monospace',
        },
      )
      .setOrigin(0.5, 0)
      .setDepth(d);
  }

  update(time: number, delta: number): void {
    this.elapsedTime += delta;
    this.starField.update(delta);
    this.player.update(time, delta);
    this.spawnWaves();
    this.updateEnemies(delta);
    this.checkBossSpawn();
    this.updateBossCollisions();
    this.clearBombedBullets();
    this.boss.update(delta);
    this.updateUI();
  }

  private spawnWaves(): void {
    const waves = STAGE_WAVES[this.initStage - 1];
    while (this.waveIndex < waves.length && this.elapsedTime >= waves[this.waveIndex].time) {
      const w = waves[this.waveIndex];
      const config = createEnemyConfig(w.type, w.x, -50, w.movePattern, w.bulletPattern);
      this.enemies.push(new Enemy(this, config, this.enemyBullets, this.player.sprite));
      this.waveIndex++;
    }
  }

  private updateEnemies(delta: number): void {
    for (const enemy of this.enemies) {
      if (!enemy.isAlive) continue;
      enemy.update(delta);
    }

    const activeShots = this.copyOfShots();
    for (const enemy of this.enemies) {
      if (!enemy.isAlive) continue;
      for (const shot of activeShots) {
        if (!shot.active) continue;
        if (
          Phaser.Geom.Intersects.RectangleToRectangle(shot.getBounds(), enemy.sprite.getBounds())
        ) {
          const piercing = shot.getData('piercing') === true;
          if (piercing) {
            const hitSet = shot.getData('hitSet') as Set<object>;
            if (hitSet.has(enemy)) continue;
            hitSet.add(enemy);
          }
          const killed = enemy.hit(shot.getData('damage') ?? 10);
          if (!piercing) shot.destroy();
          if (killed) {
            this.player.addKill(enemy.score);
            this.showKillEffect(enemy.sprite.x, enemy.sprite.y, enemy.score);
            break; // 倒した敵に、残りの弾を使わない
          }
        }
      }
    }

    this.enemies = this.enemies.filter((e) => e.isAlive);
  }

  /** 当たった弾は destroy で一覧から抜けるため、写しを回さないと次の弾を読み飛ばす。 */
  private copyOfShots(): Phaser.Physics.Arcade.Sprite[] {
    return [...this.player.shots.getChildren()] as Phaser.Physics.Arcade.Sprite[];
  }

  private checkBossSpawn(): void {
    if (this.bossSpawned) return;
    if (this.elapsedTime >= BOSS_SPAWN_TIME && this.enemies.length === 0) {
      this.bossSpawned = true;
      this.stageText.setText(`STAGE ${this.initStage}  BOSS`);
      this.stageText.setColor('#ff4444');
      this.boss.spawn();
    }
  }

  private updateBossCollisions(): void {
    if (!this.boss.isAlive || !this.boss.isActive || this.stageClearTriggered) return;

    const activeShots = this.copyOfShots();
    for (const shot of activeShots) {
      if (!shot.active) continue;
      if (
        Phaser.Geom.Intersects.RectangleToRectangle(shot.getBounds(), this.boss.sprite.getBounds())
      ) {
        const piercing = shot.getData('piercing') === true;
        if (piercing) {
          const hitSet = shot.getData('hitSet') as Set<object>;
          if (hitSet.has(this.boss)) continue;
          hitSet.add(this.boss);
        }
        const killed = this.boss.hit(shot.getData('damage') ?? 10);
        if (!piercing) shot.destroy();
        if (killed) {
          this.stageClearTriggered = true;
          this.clearEnemyBullets();
          this.player.addKill(this.boss.score);
          this.time.delayedCall(2500, () => this.triggerStageClear());
          break;
        }
      }
    }
  }

  private triggerStageClear(): void {
    this.scene.start('StageClearScene', {
      stage: this.initStage,
      score: this.player.score,
      lives: this.player.lives,
      bombs: this.player.bombs,
      maxChain: this.player.maxChain,
    });
  }

  private clearBombedBullets(): void {
    if (this.player.isBombing) this.clearEnemyBullets();
  }

  private clearEnemyBullets(): void {
    (this.enemyBullets.getChildren() as EnemyBullet[]).forEach((b) => {
      if (b.active) b.setActive(false).setVisible(false);
    });
  }

  private showKillEffect(x: number, y: number, score: number): void {
    const text = this.add
      .text(x, y - 10, `+${score}`, {
        fontSize: '12px',
        color: '#ffff44',
        fontFamily: 'monospace',
      })
      .setDepth(DEPTH.UI - 1)
      .setOrigin(0.5);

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

    const livesStr =
      '♥'.repeat(Math.max(0, this.player.lives)) + '♡'.repeat(Math.max(0, 3 - this.player.lives));
    this.livesText.setText(livesStr);

    const bombStr =
      '✦'.repeat(Math.max(0, this.player.bombs)) + '✧'.repeat(Math.max(0, 3 - this.player.bombs));
    this.bombsText.setText(bombStr);
  }
}
