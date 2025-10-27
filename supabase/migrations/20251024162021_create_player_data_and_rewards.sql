/*
  # FishingFrenzy Player Data and Rewards Schema

  1. New Tables
    - `players`
      - `id` (uuid, primary key, references auth.users)
      - `sushi` (integer, default 100) - Currency for entering Hard Zone
      - `sashimi` (integer, default 50) - Alternative currency
      - `hard_zone_attempts` (integer, default 0) - Total attempts counter
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `rewards`
      - `id` (uuid, primary key)
      - `player_id` (uuid, references players)
      - `reward_type` (text) - e.g., 'Golden Tuna', 'Silver Fish'
      - `value` (integer) - Reward value
      - `caught_at` (timestamptz)
  
  2. Security
    - Enable RLS on both tables
    - Players can only read and update their own data
    - Players can only read their own rewards
*/

-- Create players table
CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sushi integer DEFAULT 100 NOT NULL,
  sashimi integer DEFAULT 50 NOT NULL,
  hard_zone_attempts integer DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create rewards table
CREATE TABLE IF NOT EXISTS rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid REFERENCES players(id) ON DELETE CASCADE NOT NULL,
  reward_type text NOT NULL,
  value integer DEFAULT 0 NOT NULL,
  caught_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;

-- Players table policies
CREATE POLICY "Players can read own data"
  ON players
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Players can insert own data"
  ON players
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "Players can update own data"
  ON players
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Rewards table policies
CREATE POLICY "Players can read own rewards"
  ON rewards
  FOR SELECT
  TO authenticated
  USING (player_id = auth.uid());

CREATE POLICY "Players can insert own rewards"
  ON rewards
  FOR INSERT
  TO authenticated
  WITH CHECK (player_id = auth.uid());

-- Create updated_at trigger for players
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_players_updated_at
  BEFORE UPDATE ON players
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_rewards_player_id ON rewards(player_id);
CREATE INDEX IF NOT EXISTS idx_rewards_caught_at ON rewards(caught_at DESC);