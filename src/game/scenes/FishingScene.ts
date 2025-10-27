import Phaser from 'phaser';
import { FishController } from '../controllers/FishController';
import PlayerData from '../managers/PlayerData';

export class FishingScene extends Phaser.Scene {
  private fish!: FishController;
  private hook!: Phaser.GameObjects.Graphics;
  private attemptsLeft: number = 3;
  private attemptsText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;
  private timeLeft: number = 15;
  private gameActive: boolean = true;
  private readonly HIT_WINDOW = 22;
  private isCasting: boolean = false;
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private readonly HOOK_SPEED = 300;

  constructor() {
    super({ key: 'FishingScene' });
  }

  create(): void {
    const { width, height } = this.cameras.main;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x0f3460, 1);
    bg.fillRect(0, 0, width, height);

    const overlay = this.add.graphics();
    overlay.fillStyle(0x8b0000, 0.15);
    overlay.fillRect(0, 0, width, height);

    const title = this.add.text(width / 2, 40, 'HARD ZONE', {
      fontSize: '36px',
      fontFamily: 'Arial, sans-serif',
      color: '#ff4757',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);

    this.attemptsText = this.add.text(30, 30, `Attempts: ${this.attemptsLeft} / 3`, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    });

    this.timerText = this.add.text(width - 30, 30, `Time: ${this.timeLeft}s`, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    });
    this.timerText.setOrigin(1, 0);

    this.instructionText = this.add.text(width / 2, height - 40, 'Arrow Keys to Move | SPACE to Cast!', {
      fontSize: '22px',
      fontFamily: 'Arial, sans-serif',
      color: '#4fd1c5',
      fontStyle: 'bold'
    });
    this.instructionText.setOrigin(0.5);

    this.tweens.add({
      targets: this.instructionText,
      alpha: 0.3,
      duration: 800,
      yoyo: true,
      repeat: -1
    });

    this.fish = new FishController(this, { width, height });

    this.hook = this.add.graphics();
    this.hook.setPosition(width / 2, height / 2);
    this.drawHook();

    this.cursors = this.input.keyboard!.createCursorKeys();

    const particleGraphics = this.add.graphics();
    particleGraphics.fillStyle(0x4fd1c5);
    particleGraphics.fillCircle(0, 0, 4);
    particleGraphics.generateTexture('particle', 8, 8);
    particleGraphics.destroy();

    this.particles = this.add.particles(0, 0, 'particle', {
      speed: { min: 100, max: 200 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 600,
      gravityY: 200,
      emitting: false
    });

    this.input.keyboard?.on('keydown-SPACE', () => {
      this.castLine();
    });

    this.time.addEvent({
      delay: 1000,
      callback: this.updateTimer,
      callbackScope: this,
      loop: true
    });
  }

  private drawHook(): void {
    this.hook.clear();
    this.hook.lineStyle(3, 0xffffff);
    this.hook.strokeCircle(0, 0, 12);
    this.hook.lineStyle(4, 0xffffff);
    this.hook.lineBetween(-8, -8, 8, 8);
    this.hook.lineBetween(-8, 8, 8, -8);
  }

  private castLine(): void {
    if (!this.gameActive || this.isCasting) return;

    this.isCasting = true;
    this.attemptsLeft--;
    this.attemptsText.setText(`Attempts: ${this.attemptsLeft} / 3`);

    PlayerData.hardZoneAttempts++;

    const fishPos = this.fish.getPosition();
    const hookPos = { x: this.hook.x, y: this.hook.y };
    const distance = Phaser.Math.Distance.Between(fishPos.x, fishPos.y, hookPos.x, hookPos.y);

    this.tweens.add({
      targets: this.hook,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 100,
      yoyo: true,
      onComplete: () => {
        this.isCasting = false;
      }
    });

    if (distance < this.HIT_WINDOW) {
      this.onSuccess();
    } else {
      this.onFail();
    }
  }

  private async onSuccess(): Promise<void> {
    this.gameActive = false;

    this.cameras.main.shake(200, 0.003);

    const fishPos = this.fish.getPosition();
    this.particles.setPosition(fishPos.x, fishPos.y);
    this.particles.explode(30);

    const successText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 'CAUGHT!', {
      fontSize: '64px',
      fontFamily: 'Arial, sans-serif',
      color: '#4fd1c5',
      fontStyle: 'bold'
    });
    successText.setOrigin(0.5);
    successText.setAlpha(0);

    this.tweens.add({
      targets: successText,
      alpha: 1,
      scale: 1.2,
      duration: 500,
      ease: 'Bounce.easeOut'
    });

    await PlayerData.save();

    this.time.delayedCall(1500, () => {
      this.scene.start('RewardScene');
    });
  }

  private onFail(): void {
    const { width, height } = this.cameras.main;

    const failText = this.add.text(width / 2, height / 2 - 50, 'MISS!', {
      fontSize: '48px',
      fontFamily: 'Arial, sans-serif',
      color: '#ff4757',
      fontStyle: 'bold'
    });
    failText.setOrigin(0.5);
    failText.setAlpha(0);

    this.tweens.add({
      targets: failText,
      alpha: 1,
      y: height / 2 - 80,
      duration: 300,
      onComplete: () => {
        this.tweens.add({
          targets: failText,
          alpha: 0,
          duration: 500,
          delay: 500,
          onComplete: () => {
            failText.destroy();
          }
        });
      }
    });

    if (this.attemptsLeft === 0 || this.timeLeft <= 0) {
      this.endGame(false);
    }
  }

  private async endGame(success: boolean): Promise<void> {
    this.gameActive = false;

    await PlayerData.save();

    const { width, height } = this.cameras.main;
    const message = success ? 'SUCCESS!' : 'GAME OVER';

    const endText = this.add.text(width / 2, height / 2 - 50, message, {
      fontSize: '48px',
      fontFamily: 'Arial, sans-serif',
      color: success ? '#4fd1c5' : '#ff4757',
      fontStyle: 'bold'
    });
    endText.setOrigin(0.5);

    const tryAgainBtn = this.add.text(width / 2 - 100, height / 2 + 50, 'Try Again', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      backgroundColor: '#4fd1c5',
      padding: { x: 20, y: 10 }
    });
    tryAgainBtn.setOrigin(0.5);
    tryAgainBtn.setInteractive({ useHandCursor: true });
    tryAgainBtn.on('pointerdown', () => {
      this.scene.restart();
    });
    tryAgainBtn.on('pointerover', () => {
      tryAgainBtn.setScale(1.1);
    });
    tryAgainBtn.on('pointerout', () => {
      tryAgainBtn.setScale(1);
    });

    const menuBtn = this.add.text(width / 2 + 100, height / 2 + 50, 'Main Menu', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      backgroundColor: '#ff4757',
      padding: { x: 20, y: 10 }
    });
    menuBtn.setOrigin(0.5);
    menuBtn.setInteractive({ useHandCursor: true });
    menuBtn.on('pointerdown', () => {
      this.scene.start('MainMenuScene');
    });
    menuBtn.on('pointerover', () => {
      menuBtn.setScale(1.1);
    });
    menuBtn.on('pointerout', () => {
      menuBtn.setScale(1);
    });
  }

  private updateTimer(): void {
    if (!this.gameActive) return;

    this.timeLeft--;
    this.timerText.setText(`Time: ${this.timeLeft}s`);

    if (this.timeLeft <= 0) {
      this.endGame(false);
    }
  }

  update(_time: number, delta: number): void {
    if (this.gameActive && this.fish) {
      this.fish.update(delta);
    }

    if (this.gameActive && !this.isCasting) {
      const deltaSeconds = delta / 1000;
      const { width, height } = this.cameras.main;

      if (this.cursors.left.isDown) {
        this.hook.x -= this.HOOK_SPEED * deltaSeconds;
      }
      if (this.cursors.right.isDown) {
        this.hook.x += this.HOOK_SPEED * deltaSeconds;
      }
      if (this.cursors.up.isDown) {
        this.hook.y -= this.HOOK_SPEED * deltaSeconds;
      }
      if (this.cursors.down.isDown) {
        this.hook.y += this.HOOK_SPEED * deltaSeconds;
      }

      this.hook.x = Phaser.Math.Clamp(this.hook.x, 50, width - 50);
      this.hook.y = Phaser.Math.Clamp(this.hook.y, 100, height - 50);
    }
  }
}
