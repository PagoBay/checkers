// Cyber Shooter 3D - FPS Game
// Main game class
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.setupCanvas();

        // Game state
        this.running = false;
        this.paused = false;

        // Player properties
        this.player = {
            x: 5,
            y: 5,
            angle: 0,
            health: 100,
            maxHealth: 100,
            ammo: 30,
            maxAmmo: 30,
            reserveAmmo: 90,
            speed: 0.05,
            rotSpeed: 0.002
        };

        // Game stats
        this.score = 0;
        this.enemies = [];
        this.particles = [];
        this.maxEnemies = 8;

        // Map (1 = wall, 0 = empty)
        this.map = [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,1,0,0,0,0,0,0,0,1,1,0,0,1],
            [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
            [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,1,1,0,0,1,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
            [1,0,0,1,1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ];

        // Input handling
        this.keys = {};
        this.mouse = { x: 0, y: 0, locked: false };

        // Shooting
        this.shooting = false;
        this.shootCooldown = 0;
        this.reloading = false;
        this.reloadTime = 0;

        // Animation
        this.lastTime = 0;
        this.gunRecoil = 0;
        this.muzzleFlash = 0;

        this.setupEventListeners();
        this.spawnEnemies();
    }

    setupCanvas() {
        this.canvas.width = 1200;
        this.canvas.height = 700;
    }

    setupEventListeners() {
        // Keyboard
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            if (e.key.toLowerCase() === 'r') {
                this.reload();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        // Mouse
        this.canvas.addEventListener('click', () => {
            if (!this.mouse.locked) {
                this.canvas.requestPointerLock();
            } else if (this.running) {
                this.shoot();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            this.mouse.locked = document.pointerLockElement === this.canvas;
        });

        document.addEventListener('mousemove', (e) => {
            if (this.mouse.locked) {
                this.player.angle += e.movementX * this.player.rotSpeed;
            }
        });

        // Start button
        document.getElementById('startButton').addEventListener('click', () => {
            this.start();
        });
    }

    start() {
        document.getElementById('startScreen').classList.add('hidden');
        this.running = true;
        this.lastTime = performance.now();
        this.gameLoop();
    }

    gameLoop(currentTime = 0) {
        if (!this.running) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame((time) => this.gameLoop(time));
    }

    update(deltaTime) {
        if (this.paused) return;

        // Update player movement
        this.updatePlayer(deltaTime);

        // Update enemies
        this.updateEnemies(deltaTime);

        // Update particles
        this.updateParticles(deltaTime);

        // Update cooldowns
        if (this.shootCooldown > 0) this.shootCooldown -= deltaTime;
        if (this.gunRecoil > 0) this.gunRecoil -= deltaTime * 0.01;
        if (this.muzzleFlash > 0) this.muzzleFlash -= deltaTime * 0.01;

        // Update reload
        if (this.reloading) {
            this.reloadTime -= deltaTime;
            if (this.reloadTime <= 0) {
                const needed = this.player.maxAmmo - this.player.ammo;
                const toReload = Math.min(needed, this.player.reserveAmmo);
                this.player.ammo += toReload;
                this.player.reserveAmmo -= toReload;
                this.reloading = false;
            }
        }

        // Spawn more enemies if needed
        if (this.enemies.length < this.maxEnemies && Math.random() < 0.001) {
            this.spawnEnemy();
        }

        // Update UI
        this.updateUI();

        // Check game over
        if (this.player.health <= 0) {
            this.gameOver();
        }
    }

    updatePlayer(deltaTime) {
        const moveSpeed = this.player.speed * deltaTime;
        let newX = this.player.x;
        let newY = this.player.y;

        // WASD movement
        if (this.keys['w']) {
            newX += Math.cos(this.player.angle) * moveSpeed;
            newY += Math.sin(this.player.angle) * moveSpeed;
        }
        if (this.keys['s']) {
            newX -= Math.cos(this.player.angle) * moveSpeed;
            newY -= Math.sin(this.player.angle) * moveSpeed;
        }
        if (this.keys['a']) {
            newX += Math.cos(this.player.angle - Math.PI / 2) * moveSpeed;
            newY += Math.sin(this.player.angle - Math.PI / 2) * moveSpeed;
        }
        if (this.keys['d']) {
            newX += Math.cos(this.player.angle + Math.PI / 2) * moveSpeed;
            newY += Math.sin(this.player.angle + Math.PI / 2) * moveSpeed;
        }

        // Collision detection
        if (!this.isWall(newX, this.player.y)) {
            this.player.x = newX;
        }
        if (!this.isWall(this.player.x, newY)) {
            this.player.y = newY;
        }
    }

    isWall(x, y) {
        const mapX = Math.floor(x);
        const mapY = Math.floor(y);
        if (mapX < 0 || mapX >= this.map[0].length || mapY < 0 || mapY >= this.map.length) {
            return true;
        }
        return this.map[mapY][mapX] === 1;
    }

    updateEnemies(deltaTime) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];

            // Move towards player
            const dx = this.player.x - enemy.x;
            const dy = this.player.y - enemy.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > 0.5) {
                const moveSpeed = enemy.speed * deltaTime;
                const newX = enemy.x + (dx / dist) * moveSpeed;
                const newY = enemy.y + (dy / dist) * moveSpeed;

                if (!this.isWall(newX, newY)) {
                    enemy.x = newX;
                    enemy.y = newY;
                }
            }

            // Attack player if close
            if (dist < 1.5) {
                enemy.attackCooldown -= deltaTime;
                if (enemy.attackCooldown <= 0) {
                    this.player.health -= enemy.damage;
                    enemy.attackCooldown = 1000;
                    this.createBloodSplatter(this.player.x, this.player.y);
                }
            }

            // Animate
            enemy.animTime += deltaTime;
            if (enemy.animTime > 200) {
                enemy.animFrame = (enemy.animFrame + 1) % 2;
                enemy.animTime = 0;
            }
        }
    }

    updateParticles(deltaTime) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= deltaTime;
            p.x += p.vx * deltaTime * 0.001;
            p.y += p.vy * deltaTime * 0.001;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    shoot() {
        if (this.shootCooldown > 0 || this.reloading || this.player.ammo <= 0) return;

        this.player.ammo--;
        this.shootCooldown = 200;
        this.gunRecoil = 20;
        this.muzzleFlash = 100;

        // Play shoot sound
        this.playSound(400, 0.1, 0.05);

        // Raycast to find hit
        const hit = this.raycast(this.player.x, this.player.y, this.player.angle);

        // Check if hit enemy
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            const dx = enemy.x - this.player.x;
            const dy = enemy.y - this.player.y;
            const angle = Math.atan2(dy, dx);
            const angleDiff = this.normalizeAngle(angle - this.player.angle);
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (Math.abs(angleDiff) < 0.1 && dist < hit.distance) {
                enemy.health -= 50;
                this.createBloodSplatter(enemy.x, enemy.y);

                if (enemy.health <= 0) {
                    this.enemies.splice(i, 1);
                    this.score += 100;
                    this.playSound(200, 0.2, 0.1);
                }
            }
        }

        // Create bullet impact
        if (hit.wall) {
            const impactX = this.player.x + Math.cos(this.player.angle) * hit.distance;
            const impactY = this.player.y + Math.sin(this.player.angle) * hit.distance;
            this.createImpact(impactX, impactY);
        }
    }

    reload() {
        if (this.reloading || this.player.ammo === this.player.maxAmmo || this.player.reserveAmmo <= 0) return;

        this.reloading = true;
        this.reloadTime = 1500;
        this.playSound(300, 0.1, 0.2);
    }

    raycast(x, y, angle) {
        const maxDist = 20;
        const step = 0.05;

        for (let dist = 0; dist < maxDist; dist += step) {
            const testX = x + Math.cos(angle) * dist;
            const testY = y + Math.sin(angle) * dist;

            if (this.isWall(testX, testY)) {
                return { distance: dist, wall: true };
            }
        }

        return { distance: maxDist, wall: false };
    }

    render() {
        // Clear screen
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Render 3D view
        this.render3DView();

        // Render gun
        this.renderGun();

        // Render minimap
        this.renderMinimap();
    }

    render3DView() {
        const fov = Math.PI / 3;
        const numRays = 120;
        const rayAngleStep = fov / numRays;

        // Draw ceiling and floor
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height / 2);
        this.ctx.fillStyle = '#222';
        this.ctx.fillRect(0, this.canvas.height / 2, this.canvas.width, this.canvas.height / 2);

        // Cast rays
        for (let i = 0; i < numRays; i++) {
            const rayAngle = this.player.angle - fov / 2 + i * rayAngleStep;
            const hit = this.raycast(this.player.x, this.player.y, rayAngle);

            // Draw wall slice
            const distance = hit.distance * Math.cos(rayAngle - this.player.angle);
            const wallHeight = (this.canvas.height / distance) * 0.6;
            const x = (i / numRays) * this.canvas.width;
            const width = this.canvas.width / numRays + 1;

            // Wall shading based on distance
            const brightness = Math.max(0, 255 - distance * 20);
            this.ctx.fillStyle = `rgb(0, ${brightness}, ${brightness})`;
            this.ctx.fillRect(x, (this.canvas.height - wallHeight) / 2, width, wallHeight);

            // Draw grid lines
            if (hit.wall) {
                const hitX = this.player.x + Math.cos(rayAngle) * hit.distance;
                const hitY = this.player.y + Math.sin(rayAngle) * hit.distance;
                const gridEffect = ((hitX % 1) < 0.05 || (hitY % 1) < 0.05) ? 0.7 : 1;
                this.ctx.fillStyle = `rgba(0, ${brightness * gridEffect}, ${brightness * gridEffect}, 0.5)`;
                this.ctx.fillRect(x, (this.canvas.height - wallHeight) / 2, width, wallHeight);
            }
        }

        // Draw enemies
        this.enemies.forEach(enemy => {
            const dx = enemy.x - this.player.x;
            const dy = enemy.y - this.player.y;
            const angle = Math.atan2(dy, dx);
            const angleDiff = this.normalizeAngle(angle - this.player.angle);
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (Math.abs(angleDiff) < fov / 2 && dist > 0.5) {
                const screenX = (angleDiff / fov + 0.5) * this.canvas.width;
                const size = (this.canvas.height / dist) * 0.5;

                // Draw enemy sprite
                this.ctx.fillStyle = '#f00';
                this.ctx.fillRect(screenX - size / 2, this.canvas.height / 2 - size, size, size);

                // Enemy details
                this.ctx.fillStyle = '#ff0';
                const eyeSize = size * 0.1;
                this.ctx.fillRect(screenX - size * 0.2, this.canvas.height / 2 - size * 0.7, eyeSize, eyeSize);
                this.ctx.fillRect(screenX + size * 0.1, this.canvas.height / 2 - size * 0.7, eyeSize, eyeSize);

                // Health bar
                const barWidth = size;
                const barHeight = 5;
                const healthPercent = enemy.health / enemy.maxHealth;
                this.ctx.fillStyle = '#f00';
                this.ctx.fillRect(screenX - barWidth / 2, this.canvas.height / 2 - size - 15, barWidth, barHeight);
                this.ctx.fillStyle = '#0f0';
                this.ctx.fillRect(screenX - barWidth / 2, this.canvas.height / 2 - size - 15, barWidth * healthPercent, barHeight);
            }
        });
    }

    renderGun() {
        const gunX = this.canvas.width * 0.7;
        const gunY = this.canvas.height * 0.8 + this.gunRecoil;
        const gunWidth = 200;
        const gunHeight = 150;

        // Gun body
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(gunX, gunY, gunWidth, gunHeight);
        this.ctx.fillStyle = '#555';
        this.ctx.fillRect(gunX + 20, gunY + 20, gunWidth - 40, gunHeight - 40);

        // Barrel
        this.ctx.fillStyle = '#222';
        this.ctx.fillRect(gunX + 60, gunY - 30, 80, 30);

        // Muzzle flash
        if (this.muzzleFlash > 0) {
            this.ctx.fillStyle = `rgba(255, 255, 0, ${this.muzzleFlash / 100})`;
            this.ctx.beginPath();
            this.ctx.arc(gunX + 100, gunY - 30, 30, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Reload indicator
        if (this.reloading) {
            this.ctx.fillStyle = '#ff0';
            this.ctx.font = '20px Courier';
            this.ctx.fillText('RELOADING...', gunX + 30, gunY + 80);
        }
    }

    renderMinimap() {
        const mapSize = 150;
        const cellSize = mapSize / this.map.length;
        const offsetX = this.canvas.width - mapSize - 20;
        const offsetY = 20;

        // Background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(offsetX - 5, offsetY - 5, mapSize + 10, mapSize + 10);

        // Draw map
        for (let y = 0; y < this.map.length; y++) {
            for (let x = 0; x < this.map[y].length; x++) {
                if (this.map[y][x] === 1) {
                    this.ctx.fillStyle = '#0ff';
                    this.ctx.fillRect(offsetX + x * cellSize, offsetY + y * cellSize, cellSize, cellSize);
                }
            }
        }

        // Draw enemies
        this.ctx.fillStyle = '#f00';
        this.enemies.forEach(enemy => {
            this.ctx.fillRect(
                offsetX + enemy.x * cellSize - 2,
                offsetY + enemy.y * cellSize - 2,
                4, 4
            );
        });

        // Draw player
        this.ctx.fillStyle = '#0f0';
        this.ctx.beginPath();
        this.ctx.arc(
            offsetX + this.player.x * cellSize,
            offsetY + this.player.y * cellSize,
            3, 0, Math.PI * 2
        );
        this.ctx.fill();

        // Draw direction
        this.ctx.strokeStyle = '#0f0';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(offsetX + this.player.x * cellSize, offsetY + this.player.y * cellSize);
        this.ctx.lineTo(
            offsetX + this.player.x * cellSize + Math.cos(this.player.angle) * 10,
            offsetY + this.player.y * cellSize + Math.sin(this.player.angle) * 10
        );
        this.ctx.stroke();
    }

    createBloodSplatter(x, y) {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                life: 500,
                color: '#f00'
            });
        }
    }

    createImpact(x, y) {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5),
                vy: (Math.random() - 0.5),
                life: 300,
                color: '#888'
            });
        }
    }

    spawnEnemies() {
        for (let i = 0; i < 5; i++) {
            this.spawnEnemy();
        }
    }

    spawnEnemy() {
        let x, y;
        do {
            x = Math.random() * (this.map[0].length - 2) + 1;
            y = Math.random() * (this.map.length - 2) + 1;
        } while (this.isWall(x, y) || this.distanceToPlayer(x, y) < 3);

        this.enemies.push({
            x: x,
            y: y,
            health: 100,
            maxHealth: 100,
            damage: 5,
            speed: 0.02,
            attackCooldown: 1000,
            animFrame: 0,
            animTime: 0
        });
    }

    distanceToPlayer(x, y) {
        const dx = x - this.player.x;
        const dy = y - this.player.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    normalizeAngle(angle) {
        while (angle > Math.PI) angle -= 2 * Math.PI;
        while (angle < -Math.PI) angle += 2 * Math.PI;
        return angle;
    }

    updateUI() {
        document.getElementById('health').textContent = Math.max(0, Math.floor(this.player.health));
        document.getElementById('ammo').textContent = this.player.ammo + '/' + this.player.reserveAmmo;
        document.getElementById('score').textContent = this.score;
        document.getElementById('enemies').textContent = this.enemies.length;

        // Health bar color
        const healthElement = document.getElementById('health');
        if (this.player.health < 30) {
            healthElement.style.color = '#f00';
        } else if (this.player.health < 60) {
            healthElement.style.color = '#ff0';
        } else {
            healthElement.style.color = '#0f0';
        }
    }

    gameOver() {
        this.running = false;
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').style.display = 'block';
    }

    playSound(frequency, duration, volume = 0.1) {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = frequency;
            oscillator.type = 'square';

            gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration);
        } catch (e) {
            // Audio not supported
        }
    }
}

// Start the game
const game = new Game();
