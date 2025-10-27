import Phaser from 'phaser';
import PlayerData from '../managers/PlayerData';

export class MainMenuScene extends Phaser.Scene {
  private sushiText!: Phaser.GameObjects.Text;
  private sashimiText!: Phaser.GameObjects.Text;
  private attemptsText!: Phaser.GameObjects.Text;
  private enterButton!: Phaser.GameObjects.Rectangle;
  private buttonText!: Phaser.GameObjects.Text;
  private warningText!: Phaser.GameObjects.Text;
  private readonly ENTRY_COST = 10;

  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create(): void {
    const { width, height } = this.cameras.main;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0a192f, 0x0a192f, 0x1e3a5f, 0x1e3a5f, 1);
    bg.fillRect(0, 0, width, height);

    const title = this.add.text(width / 2, 80, 'FISHING FRENZY', {
      fontSize: '56px',
      fontFamily: 'Arial, sans-serif',
      color: '#4fd1c5',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);

    const subtitle = this.add.text(width / 2, 140, 'Hard Fishing Zone', {
      fontSize: '28px',
      fontFamily: 'Arial, sans-serif',
      color: '#81e6d9'
    });
    subtitle.setOrigin(0.5);

    const currencyY = 220;
    const currencyBox = this.add.graphics();
    currencyBox.fillStyle(0x1a365d, 0.6);
    currencyBox.fillRoundedRect(width / 2 - 200, currencyY - 20, 400, 100, 10);
    currencyBox.lineStyle(2, 0x4fd1c5, 1);
    currencyBox.strokeRoundedRect(width / 2 - 200, currencyY - 20, 400, 100, 10);

    this.sushiText = this.add.text(width / 2, currencyY + 10, `Sushi: ${PlayerData.sushi}`, {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    });
    this.sushiText.setOrigin(0.5);

    this.sashimiText = this.add.text(width / 2, currencyY + 45, `Sashimi: ${PlayerData.sashimi}`, {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    });
    this.sashimiText.setOrigin(0.5);

    this.attemptsText = this.add.text(width / 2, 360, `Total Attempts: ${PlayerData.hardZoneAttempts}`, {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#a0aec0'
    });
    this.attemptsText.setOrigin(0.5);

    this.enterButton = this.add.rectangle(width / 2, 450, 300, 70, 0x38b2ac);
    this.enterButton.setInteractive({ useHandCursor: true });
    this.enterButton.setStrokeStyle(3, 0x4fd1c5);

    this.buttonText = this.add.text(width / 2, 450, `Enter Hard Zone (${this.ENTRY_COST} Sushi)`, {
      fontSize: '22px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold'
    });
    this.buttonText.setOrigin(0.5);

    this.warningText = this.add.text(width / 2, 540, '', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#fc8181'
    });
    this.warningText.setOrigin(0.5);

    this.enterButton.on('pointerover', () => {
      this.enterButton.setFillStyle(0x319795);
      this.tweens.add({
        targets: this.enterButton,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100,
        ease: 'Power2'
      });
    });

    this.enterButton.on('pointerout', () => {
      this.enterButton.setFillStyle(0x38b2ac);
      this.tweens.add({
        targets: this.enterButton,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
        ease: 'Power2'
      });
    });

    this.enterButton.on('pointerdown', () => {
      this.handleEnterZone();
    });

    const instructions = this.add.text(width / 2, height - 60, 'Press SPACE to cast your line when the fish is near!', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#cbd5e0'
    });
    instructions.setOrigin(0.5);
  }

  private async handleEnterZone(): Promise<void> {
    if (!PlayerData.canEnterHardZone(this.ENTRY_COST)) {
      this.warningText.setText('Not enough Sushi!');
      this.time.delayedCall(2000, () => {
        this.warningText.setText('');
      });
      return;
    }

    if (PlayerData.spendCurrency(this.ENTRY_COST)) {
      await PlayerData.save();
      this.scene.start('FishingScene');
    }
  }

  update(): void {
    this.sushiText.setText(`Sushi: ${PlayerData.sushi}`);
    this.sashimiText.setText(`Sashimi: ${PlayerData.sashimi}`);
    this.attemptsText.setText(`Total Attempts: ${PlayerData.hardZoneAttempts}`);
  }
}
