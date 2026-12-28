import Phaser from 'phaser';
import { COLORS } from '../constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.load.image('player_raw', 'assets/player.png');
  }

  create(): void {
    this.removeWhiteBackground();
    this.generateTextures();
    this.scene.start('TitleScene');
  }

  private removeWhiteBackground(): void {
    const texture = this.textures.get('player_raw');
    const source = texture.getSourceImage() as HTMLImageElement;

    const canvas = document.createElement('canvas');
    const w = source.width,
      h = source.height;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(source, 0, 0);

    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;
    const visited = new Uint8Array(w * h);

    const isNearWhite = (i: number) => data[i] > 220 && data[i + 1] > 220 && data[i + 2] > 220;

    // BFS flood fill from all 4 edges to find connected background white
    const queue: number[] = [];
    const enqueue = (x: number, y: number) => {
      const pi = y * w + x;
      if (!visited[pi] && isNearWhite(pi * 4)) {
        visited[pi] = 1;
        queue.push(x, y);
      }
    };
    for (let x = 0; x < w; x++) {
      enqueue(x, 0);
      enqueue(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      enqueue(0, y);
      enqueue(w - 1, y);
    }

    while (queue.length > 0) {
      const y = queue.pop()!;
      const x = queue.pop()!;
      data[(y * w + x) * 4 + 3] = 0;
      for (const [nx, ny] of [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]) {
        if (nx >= 0 && nx < w && ny >= 0 && ny < h) enqueue(nx, ny);
      }
    }

    ctx.putImageData(imageData, 0, 0);
    this.textures.addCanvas('player', canvas);
    this.textures.remove('player_raw');
  }

  private g(): Phaser.GameObjects.Graphics {
    const gr = this.add.graphics();
    gr.setVisible(false);
    return gr;
  }

  private generateTextures(): void {
    this.makePlayerShotTexture();
    this.makePlayerLaserTexture();
    this.makeEnemySmallTexture();
    this.makeEnemyMediumTexture();
    this.makeEnemyLargeTexture();
    this.makeBossTexture();
    this.makeBulletTexture();
    this.makeBulletFastTexture();
    this.makeExplosionTexture();
    this.makeBombTexture();
    this.makeBombShotTexture();
    this.makeStarTexture();
  }

  private makeBombShotTexture(): void {
    const gr = this.g();
    // 外側のグロー
    gr.fillStyle(0x4488ff, 0.15);
    gr.fillCircle(32, 32, 32);
    gr.fillStyle(0x66aaff, 0.25);
    gr.fillCircle(32, 32, 26);
    // 中間層
    gr.fillStyle(0x88ccff, 0.5);
    gr.fillCircle(32, 32, 20);
    gr.fillStyle(0xaaeeff, 0.7);
    gr.fillCircle(32, 32, 15);
    // 内側の光
    gr.fillStyle(0xffffff, 0.85);
    gr.fillCircle(32, 32, 10);
    // コア
    gr.fillStyle(0xffffff, 1);
    gr.fillCircle(32, 32, 5);
    gr.generateTexture('bomb_shot', 64, 64);
    gr.destroy();
  }

  private makePlayerShotTexture(): void {
    const gr = this.g();
    gr.fillStyle(COLORS.PLAYER_SHOT, 1);
    gr.fillRect(0, 0, 4, 12);
    gr.fillStyle(0xffffff, 0.8);
    gr.fillRect(1, 0, 2, 8);
    gr.generateTexture('player_shot', 4, 12);
    gr.destroy();
  }

  private makePlayerLaserTexture(): void {
    const gr = this.g();
    gr.fillStyle(COLORS.PLAYER_LASER, 0.9);
    gr.fillRect(0, 0, 8, 1);
    gr.generateTexture('player_laser', 8, 1);
    gr.destroy();
  }

  private makeEnemySmallTexture(): void {
    const gr = this.g();
    gr.fillStyle(COLORS.ENEMY_SMALL, 1);
    gr.fillTriangle(14, 28, 0, 0, 28, 0);
    gr.fillStyle(0xff8888, 1);
    gr.fillRect(8, 4, 12, 16);
    gr.fillStyle(0xffff00, 1);
    gr.fillCircle(14, 12, 4);
    gr.generateTexture('enemy_small', 28, 28);
    gr.destroy();
  }

  private makeEnemyMediumTexture(): void {
    const gr = this.g();
    gr.fillStyle(COLORS.ENEMY_MEDIUM, 1);
    gr.fillRect(4, 0, 32, 8);
    gr.fillRect(0, 8, 40, 28);
    gr.fillStyle(0xffcc44, 1);
    gr.fillRect(8, 8, 24, 20);
    gr.fillStyle(0xff4400, 1);
    gr.fillCircle(20, 16, 8);
    gr.generateTexture('enemy_medium', 40, 36);
    gr.destroy();
  }

  private makeEnemyLargeTexture(): void {
    const gr = this.g();
    gr.fillStyle(COLORS.ENEMY_LARGE, 1);
    gr.fillRect(8, 0, 48, 16);
    gr.fillRect(0, 16, 64, 40);
    gr.fillRect(8, 56, 48, 8);
    gr.fillStyle(0xee88ff, 1);
    gr.fillRect(12, 8, 40, 44);
    gr.fillStyle(0xff00ff, 1);
    gr.fillCircle(32, 28, 12);
    gr.fillStyle(0xffff00, 1);
    gr.fillCircle(32, 28, 6);
    gr.generateTexture('enemy_large', 64, 64);
    gr.destroy();
  }

  private makeBossTexture(): void {
    const gr = this.g();
    gr.fillStyle(0x880000, 1);
    gr.fillRect(16, 0, 96, 24);
    gr.fillRect(0, 24, 128, 72);
    gr.fillRect(16, 96, 96, 16);
    gr.fillStyle(0xcc2222, 1);
    gr.fillRect(8, 32, 112, 56);
    gr.fillStyle(0xff4400, 1);
    gr.fillCircle(64, 56, 24);
    gr.fillStyle(0xff8800, 1);
    gr.fillCircle(64, 56, 16);
    gr.fillStyle(0xffff00, 1);
    gr.fillCircle(64, 56, 8);
    gr.fillStyle(0x444444, 1);
    gr.fillRect(0, 40, 16, 8);
    gr.fillRect(112, 40, 16, 8);
    gr.fillRect(20, 0, 8, 24);
    gr.fillRect(100, 0, 8, 24);
    gr.generateTexture('boss', 128, 112);
    gr.destroy();
  }

  private makeBulletTexture(): void {
    const gr = this.g();
    gr.fillStyle(COLORS.BULLET_NORMAL, 1);
    gr.fillCircle(5, 5, 5);
    gr.fillStyle(0xffffff, 0.8);
    gr.fillCircle(5, 4, 2);
    gr.generateTexture('bullet', 10, 10);
    gr.destroy();
  }

  private makeBulletFastTexture(): void {
    const gr = this.g();
    gr.fillStyle(COLORS.BULLET_FAST, 1);
    gr.fillRect(0, 0, 4, 10);
    gr.fillStyle(0xff88cc, 1);
    gr.fillRect(1, 0, 2, 6);
    gr.generateTexture('bullet_fast', 4, 10);
    gr.destroy();
  }

  private makeExplosionTexture(): void {
    const gr = this.g();
    gr.fillStyle(0xffffff, 1);
    gr.fillCircle(16, 16, 16);
    gr.generateTexture('explosion', 32, 32);
    gr.destroy();
  }

  private makeBombTexture(): void {
    const gr = this.g();
    gr.fillStyle(0xffffff, 0.6);
    gr.fillCircle(24, 24, 24);
    gr.generateTexture('bomb_fx', 48, 48);
    gr.destroy();
  }

  private makeStarTexture(): void {
    const gr = this.g();
    gr.fillStyle(0xffffff, 1);
    gr.fillRect(0, 0, 2, 2);
    gr.generateTexture('star', 2, 2);
    gr.destroy();
  }
}
