import Phaser from 'phaser';

export class FishController {
  private scene: Phaser.Scene;
  private fish: Phaser.GameObjects.Graphics;
  private velocity: { x: number; y: number };
  private bounds: { width: number; height: number };
  private changeDirectionTimer: number = 0;
  private nextDirectionChange: number = 0;
  private speed: number;

  constructor(scene: Phaser.Scene, bounds: { width: number; height: number }) {
    this.scene = scene;
    this.bounds = bounds;

    this.speed = Phaser.Math.Between(120, 360);

    const startX = Phaser.Math.Between(100, bounds.width - 100);
    const startY = Phaser.Math.Between(100, bounds.height - 100);

    this.fish = scene.add.graphics();
    this.fish.setPosition(startX, startY);
    this.drawFish();

    const angle = Phaser.Math.Between(0, 360);
    const rad = Phaser.Math.DegToRad(angle);
    this.velocity = {
      x: Math.cos(rad) * this.speed,
      y: Math.sin(rad) * this.speed
    };

    this.nextDirectionChange = Phaser.Math.FloatBetween(0.2, 0.8);
  }

  private drawFish(): void {
    this.fish.clear();

    this.fish.fillStyle(0xff6b35, 1);
    this.fish.fillEllipse(0, 0, 30, 15);

    this.fish.beginPath();
    this.fish.moveTo(-15, 0);
    this.fish.lineTo(-25, -8);
    this.fish.lineTo(-25, 8);
    this.fish.closePath();
    this.fish.fillPath();

    this.fish.fillStyle(0x000000, 1);
    this.fish.fillCircle(10, -3, 2);
  }

  update(delta: number): void {
    const deltaSeconds = delta / 1000;

    this.fish.x += this.velocity.x * deltaSeconds;
    this.fish.y += this.velocity.y * deltaSeconds;

    if (this.fish.x < 50 || this.fish.x > this.bounds.width - 50) {
      this.velocity.x *= -1;
      this.fish.x = Phaser.Math.Clamp(this.fish.x, 50, this.bounds.width - 50);
    }

    if (this.fish.y < 50 || this.fish.y > this.bounds.height - 50) {
      this.velocity.y *= -1;
      this.fish.y = Phaser.Math.Clamp(this.fish.y, 50, this.bounds.height - 50);
    }

    this.changeDirectionTimer += deltaSeconds;
    if (this.changeDirectionTimer >= this.nextDirectionChange) {
      this.changeDirection();
      this.changeDirectionTimer = 0;
      this.nextDirectionChange = Phaser.Math.FloatBetween(0.2, 0.8);
    }

    const angle = Math.atan2(this.velocity.y, this.velocity.x);
    this.fish.setRotation(angle);
  }

  private changeDirection(): void {
    const randomTurn = Phaser.Math.FloatBetween(-Math.PI / 2, Math.PI / 2);
    const currentAngle = Math.atan2(this.velocity.y, this.velocity.x);
    const newAngle = currentAngle + randomTurn;

    this.velocity.x = Math.cos(newAngle) * this.speed;
    this.velocity.y = Math.sin(newAngle) * this.speed;
  }

  getPosition(): { x: number; y: number } {
    return { x: this.fish.x, y: this.fish.y };
  }

  destroy(): void {
    this.fish.destroy();
  }

  hide(): void {
    this.fish.setVisible(false);
  }
}
