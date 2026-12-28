import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from '../constants';

export class TitleScene extends Phaser.Scene {
  private stars: Phaser.GameObjects.Group | null = null;
  private blinkTimer = 0;
  private blinkText: Phaser.GameObjects.Text | null = null;

  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    this.createStarfield();
    this.createTitleUI();
    this.setupInput();
  }

  private createStarfield(): void {
    this.stars = this.add.group();
    for (let i = 0; i < 80; i++) {
      const x = Phaser.Math.Between(0, GAME_WIDTH);
      const y = Phaser.Math.Between(0, GAME_HEIGHT);
      const star = this.add.image(x, y, 'star');
      const speed = Phaser.Math.FloatBetween(0.5, 2);
      star.setAlpha(Phaser.Math.FloatBetween(0.3, 1));
      star.setData('speed', speed);
      this.stars.add(star);
    }
  }

  private createTitleUI(): void {
    // Background gradient effect
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x000022, 0x000022, 0x110033, 0x110033, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    bg.setDepth(-1);

    // Title
    this.add
      .text(GAME_WIDTH / 2, 160, '弾幕シューティング', {
        fontSize: '28px',
        color: '#00ffff',
        stroke: '#004488',
        strokeThickness: 4,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 200, 'DANMAKU SHOOTING', {
        fontSize: '18px',
        color: '#ff8800',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    // Controls info
    const controlsY = 340;
    this.add
      .text(GAME_WIDTH / 2, controlsY, '操作方法', {
        fontSize: '16px',
        color: '#ffff00',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    const controls = [
      '矢印キー / WASD : 移動',
      'Shift (押しながら) : 低速移動',
      'Z / Space : ショット',
      'X : ボム',
    ];
    controls.forEach((text, i) => {
      this.add
        .text(GAME_WIDTH / 2, controlsY + 28 + i * 22, text, {
          fontSize: '13px',
          color: '#aaaaaa',
          fontFamily: 'monospace',
        })
        .setOrigin(0.5);
    });

    this.blinkText = this.add
      .text(GAME_WIDTH / 2, 290, 'PRESS Z TO START', {
        fontSize: '18px',
        color: '#ffffff',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);
  }

  private setupInput(): void {
    const keys = this.input.keyboard!;
    keys.once('keydown-Z', () => this.scene.start('GameScene', { stage: 1 }));
    keys.once('keydown-SPACE', () => this.scene.start('GameScene', { stage: 1 }));
  }

  update(time: number, delta: number): void {
    // Scroll stars
    this.stars?.getChildren().forEach((obj) => {
      const star = obj as Phaser.GameObjects.Image;
      star.y += star.getData('speed');
      if (star.y > GAME_HEIGHT) {
        star.y = 0;
        star.x = Phaser.Math.Between(0, GAME_WIDTH);
      }
    });

    // Blink text
    this.blinkTimer += delta;
    if (this.blinkTimer > 600) this.blinkTimer = 0;
    if (this.blinkText) {
      this.blinkText.setVisible(this.blinkTimer < 400);
    }
  }
}
