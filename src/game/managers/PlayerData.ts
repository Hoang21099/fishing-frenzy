import { supabase, Reward } from '../../lib/supabase';

class PlayerDataManager {
  private playerId: string | null = null;
  public sushi: number = 100;
  public sashimi: number = 50;
  public rewards: Reward[] = [];
  public hardZoneAttempts: number = 0;

  async initialize(playerId: string): Promise<void> {
    this.playerId = playerId;
    await this.load();
  }

  async load(): Promise<void> {
    if (!this.playerId) return;

    const { data, error } = await supabase
      .from('players')
      .select('*')
      .eq('id', this.playerId)
      .maybeSingle();

    if (error) {
      console.error('Error loading player data:', error);
      return;
    }

    if (!data) {
      await this.createPlayer();
      return;
    }

    this.sushi = data.sushi;
    this.sashimi = data.sashimi;
    this.hardZoneAttempts = data.hard_zone_attempts;

    await this.loadRewards();
  }

  private async createPlayer(): Promise<void> {
    if (!this.playerId) return;

    const { error } = await supabase
      .from('players')
      .insert({
        id: this.playerId,
        sushi: this.sushi,
        sashimi: this.sashimi,
        hard_zone_attempts: 0
      });

    if (error) {
      console.error('Error creating player:', error);
    }
  }

  private async loadRewards(): Promise<void> {
    if (!this.playerId) return;

    const { data, error } = await supabase
      .from('rewards')
      .select('*')
      .eq('player_id', this.playerId)
      .order('caught_at', { ascending: false });

    if (error) {
      console.error('Error loading rewards:', error);
      return;
    }

    this.rewards = data || [];
  }

  async save(): Promise<void> {
    if (!this.playerId) return;

    const { error } = await supabase
      .from('players')
      .update({
        sushi: this.sushi,
        sashimi: this.sashimi,
        hard_zone_attempts: this.hardZoneAttempts
      })
      .eq('id', this.playerId);

    if (error) {
      console.error('Error saving player data:', error);
    }
  }

  async addReward(rewardType: string, value: number): Promise<void> {
    if (!this.playerId) return;

    const { data, error } = await supabase
      .from('rewards')
      .insert({
        player_id: this.playerId,
        reward_type: rewardType,
        value: value
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding reward:', error);
      return;
    }

    if (data) {
      this.rewards.unshift(data);
    }
  }

  canEnterHardZone(cost: number): boolean {
    return this.sushi >= cost;
  }

  spendCurrency(amount: number): boolean {
    if (this.sushi >= amount) {
      this.sushi -= amount;
      return true;
    }
    return false;
  }
}

export default new PlayerDataManager();
