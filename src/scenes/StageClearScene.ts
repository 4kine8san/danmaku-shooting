import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants';
import { STAGES } from '../data/stages';

interface StageClearData {
  stage: number;
  score: number;
  lives: number;
  bombs: number;
  maxChain: number;
}

export class StageClearScene extends Phaser.Scene {
  private blinkTimer = 0;
  private blinkText: Phaser.GameObjects.Text | null = null;
  private nextStage = 1;
  private clearData!: StageClearData;

  constructor() {
    super({ key: 'StageClearScene' });
  }

  init(data: StageClearData): void {
    this.clearData = data;
    this.nextStage = data.stage + 1;
  }

  create(): void {
    const { stage, score, lives, bombs, maxChain } = this.clearData;
    const stageConfig = STAGES[stage - 1];
    const isAllClear = stage >= 5;

    // Overlay
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.8);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Title
    const titleStr = isAllClear ? '全面クリア！' : `STAGE ${stage} CLEAR!`;
    const titleColor = isAllClear ? '#ffff00' : '#00ffff';
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 120, titleStr, {
        fontSize: '32px',
        color: titleColor,
        fontFamily: 'monospace',
        stroke: '#000000',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 75, stageConfig.nameJP, {
        fontSize: '20px',
        color: '#aaffaa',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    // Stats
    const statY = GAME_HEIGHT / 2 - 20;
    this.add
      .text(GAME_WIDTH / 2, statY, `SCORE:     ${score.toString().padStart(8, '0')}`, {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, statY + 28, `MAX CHAIN: ${maxChain}x`, {
        fontSize: '16px',
        color: '#ffff44',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    const livesStr = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
    this.add
      .text(GAME_WIDTH / 2, statY + 56, `LIVES: ${livesStr}`, {
        fontSize: '16px',
        color: '#ff4444',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    // Continue prompt
    const promptStr = isAllClear ? 'PRESS Z TO TITLE' : `PRESS Z TO STAGE ${this.nextStage}`;
    this.blinkText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 120, promptStr, {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    if (!isAllClear) {
      const nextConfig = STAGES[this.nextStage - 1];
      this.add
        .text(
          GAME_WIDTH / 2,
          GAME_HEIGHT / 2 + 150,
          `NEXT: STAGE ${this.nextStage} - ${nextConfig.nameJP}`,
          {
            fontSize: '13px',
            color: '#888888',
            fontFamily: 'monospace',
          },
        )
        .setOrigin(0.5);
    }

    const kb = this.input.keyboard!;
    if (isAllClear) {
      kb.once('keydown-Z', () =>
        this.scene.start('GameOverScene', {
          score,
          allCleared: true,
        }),
      );
      kb.once('keydown-SPACE', () =>
        this.scene.start('GameOverScene', {
          score,
          allCleared: true,
        }),
      );
    } else {
      kb.once('keydown-Z', () => this.startNextStage());
      kb.once('keydown-SPACE', () => this.startNextStage());
    }
  }

  private startNextStage(): void {
    const { score, lives, bombs } = this.clearData;
    this.scene.start('GameScene', {
      stage: this.nextStage,
      score,
      lives,
      bombs: Math.max(bombs, 1), // guarantee at least 1 bomb for next stage
    });
  }

  update(_time: number, delta: number): void {
    this.blinkTimer += delta;
    if (this.blinkTimer > 600) this.blinkTimer = 0;
    if (this.blinkText) this.blinkText.setVisible(this.blinkTimer < 400);
  }
}
