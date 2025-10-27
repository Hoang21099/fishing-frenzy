import Phaser from 'phaser';
import { MainMenuScene } from './scenes/MainMenuScene';
import { FishingScene } from './scenes/FishingScene';
import { RewardScene } from './scenes/RewardScene';

export function createPhaserGame(containerId: string): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: containerId,
    backgroundColor: '#0a192f',
    scene: [MainMenuScene, FishingScene, RewardScene],
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false
      }
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    }
  };

  return new Phaser.Game(config);
}
