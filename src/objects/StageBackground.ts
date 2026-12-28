import Phaser from 'phaser';
import { GAME_WIDTH as W, GAME_HEIGHT as H, DEPTH } from '../constants';

export class StageBackground {
  static draw(scene: Phaser.Scene, stage: number): void {
    const g = scene.add.graphics().setDepth(DEPTH.BACKGROUND);
    switch (stage) {
      case 1:
        this.shrinePath(g);
        break;
      case 2:
        this.deepForest(g);
        break;
      case 3:
        this.riverside(g);
        break;
      case 4:
        this.village(g);
        break;
      case 5:
        this.castle(g);
        break;
      default:
        this.shrinePath(g);
    }
  }

  // ── Stage 1: 神社参道 ──────────────────────────────────────────
  private static shrinePath(g: Phaser.GameObjects.Graphics): void {
    // 夜の空（紫→暗赤）
    g.fillGradientStyle(0x0d0022, 0x0d0022, 0x3d0015, 0x3d0015, 1);
    g.fillRect(0, 0, W, H);

    // 遠景の山並み
    g.fillStyle(0x180012, 1);
    g.fillTriangle(0, 420, 150, 260, 300, 420);
    g.fillTriangle(180, 430, 330, 270, 480, 430);
    g.fillStyle(0x120010, 1);
    g.fillTriangle(0, H, 90, 360, 220, H);
    g.fillTriangle(260, H, 400, 350, W, H);

    // 石畳の参道（遠近感）
    g.fillStyle(0x2a2220, 1);
    g.beginPath();
    g.moveTo(210, 160);
    g.lineTo(270, 160);
    g.lineTo(370, H);
    g.lineTo(110, H);
    g.closePath();
    g.fillPath();
    // 石目線
    g.lineStyle(1, 0x3d3533, 0.4);
    for (let y = 200; y < H; y += 55) {
      const t = (y - 160) / (H - 160);
      g.lineBetween(210 - 100 * t, y, 270 + 100 * t, y);
    }

    // 鳥居の柱（赤）
    g.fillStyle(0xcc2200, 1);
    g.fillRect(128, 108, 26, H - 108);
    g.fillRect(326, 108, 26, H - 108);
    // 笠木（最上部横木）
    g.fillRect(96, 100, 288, 24);
    // 貫（2本目横木）
    g.fillRect(112, 130, 256, 14);
    // 柱の影
    g.fillStyle(0x881500, 1);
    g.fillRect(148, 108, 6, H - 108);
    g.fillRect(346, 108, 6, H - 108);
    // 笠木の反り（先端を少し細く見せる）
    g.fillStyle(0x3d0000, 0.5);
    g.fillTriangle(96, 100, 96, 124, 108, 112);
    g.fillTriangle(384, 100, 384, 124, 372, 112);

    // 両脇の木立
    g.fillStyle(0x060e05, 1);
    g.fillRect(0, 0, 108, H);
    g.fillStyle(0x050c04, 1);
    g.fillRect(0, 0, 75, H);
    // 木のシルエット（三角形）
    g.fillStyle(0x030a02, 1);
    g.fillTriangle(-10, 300, 55, 100, 120, 300);
    g.fillTriangle(0, 450, 60, 250, 120, 450);
    g.fillTriangle(-5, H, 50, 400, 115, H);

    g.fillStyle(0x060e05, 1);
    g.fillRect(372, 0, W, H);
    g.fillStyle(0x050c04, 1);
    g.fillRect(405, 0, W, H);
    g.fillStyle(0x030a02, 1);
    g.fillTriangle(360, 300, 425, 100, 490, 300);
    g.fillTriangle(360, 450, 420, 250, 480, 450);
    g.fillTriangle(365, H, 430, 400, 485, H);

    // 地面（石畳エリア）
    g.fillStyle(0x181412, 1);
    g.fillRect(0, H - 55, W, 55);
    g.lineStyle(1, 0x252018, 0.4);
    for (let x = 0; x < W; x += 36) g.lineBetween(x, H - 55, x, H);
    g.lineBetween(0, H - 36, W, H - 36);
    g.lineBetween(0, H - 18, W, H - 18);
  }

  // ── Stage 2: 深い森 ───────────────────────────────────────────
  private static deepForest(g: Phaser.GameObjects.Graphics): void {
    // 闇の空（ほぼ黒）
    g.fillGradientStyle(0x010806, 0x010806, 0x020d04, 0x020d04, 1);
    g.fillRect(0, 0, W, H);

    // 遠景の木（中央奥）
    g.fillStyle(0x021004, 1);
    for (let x = 110; x < W - 110; x += 55) {
      g.fillRect(x + 15, 0, 22, H * 0.7);
      g.fillTriangle(x, 120, x + 26, 0, x + 52, 120);
    }

    // 林道（ほのかに明るい）
    g.fillStyle(0x08120a, 1);
    g.beginPath();
    g.moveTo(200, 0);
    g.lineTo(280, 0);
    g.lineTo(360, H);
    g.lineTo(120, H);
    g.closePath();
    g.fillPath();

    // 両側の巨木（幹）
    g.fillStyle(0x050d04, 1);
    g.fillRect(0, 0, 115, H);
    g.fillStyle(0x040b03, 1);
    g.fillRect(0, 0, 78, H);
    g.fillStyle(0x030903, 1);
    g.fillRect(0, 0, 45, H);
    // 幹のテクスチャ
    g.lineStyle(1, 0x0a1808, 0.5);
    for (let y = 30; y < H; y += 90) {
      g.lineBetween(18, y, 36, y + 45);
      g.lineBetween(52, y + 15, 68, y + 55);
    }

    g.fillStyle(0x050d04, 1);
    g.fillRect(W - 115, 0, 115, H);
    g.fillStyle(0x040b03, 1);
    g.fillRect(W - 78, 0, 78, H);
    g.fillStyle(0x030903, 1);
    g.fillRect(W - 45, 0, 45, H);
    g.lineStyle(1, 0x0a1808, 0.5);
    for (let y = 30; y < H; y += 90) {
      g.lineBetween(W - 36, y, W - 18, y + 45);
      g.lineBetween(W - 68, y + 15, W - 52, y + 55);
    }

    // 木の葉（天蓋）
    g.fillStyle(0x011503, 1);
    for (let x = -20; x < W + 20; x += 48) {
      const r = 65 + Math.round(Math.abs(Math.sin(x * 0.07)) * 50);
      g.fillCircle(x, -8, r);
    }
    g.fillRect(0, 0, W, 55);

    // 下草
    g.fillStyle(0x030a02, 1);
    g.fillRect(0, H - 90, W, 90);
    g.fillStyle(0x061206, 1);
    for (let x = 85; x < W - 85; x += 28) {
      const gh = 18 + Math.round(Math.abs(Math.sin(x * 0.2)) * 25);
      g.fillTriangle(x - 8, H, x + 2, H - gh, x + 10, H);
    }

    // 蛍の光（淡いグロー）
    g.fillStyle(0x44ff44, 0.05);
    for (const [gx, gy] of [
      [190, 160],
      [310, 240],
      [160, 390],
      [330, 480],
      [240, 310],
    ]) {
      g.fillCircle(gx, gy, 18);
    }
  }

  // ── Stage 3: 川のほとり ──────────────────────────────────────
  private static riverside(g: Phaser.GameObjects.Graphics): void {
    // 夜空（深い藍）
    g.fillGradientStyle(0x000510, 0x000510, 0x000c20, 0x000c20, 1);
    g.fillRect(0, 0, W, H);

    // 月
    g.fillStyle(0xeeeedd, 1);
    g.fillCircle(375, 85, 32);
    // 月の模様
    g.fillStyle(0xd8d8c8, 0.5);
    g.fillCircle(382, 78, 28);
    g.fillStyle(0xccccbb, 0.3);
    g.fillCircle(362, 95, 14);
    // 月光ハロ
    g.fillStyle(0xbbbbaa, 0.07);
    g.fillCircle(375, 85, 55);

    // 遠景の山
    g.fillStyle(0x030a12, 1);
    g.fillTriangle(0, 330, 130, 185, 290, 330);
    g.fillTriangle(190, 345, 340, 192, 480, 345);
    g.fillStyle(0x020810, 1);
    g.fillTriangle(0, 365, 100, 245, 220, 365);
    g.fillTriangle(200, 370, 360, 235, 480, 370);

    // 土手・草地
    g.fillStyle(0x021008, 1);
    g.fillRect(0, H - 215, 95, 215);
    g.fillRect(W - 95, H - 215, 95, 215);

    // 川（下部）
    g.fillGradientStyle(0x001525, 0x001525, 0x001e38, 0x001e38, 1);
    g.fillRect(0, H - 195, W, 195);

    // 水面の揺らぎ
    g.lineStyle(1, 0x0055aa, 0.25);
    for (let y = H - 175; y < H; y += 16) {
      for (let x = 25; x < W - 25; x += 55) {
        const ww = 18 + Math.round(Math.abs(Math.sin((x + y) * 0.06)) * 12);
        g.lineBetween(x, y, x + ww, y);
      }
    }
    // 月の反射
    g.fillStyle(0xccccaa, 0.1);
    g.beginPath();
    g.moveTo(325, H - 195);
    g.lineTo(425, H - 195);
    g.lineTo(455, H);
    g.lineTo(295, H);
    g.closePath();
    g.fillPath();

    // 葦（土手際）
    g.lineStyle(2, 0x1a3010, 1);
    for (let x = 8; x < 90; x += 13) {
      const rh = 55 + Math.round(Math.abs(Math.sin(x * 0.35)) * 38);
      g.lineBetween(x, H - 180, x + 4, H - 180 - rh);
    }
    for (let x = W - 90; x < W - 8; x += 13) {
      const rh = 55 + Math.round(Math.abs(Math.sin(x * 0.35)) * 38);
      g.lineBetween(x, H - 180, x - 4, H - 180 - rh);
    }
    // 葦の穂
    g.fillStyle(0x2a3a14, 1);
    for (let x = 8; x < 90; x += 13) {
      g.fillCircle(x + 3, H - 218 - Math.round(Math.abs(Math.sin(x * 0.35)) * 38), 5);
    }
    for (let x = W - 90; x < W - 8; x += 13) {
      g.fillCircle(x - 3, H - 218 - Math.round(Math.abs(Math.sin(x * 0.35)) * 38), 5);
    }

    // 橋・土手道
    g.fillStyle(0x121008, 1);
    g.beginPath();
    g.moveTo(185, 360);
    g.lineTo(295, 360);
    g.lineTo(320, H - 195);
    g.lineTo(160, H - 195);
    g.closePath();
    g.fillPath();
  }

  // ── Stage 4: 村の中 ──────────────────────────────────────────
  private static village(g: Phaser.GameObjects.Graphics): void {
    // 夜の琥珀色の空
    g.fillGradientStyle(0x0f0500, 0x0f0500, 0x200a00, 0x200a00, 1);
    g.fillRect(0, 0, W, H);

    // 丘・遠景
    g.fillStyle(0x0c0400, 1);
    g.fillTriangle(0, 290, 110, 185, 240, 290);
    g.fillTriangle(180, 300, 310, 188, 440, 300);
    g.fillTriangle(350, 295, 460, 182, W, 295);
    g.fillRect(0, 290, W, 15);

    // 奥の建物（お堂）
    g.fillStyle(0x0e0700, 1);
    g.fillRect(130, 225, 220, 200);
    // 二段屋根
    g.fillTriangle(85, 225, 240, 128, 395, 225);
    g.fillTriangle(120, 175, 240, 100, 360, 175);
    g.fillStyle(0x0a0500, 1);
    g.fillTriangle(95, 225, 240, 135, 385, 225);
    // 棟（屋根の頂部）
    g.fillStyle(0x1a0d00, 1);
    g.fillRect(220, 98, 40, 10);
    // 障子（窓）
    g.fillStyle(0x1a1000, 1);
    g.fillRect(165, 265, 42, 48);
    g.fillRect(275, 265, 42, 48);
    // 扉
    g.fillStyle(0x160e00, 1);
    g.fillRect(212, 280, 56, 60);

    // 左の民家
    g.fillStyle(0x0d0600, 1);
    g.fillRect(0, 320, 125, 220);
    g.fillTriangle(-15, 320, 62, 242, 140, 320);
    g.fillStyle(0x080400, 1);
    g.fillTriangle(-10, 320, 62, 248, 134, 320);

    // 右の民家
    g.fillStyle(0x0d0600, 1);
    g.fillRect(355, 330, 125, 220);
    g.fillTriangle(340, 330, 417, 250, 494, 330);
    g.fillStyle(0x080400, 1);
    g.fillTriangle(346, 330, 417, 256, 488, 330);

    // 中央の土の道
    g.fillStyle(0x1a1108, 1);
    g.beginPath();
    g.moveTo(198, 305);
    g.lineTo(282, 305);
    g.lineTo(360, H);
    g.lineTo(120, H);
    g.closePath();
    g.fillPath();
    g.lineStyle(1, 0x251a0e, 0.45);
    for (let y = 330; y < H; y += 45) {
      const t = (y - 305) / (H - 305);
      g.lineBetween(198 - 78 * t, y, 282 + 78 * t, y);
    }

    // 提灯
    const lanternXY: [number, number][] = [
      [95, 195],
      [200, 170],
      [310, 178],
      [400, 200],
    ];
    for (const [lx, ly] of lanternXY) {
      g.lineStyle(1, 0x3d2010, 0.8);
      g.lineBetween(lx, ly - 35, lx, ly - 5);
      // 提灯本体
      g.fillStyle(0xffaa00, 0.95);
      g.fillCircle(lx, ly, 13);
      g.fillStyle(0xff7700, 0.7);
      g.fillCircle(lx, ly, 9);
      g.fillStyle(0xff4400, 0.5);
      g.fillCircle(lx, ly, 5);
      // 光の広がり
      g.fillStyle(0xff8800, 0.13);
      g.fillCircle(lx, ly, 32);
      g.fillStyle(0xff8800, 0.06);
      g.fillCircle(lx, ly, 58);
    }

    // 地面
    g.fillStyle(0x120d08, 1);
    g.fillRect(0, H - 55, W, 55);
    g.lineStyle(1, 0x1a1208, 0.35);
    g.lineBetween(0, H - 36, W, H - 36);
    g.lineBetween(0, H - 18, W, H - 18);
  }

  // ── Stage 5: お城の中 ───────────────────────────────────────
  private static castle(g: Phaser.GameObjects.Graphics): void {
    // 漆黒の背景
    g.fillStyle(0x050505, 1);
    g.fillRect(0, 0, W, H);

    // 通路の奥（わずかに明るい）
    g.fillGradientStyle(0x0d0800, 0x0d0800, 0x080600, 0x080600, 1);
    g.fillRect(95, 80, W - 190, H - 100);

    // 天井
    g.fillStyle(0x080808, 1);
    g.fillRect(0, 0, W, 82);
    // 天井梁
    g.fillStyle(0x0d0b08, 1);
    for (let x = 55; x < W; x += 110) {
      g.fillRect(x, 0, 22, 82);
    }
    g.lineStyle(1, 0x1a1a14, 0.5);
    g.lineBetween(0, 82, W, 82);

    // 石造りの巨大柱（左）
    g.fillStyle(0x111111, 1);
    g.fillRect(0, 0, 96, H);
    g.fillStyle(0x181818, 1);
    g.fillRect(0, 0, 80, H);
    // 石ブロック目地
    g.lineStyle(1, 0x0a0a0a, 0.8);
    for (let y = 0; y < H; y += 52) g.lineBetween(0, y, 80, y);
    for (let y = 0; y < H; y += 104) {
      g.lineBetween(0, y + 26, 80, y + 26);
      g.lineBetween(40, y, 40, y + 52);
    }

    // 石造りの巨大柱（右）
    g.fillStyle(0x111111, 1);
    g.fillRect(W - 96, 0, 96, H);
    g.fillStyle(0x181818, 1);
    g.fillRect(W - 80, 0, 80, H);
    g.lineStyle(1, 0x0a0a0a, 0.8);
    for (let y = 0; y < H; y += 52) g.lineBetween(W - 80, y, W, y);
    for (let y = 0; y < H; y += 104) {
      g.lineBetween(W - 80, y + 26, W, y + 26);
      g.lineBetween(W - 40, y, W - 40, y + 52);
    }

    // 松明（左右の柱に）
    for (const ty of [145, 310, 475]) {
      // 左松明
      g.fillStyle(0x4d2800, 1);
      g.fillRect(70, ty, 14, 28);
      g.fillRect(64, ty - 6, 26, 10);
      g.fillStyle(0xff8800, 0.95);
      g.fillTriangle(72, ty - 6, 77, ty - 26, 84, ty - 6);
      g.fillStyle(0xffcc00, 0.8);
      g.fillTriangle(74, ty - 6, 78, ty - 20, 82, ty - 6);
      g.fillStyle(0xffffff, 0.6);
      g.fillTriangle(76, ty - 8, 78, ty - 14, 80, ty - 8);
      g.fillStyle(0xff6600, 0.18);
      g.fillCircle(78, ty - 12, 30);
      g.fillStyle(0xff4400, 0.07);
      g.fillCircle(78, ty - 12, 55);

      // 右松明
      g.fillStyle(0x4d2800, 1);
      g.fillRect(W - 84, ty, 14, 28);
      g.fillRect(W - 90, ty - 6, 26, 10);
      g.fillStyle(0xff8800, 0.95);
      g.fillTriangle(W - 84, ty - 6, W - 78, ty - 26, W - 72, ty - 6);
      g.fillStyle(0xffcc00, 0.8);
      g.fillTriangle(W - 82, ty - 6, W - 78, ty - 20, W - 74, ty - 6);
      g.fillStyle(0xffffff, 0.6);
      g.fillTriangle(W - 80, ty - 8, W - 78, ty - 14, W - 76, ty - 8);
      g.fillStyle(0xff6600, 0.18);
      g.fillCircle(W - 78, ty - 12, 30);
      g.fillStyle(0xff4400, 0.07);
      g.fillCircle(W - 78, ty - 12, 55);
    }

    // 石畳の床
    g.fillStyle(0x121212, 1);
    g.fillRect(0, H - 95, W, 95);
    g.lineStyle(1, 0x1c1c1c, 0.6);
    for (let x = 0; x < W; x += 38) g.lineBetween(x, H - 95, x, H);
    for (let y = H - 95; y < H; y += 24) g.lineBetween(0, y, W, y);

    // 奥の大扉
    g.fillStyle(0x0a0800, 1);
    g.fillRect(170, 82, 140, H - 177);
    g.fillStyle(0x100e00, 1);
    g.fillRect(178, 90, 60, H - 185);
    g.fillRect(242, 90, 60, H - 185);
    // 装飾（金色の縁）
    g.lineStyle(1, 0x443300, 0.7);
    g.strokeRect(170, 82, 140, H - 177);
    g.lineStyle(1, 0x332200, 0.5);
    g.strokeRect(178, 90, 60, H - 185);
    g.strokeRect(242, 90, 60, H - 185);
    // 扉の把手
    g.fillStyle(0x665500, 1);
    g.fillCircle(228, H / 2, 6);
    g.fillCircle(252, H / 2, 6);
  }
}
