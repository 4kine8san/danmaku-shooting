import Phaser from 'phaser';
import {
  GAME_WIDTH, GAME_HEIGHT,
  PLAYER_SPEED, PLAYER_FOCUS_SPEED,
  PLAYER_SHOT_INTERVAL, PLAYER_LASER_DAMAGE, PLAYER_SHOT_DAMAGE,
  PLAYER_MAX_LIVES, PLAYER_MAX_BOMBS, PLAYER_INVINCIBLE_DURATION,
  COLORS, DEPTH,
} from '../constants';

export class Player {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private shiftKey: Phaser.Input.Keyboard.Key;
  private shotKey: Phaser.Input.Keyboard.Key;
  private bombKey: Phaser.Input.Keyboard.Key;
  private spaceKey: Phaser.Input.Keyboard.Key;

  shots: Phaser.Physics.Arcade.Group;
  lasers: Phaser.Physics.Arcade.Group;

  lives: number = PLAYER_MAX_LIVES;
  bombs: number = PLAYER_MAX_BOMBS;
  score: number = 0;
  chain: number = 0;
  maxChain: number = 0;
  chainTimer: number = 0;
  private readonly CHAIN_TIMEOUT = 3000;

  private shotTimer: number = 0;
  private invincibleTimer: number = 0;
  isInvincible: boolean = false;
  isAlive: boolean = true;
  isBombing: boolean = false;
  private bombTimer: number = 0;
  private readonly BOMB_DURATION = 2200;

  private hitboxGraphic: Phaser.GameObjects.Arc | null = null;
  private laserGraphics: Phaser.GameObjects.Graphics | null = null;
  private isShooting: boolean = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.sprite = scene.physics.add.sprite(GAME_WIDTH / 2, GAME_HEIGHT - 80, 'player');
    this.sprite.setDepth(DEPTH.PLAYER);
    this.sprite.setCollideWorldBounds(true);

    this.shots = scene.physics.add.group();
    this.lasers = scene.physics.add.group();

    const kb = scene.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.wasd = {
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
    this.shiftKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    this.shotKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.bombKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    this.spaceKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    this.hitboxGraphic = scene.add.circle(
      this.sprite.x, this.sprite.y, 3, 0xffffff, 0.8
    );
    this.hitboxGraphic.setDepth(DEPTH.PLAYER + 1);

    this.laserGraphics = scene.add.graphics();
    this.laserGraphics.setDepth(DEPTH.PLAYER_SHOT);
  }

  update(time: number, delta: number): void {
    if (!this.isAlive) return;

    this.handleMovement();
    this.handleShooting(delta);
    this.handleBomb(delta);
    this.updateInvincibility(delta);
    this.updateChain(delta);

    if (this.hitboxGraphic) {
      this.hitboxGraphic.setPosition(this.sprite.x, this.sprite.y);
    }

    // Blink when invincible
    if (this.isInvincible) {
      this.sprite.setAlpha(Math.sin(time * 0.02) > 0 ? 1 : 0.3);
    } else {
      this.sprite.setAlpha(1);
    }
  }

  private handleMovement(): void {
    const focused = this.shiftKey.isDown;
    const speed = focused ? PLAYER_FOCUS_SPEED : PLAYER_SPEED;

    const vx =
      (this.cursors.left.isDown || this.wasd.left.isDown ? -1 : 0) +
      (this.cursors.right.isDown || this.wasd.right.isDown ? 1 : 0);
    const vy =
      (this.cursors.up.isDown || this.wasd.up.isDown ? -1 : 0) +
      (this.cursors.down.isDown || this.wasd.down.isDown ? 1 : 0);

    const len = Math.sqrt(vx * vx + vy * vy) || 1;
    this.sprite.setVelocity((vx / len) * speed, (vy / len) * speed);

    this.hitboxGraphic?.setVisible(focused);
  }

  private handleShooting(delta: number): void {
    this.shotTimer -= delta;
    this.isShooting = this.shotKey.isDown || this.spaceKey.isDown;

    this.laserGraphics?.clear();

    if (!this.isShooting) return;

    if (this.shiftKey.isDown) {
      // Laser mode when focused
      this.fireLaser();
    } else {
      // Normal shot
      if (this.shotTimer <= 0) {
        this.fireShot();
        this.shotTimer = PLAYER_SHOT_INTERVAL;
      }
    }
  }

  private fireShot(): void {
    const offsets = [-10, 0, 10];
    offsets.forEach(offset => {
      const shot = this.shots.create(
        this.sprite.x + offset, this.sprite.y - 20, 'player_shot'
      ) as Phaser.Physics.Arcade.Sprite;
      shot.setDepth(DEPTH.PLAYER_SHOT);
      shot.setVelocityY(-600);
      shot.setData('damage', PLAYER_SHOT_DAMAGE);
      this.scene.time.delayedCall(1200, () => {
        if (shot.active) shot.destroy();
      });
    });
  }

  private fireLaser(): void {
    if (!this.laserGraphics) return;
    const g = this.laserGraphics;
    g.clear();

    // Draw laser beam visually
    g.lineStyle(6, COLORS.PLAYER_LASER, 0.9);
    g.lineBetween(this.sprite.x - 8, this.sprite.y - 20, this.sprite.x - 8, 0);
    g.lineBetween(this.sprite.x + 8, this.sprite.y - 20, this.sprite.x + 8, 0);

    g.lineStyle(3, 0xffcc00, 0.6);
    g.lineBetween(this.sprite.x - 8, this.sprite.y - 20, this.sprite.x - 8, 0);
    g.lineBetween(this.sprite.x + 8, this.sprite.y - 20, this.sprite.x + 8, 0);

    // Create a "hit zone" object for collision detection
    const existingLaser = this.lasers.getFirstDead(false) as Phaser.Physics.Arcade.Sprite | null;
    if (!existingLaser) {
      const lsr = this.scene.physics.add.sprite(this.sprite.x, GAME_HEIGHT / 2, 'player_laser') as Phaser.Physics.Arcade.Sprite;
      lsr.setDisplaySize(16, GAME_HEIGHT);
      lsr.setAlpha(0);
      lsr.setData('damage', PLAYER_LASER_DAMAGE);
      this.lasers.add(lsr);
    } else {
      existingLaser.setActive(true).setVisible(false);
      existingLaser.setPosition(this.sprite.x, GAME_HEIGHT / 2);
      existingLaser.setDisplaySize(16, GAME_HEIGHT);
    }
  }

  private handleBomb(delta: number): void {
    if (this.isBombing) {
      this.bombTimer -= delta;
      if (this.bombTimer <= 0) {
        this.isBombing = false;
      }
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.bombKey) && this.bombs > 0) {
      this.bombs--;
      this.activateBomb();
    }
  }

  activateBomb(): void {
    this.isBombing = true;
    this.bombTimer = this.BOMB_DURATION;
    this.isInvincible = true;
    this.invincibleTimer = this.BOMB_DURATION + 500;

    // Visual bomb effect
    const circle = this.scene.add.circle(this.sprite.x, this.sprite.y, 10, 0xffffff, 0.8);
    circle.setDepth(DEPTH.PLAYER_BOMB);

    this.scene.tweens.add({
      targets: circle,
      scaleX: 50,
      scaleY: 50,
      alpha: 0,
      duration: this.BOMB_DURATION,
      ease: 'Quad.easeOut',
      onComplete: () => circle.destroy(),
    });

    this.scene.cameras.main.flash(300, 255, 255, 255);
  }

  takeDamage(): void {
    if (this.isInvincible || !this.isAlive) return;

    this.lives--;
    this.chain = 0;
    this.chainTimer = 0;

    if (this.lives <= 0) {
      this.isAlive = false;
      this.sprite.setVisible(false);
      this.laserGraphics?.clear();
      this.hitboxGraphic?.setVisible(false);
      return;
    }

    this.isInvincible = true;
    this.invincibleTimer = PLAYER_INVINCIBLE_DURATION;
    this.bombs = Math.max(this.bombs, 1);

    this.scene.cameras.main.shake(300, 0.015);
    this.scene.cameras.main.flash(200, 255, 100, 100);
  }

  private updateInvincibility(delta: number): void {
    if (!this.isInvincible) return;
    this.invincibleTimer -= delta;
    if (this.invincibleTimer <= 0) {
      this.isInvincible = false;
    }
  }

  private updateChain(delta: number): void {
    if (this.chain > 0) {
      this.chainTimer -= delta;
      if (this.chainTimer <= 0) {
        this.chain = 0;
        this.chainTimer = 0;
      }
    }
  }

  addKill(baseScore: number): void {
    this.chain++;
    if (this.chain > this.maxChain) this.maxChain = this.chain;
    this.chainTimer = this.CHAIN_TIMEOUT;

    const multiplier = 1 + Math.floor(this.chain / 10) * 0.5;
    this.score += Math.floor(baseScore * multiplier);
  }

  getLaserLeft(): number { return this.sprite.x - 8; }
  getLaserRight(): number { return this.sprite.x + 8; }

  destroy(): void {
    this.laserGraphics?.destroy();
    this.hitboxGraphic?.destroy();
    this.shots.destroy(true);
    this.lasers.destroy(true);
  }
}
