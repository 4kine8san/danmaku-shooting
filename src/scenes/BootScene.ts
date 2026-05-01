import Phaser from 'phaser';
import { COLORS } from '../constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    this.generateTextures();
    this.scene.start('TitleScene');
  }

  private g(): Phaser.GameObjects.Graphics {
    const gr = this.add.graphics();
    gr.setVisible(false);
    return gr;
  }

  private generateTextures(): void {
    this.makePlayerTexture();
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
    this.makeStarTexture();
  }

  private makePlayerTexture(): void {
    const gr = this.g();
    gr.fillStyle(COLORS.PLAYER, 1);
    gr.fillTriangle(20, 0, 0, 40, 40, 40);
    gr.fillStyle(0x0088cc, 1);
    gr.fillRect(0, 28, 40, 6);
    gr.fillStyle(0x88ffff, 1);
    gr.fillTriangle(20, 6, 14, 24, 26, 24);
    gr.fillStyle(0xff8800, 1);
    gr.fillRect(15, 38, 10, 5);
    gr.generateTexture('player', 40, 44);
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
