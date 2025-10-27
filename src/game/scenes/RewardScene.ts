import Phaser from "phaser";
import PlayerData from "../managers/PlayerData";

export class RewardScene extends Phaser.Scene {
  constructor() {
    super({ key: "RewardScene" });
  }

  async create(): Promise<void> {
    const { width, height } = this.cameras.main;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x0f3460, 1);
    bg.fillRect(0, 0, width, height);

    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.7);
    overlay.setOrigin(0);

    const rewardType = this.selectReward();
    const rewardValue = this.getRewardValue(rewardType);

    await PlayerData.addReward(rewardType, rewardValue);
    PlayerData.sushi += rewardValue;
    await PlayerData.save();

    const popupBg = this.add.graphics();
    popupBg.fillStyle(0x2d3748, 1);
    popupBg.fillRoundedRect(width / 2 - 200, height / 2 - 150, 400, 300, 20);
    popupBg.lineStyle(4, 0x4fd1c5, 1);
    popupBg.strokeRoundedRect(width / 2 - 200, height / 2 - 150, 400, 300, 20);
    popupBg.setAlpha(0);
    popupBg.setScale(0.5);

    const congratsText = this.add.text(
      width / 2,
      height / 2 - 80,
      "CONGRATULATIONS!",
      {
        fontSize: "32px",
        fontFamily: "Arial, sans-serif",
        color: "#4fd1c5",
        fontStyle: "bold",
      }
    );
    congratsText.setOrigin(0.5);
    congratsText.setAlpha(0);

    const rewardText = this.add.text(width / 2, height / 2 - 20, rewardType, {
      fontSize: "42px",
      fontFamily: "Arial, sans-serif",
      color: "#ffd700",
      fontStyle: "bold",
    });
    rewardText.setOrigin(0.5);
    rewardText.setAlpha(0);

    const valueText = this.add.text(
      width / 2,
      height / 2 + 30,
      `+${rewardValue} Sushi`,
      {
        fontSize: "24px",
        fontFamily: "Arial, sans-serif",
        color: "#ffffff",
      }
    );
    valueText.setOrigin(0.5);
    valueText.setAlpha(0);

    const collectButton = this.add.rectangle(
      width / 2,
      height / 2 + 90,
      200,
      50,
      0x38b2ac
    );
    collectButton.setInteractive({ useHandCursor: true });
    collectButton.setStrokeStyle(2, 0x4fd1c5);
    collectButton.setAlpha(0);

    const buttonText = this.add.text(width / 2, height / 2 + 90, "COLLECT", {
      fontSize: "22px",
      fontFamily: "Arial, sans-serif",
      color: "#ffffff",
      fontStyle: "bold",
    });
    buttonText.setOrigin(0.5);
    buttonText.setAlpha(0);

    const particleGraphics = this.add.graphics();
    particleGraphics.fillStyle(0xffd700);
    particleGraphics.fillCircle(0, 0, 3);
    particleGraphics.generateTexture("sparkle", 6, 6);
    particleGraphics.destroy();

    const sparkles = this.add.particles(width / 2, height / 2 - 20, "sparkle", {
      speed: { min: 50, max: 150 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 1000,
      gravityY: -50,
      emitting: false,
    });

    this.tweens.add({
      targets: popupBg,
      alpha: 1,
      scale: 1,
      duration: 400,
      ease: "Back.easeOut",
      onComplete: () => {
        sparkles.explode(20);

        // Animate elements with staggered delays
        [
          congratsText,
          rewardText,
          valueText,
          collectButton,
          buttonText,
        ].forEach((target, index) => {
          this.tweens.add({
            targets: target,
            alpha: 1,
            duration: 300,
            delay: index * 100,
          });
        });

        this.tweens.add({
          targets: rewardText,
          scale: 1.1,
          duration: 500,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      },
    });

    collectButton.on("pointerover", () => {
      collectButton.setFillStyle(0x319795);
      this.tweens.add({
        targets: collectButton,
        scaleX: 1.1,
        scaleY: 1.1,
        duration: 100,
      });
    });

    collectButton.on("pointerout", () => {
      collectButton.setFillStyle(0x38b2ac);
      this.tweens.add({
        targets: collectButton,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
      });
    });

    collectButton.on("pointerdown", () => {
      sparkles.stop();
      this.scene.start("MainMenuScene");
    });
  }

  private selectReward(): string {
    const rewards = [
      { type: "Golden Tuna", weight: 10 },
      { type: "Platinum Salmon", weight: 15 },
      { type: "Diamond Bass", weight: 5 },
      { type: "Legendary Swordfish", weight: 3 },
      { type: "Mythic Marlin", weight: 2 },
    ];

    const totalWeight = rewards.reduce((sum, r) => sum + r.weight, 0);
    let random = Math.random() * totalWeight;

    for (const reward of rewards) {
      random -= reward.weight;
      if (random <= 0) {
        return reward.type;
      }
    }

    return rewards[0].type;
  }

  private getRewardValue(rewardType: string): number {
    const values: Record<string, number> = {
      "Golden Tuna": 25,
      "Platinum Salmon": 30,
      "Diamond Bass": 50,
      "Legendary Swordfish": 75,
      "Mythic Marlin": 100,
    };

    return values[rewardType] || 25;
  }
}
