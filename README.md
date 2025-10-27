# 🎣 Fishing Frenzy

A modern web-based fishing game built with React, TypeScript, and Phaser 3. Catch fish, earn rewards, and compete with other players in this engaging fishing adventure!

## ✨ Features

- **Interactive Fishing Gameplay**
- **Reward System** - Earn sushi currency and unlock special rewards
- **User Authentication** - Secure login/signup with Supabase
- **Progressive Rewards** - Different fish types with varying rarity and value
- **Modern UI** - Beautiful interface built with React and Tailwind CSS
- **Real-time Game Engine** - Powered by Phaser 3 for smooth gameplay

## 🎮 Game Features

### Fish Types & Rewards
- **Golden Tuna**
- **Platinum Salmon**
- **Diamond Bass**
- **Legendary Swordfish**
- **Mythic Marlin**

### Game Scenes
- **Main Menu** - Start your fishing adventure
- **Fishing Scene** - Interactive fishing gameplay
- **Reward Scene** - Celebrate your catches and collect rewards

## 🛠️ Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Game Engine**: Phaser 3.90.0
- **Styling**: Tailwind CSS
- **Authentication**: Supabase Auth
- **Database**: Supabase (PostgreSQL)
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Linting**: ESLint with TypeScript support

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account (for authentication)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Hoang21099/fishing-frenzy.git
   cd fishing-frenzy
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Setup**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:5173` to start playing!

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── AuthProvider.tsx # Authentication context
│   ├── GameWrapper.tsx  # Game container component
│   └── LoginForm.tsx    # User authentication form
├── game/               # Phaser 3 game logic
│   ├── scenes/         # Game scenes
│   │   ├── FishingScene.ts    # Main fishing gameplay
│   │   ├── MainMenuScene.ts   # Game menu
│   │   └── RewardScene.ts     # Reward collection
│   ├── managers/       # Game state management
│   │   └── PlayerData.ts      # Player data & persistence
│   ├── controllers/    # Game input handling
│   └── PhaserGame.ts   # Phaser game configuration
├── lib/                # Utility libraries
│   └── supabase.ts     # Supabase client setup
└── App.tsx             # Main application component
```

## 🎯 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## 🔧 Configuration

### Supabase Setup

1. Create a new Supabase project
2. Enable Authentication in your Supabase dashboard
3. Configure email authentication
4. Add your Supabase URL and anon key to `.env`


## 🎨 Customization

### Adding New Fish Types

1. Update the reward types in `RewardScene.ts`
2. Add corresponding values in `getRewardValue()` method
3. Adjust spawn weights in `selectReward()` method

### Styling

The project uses Tailwind CSS for styling. Customize the theme in `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      // Add your custom colors, fonts, etc.
    }
  }
}
```


## 🙏 Acknowledgments

- [Phaser 3](https://phaser.io/) - Amazing 2D game framework
- [Supabase](https://supabase.com/) - Backend as a Service
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

**Happy Fishing! 🎣**
