import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants';

interface GameOverData {
  score: number;
}

export class GameOverScene extends Phaser.Scene {
  private blinkTimer: number = 0;
  private blinkText: Phaser.GameObjects.Text | null = null;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: GameOverData): void {
    const score = data.score ?? 0;

    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.85);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 100, 'GAME OVER', {
        fontSize: '36px',
        color: '#ff4444',
        fontFamily: 'monospace',
        stroke: '#000000',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, `SCORE: ${score.toString().padStart(8, '0')}`, {
        fontSize: '22px',
        color: '#ffffff',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    this.blinkText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 60, 'PRESS Z TO RETRY', {
        fontSize: '18px',
        color: '#aaaaaa',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 90, 'PRESS ESC FOR TITLE', {
        fontSize: '14px',
        color: '#666666',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);
  }

  create(): void {
    const kb = this.input.keyboard!;
    kb.once('keydown-Z', () => this.scene.start('GameScene', { stage: 1 }));
    kb.once('keydown-SPACE', () => this.scene.start('GameScene', { stage: 1 }));
    kb.once('keydown-ESC', () => this.scene.start('TitleScene'));
  }

  update(_time: number, delta: number): void {
    this.blinkTimer += delta;
    if (this.blinkTimer > 600) this.blinkTimer = 0;
    if (this.blinkText) {
      this.blinkText.setVisible(this.blinkTimer < 400);
    }
  }
}
