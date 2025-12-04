# 🎮 Cyber Shooter 3D

A thrilling first-person shooter game built with HTML5 Canvas and JavaScript featuring raycasting 3D graphics, enemy AI, and intense combat action!

## 🚀 Features

- **3D Raycasting Engine**: Classic Wolfenstein 3D-style graphics with real-time rendering
- **Enemy AI**: Smart enemies that chase and attack the player
- **Combat System**: Shooting mechanics with recoil, muzzle flash, and hit detection
- **Health & Ammo Management**: Strategic gameplay with limited resources
- **Scoring System**: Track your performance and compete for high scores
- **Minimap**: Real-time tactical overview of the battlefield
- **Smooth Controls**: Responsive WASD movement and mouse look

## 🎯 How to Play

### Starting the Game

1. Open `index.html` in a modern web browser
2. Click the "START GAME" button
3. Click on the game canvas to lock your mouse cursor
4. Start shooting enemies!

### Controls

- **W/A/S/D**: Move forward/left/backward/right
- **Mouse**: Look around (rotate camera)
- **Left Click**: Shoot
- **R**: Reload weapon

### Objective

Eliminate all hostile targets while managing your health and ammunition. Enemies will spawn continuously and hunt you down. Survive as long as possible and rack up the highest score!

### Game Mechanics

- **Health**: You start with 100 HP. Enemies deal 5 damage per attack when close
- **Ammo**: You have 30 bullets loaded with 90 in reserve. Reload when needed
- **Score**: Each enemy kill awards 100 points
- **Enemy AI**: Enemies move toward you and attack when in range
- **Minimap**: Shows your position (green), enemies (red), and walls (cyan)

## 🛠️ Technical Details

### Technology Stack

- HTML5 Canvas for rendering
- Vanilla JavaScript (ES6+)
- Web Audio API for sound effects
- Pointer Lock API for mouse control

### Game Architecture

- **Raycasting Engine**: Projects 3D walls from a 2D map
- **Collision Detection**: Prevents movement through walls
- **Particle System**: Visual effects for impacts and damage
- **Real-time Rendering**: 60 FPS game loop with delta time

### Map Layout

The game features a 16x16 grid maze with:
- Walls (1) creating corridors and rooms
- Open spaces (0) for player movement
- Strategic spawn points for enemies

## 🎨 Visual Elements

- **Cyan Grid Walls**: Distance-shaded for depth perception
- **Red Enemies**: Animated sprites with health bars
- **Green HUD**: Health, ammo, score, and enemy counter
- **Crosshair**: Red targeting reticle
- **Muzzle Flash**: Visual feedback when shooting
- **Minimap**: Tactical overview in top-right corner

## 🏆 Tips & Strategies

1. **Conserve Ammo**: Every shot counts. Reload when safe
2. **Use the Minimap**: Plan your route and avoid getting surrounded
3. **Keep Moving**: Don't let enemies corner you
4. **Reload Strategically**: Find safe moments to reload (takes 1.5 seconds)
5. **Distance is Key**: Enemies deal damage when close, so keep them at range

## 🔧 Customization

Want to modify the game? Check out these key variables in `game.js`:

- `this.player.speed`: Movement speed
- `this.player.maxHealth`: Starting health
- `this.maxEnemies`: Maximum concurrent enemies
- `this.map`: Level layout (1 = wall, 0 = empty)
- Enemy damage, speed, and health in `spawnEnemy()`

## 📝 Browser Compatibility

Works best on modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari

Requires:
- HTML5 Canvas support
- Pointer Lock API
- Web Audio API (optional, for sound)

## 🎮 Game Over

When your health reaches 0:
- Final score is displayed
- Click "RESTART" to play again
- Try to beat your high score!

## 🐛 Known Issues

- Sound may not work on some browsers due to autoplay policies
- Pointer lock may require multiple clicks on certain browsers

## 📜 License

Free to use and modify for educational and entertainment purposes.

---

**Created with ❤️ using vanilla JavaScript and HTML5 Canvas**

Enjoy the game and happy hunting! 🎯
