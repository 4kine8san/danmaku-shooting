import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, DEPTH } from '../constants';

interface Star {
  sprite: Phaser.GameObjects.Image;
  speed: number;
}

export class StarField {
  private stars: Star[] = [];
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, count = 80, tint = 0xffffff) {
    this.scene = scene;
    for (let i = 0; i < count; i++) {
      const sprite = scene.add.image(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(0, GAME_HEIGHT),
        'star',
      );
      const speed = Phaser.Math.FloatBetween(0.5, 3);
      sprite.setAlpha(Phaser.Math.FloatBetween(0.2, 1));
      sprite.setScale(speed > 2 ? 1.5 : 1);
      sprite.setTint(tint);
      sprite.setDepth(DEPTH.STARS);
      this.stars.push({ sprite, speed });
    }
  }

  update(): void {
    for (const star of this.stars) {
      star.sprite.y += star.speed;
      if (star.sprite.y > GAME_HEIGHT + 4) {
        star.sprite.y = -4;
        star.sprite.x = Phaser.Math.Between(0, GAME_WIDTH);
      }
    }
  }

  destroy(): void {
    this.stars.forEach((s) => s.sprite.destroy());
    this.stars = [];
  }
}
