class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.keys = {};
        this.score = 0;
        this.running = false;
        this.player = null;
        this.level = null;
        
        this.setupControls();
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }

    start() {
        this.score = 0;
        this.player = new Player(100, 450);
        this.level = new Level(this.width, this.height);
        this.level.generate(1);
        
        this.running = true;
        
        document.getElementById('startScreen').classList.add('hidden');
        document.getElementById('gameOverScreen').classList.add('hidden');
        
        this.gameLoop();
    }

    restart() {
        this.start();
    }

    update() {
        if (!this.running) return;

        this.player.update(this.keys, this.level.platforms, this.level.enemies);
        this.level.updateEnemies();

        const collectedCount = this.level.checkCoinCollision(this.player);
        if (collectedCount > 0) {
            this.score += collectedCount * 100;
            this.updateUI();
        }

        if (this.level.checkEnemyCollision(this.player)) {
            if (this.player.takeDamage()) {
                this.player.y = 100;
                this.player.velocityY = 0;
            }
        }

        if (this.player.health <= 0) {
            this.gameOver();
            return;
        }

        if (this.level.checkExitCollision(this.player)) {
            this.score += 500;
            this.level.generate(this.level.currentLevel + 1);
            this.player.x = 100;
            this.player.y = 450;
            this.player.velocityY = 0;
        }

        this.updateUI();
    }

    draw() {
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.width, this.height);

        this.drawBackground();

        if (this.level) {
            this.level.draw(this.ctx);
        }

        if (this.player) {
            this.player.draw(this.ctx);
        }
    }

    drawBackground() {
        for (let i = 0; i < 50; i++) {
            const x = (i * 73) % this.width;
            const y = (i * 47) % this.height;
            const size = 1 + (i % 3);
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.fillRect(x, y, size, size);
        }
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('lives').textContent = this.player.health;
    }

    gameOver() {
        this.running = false;
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOverScreen').classList.remove('hidden');
    }

    gameLoop() {
        if (!this.running) return;

        this.update();
        this.draw();
        
        requestAnimationFrame(() => this.gameLoop());
    }
}

const game = new Game();