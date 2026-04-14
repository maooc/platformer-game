class Level {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        this.exit = null;
        this.currentLevel = 1;
    }

    generate(levelNum) {
        this.currentLevel = levelNum;
        this.platforms = [];
        this.coins = [];
        this.enemies = [];

        this.platforms.push({ x: 0, y: 550, width: 800, height: 50, type: 'ground' });

        const numPlatforms = 5 + levelNum * 2;
        for (let i = 0; i < numPlatforms; i++) {
            const width = 80 + Math.random() * 100;
            const x = Math.random() * (this.width - width);
            const y = 450 - i * 70 - Math.random() * 30;
            
            this.platforms.push({
                x: x,
                y: y,
                width: width,
                height: 20,
                type: 'normal'
            });
        }

        const numCoins = 3 + levelNum;
        for (let i = 0; i < numCoins; i++) {
            let placed = false;
            while (!placed) {
                const platform = this.platforms[Math.floor(Math.random() * this.platforms.length)];
                const x = platform.x + Math.random() * (platform.width - 20);
                const y = platform.y - 40;
                
                let tooClose = false;
                for (const coin of this.coins) {
                    if (Math.abs(coin.x - x) < 30 && Math.abs(coin.y - y) < 30) {
                        tooClose = true;
                        break;
                    }
                }
                
                if (!tooClose) {
                    this.coins.push({ x, y, radius: 12, collected: false });
                    placed = true;
                }
            }
        }

        const numEnemies = Math.min(levelNum, 5);
        for (let i = 0; i < numEnemies; i++) {
            const platform = this.platforms[Math.floor(Math.random() * (this.platforms.length - 1)) + 1];
            this.enemies.push({
                x: platform.x + Math.random() * (platform.width - 30),
                y: platform.y - 30,
                width: 30,
                height: 30,
                speed: 1 + levelNum * 0.3,
                direction: Math.random() > 0.5 ? 1 : -1,
                platform: platform
            });
        }

        const lastPlatform = this.platforms[this.platforms.length - 1];
        this.exit = {
            x: lastPlatform.x + lastPlatform.width / 2 - 25,
            y: lastPlatform.y - 60,
            width: 50,
            height: 60
        };
    }

    updateEnemies() {
        for (const enemy of this.enemies) {
            enemy.x += enemy.speed * enemy.direction;

            if (enemy.x <= enemy.platform.x || 
                enemy.x + enemy.width >= enemy.platform.x + enemy.platform.width) {
                enemy.direction *= -1;
            }
        }
    }

    checkCoinCollision(player, onCoinCollected) {
        let collectedCount = 0;
        for (const coin of this.coins) {
            if (!coin.collected) {
                const dx = (player.x + player.width / 2) - coin.x;
                const dy = (player.y + player.height / 2) - coin.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < coin.radius + player.width / 2) {
                    coin.collected = true;
                    collectedCount++;
                    if (onCoinCollected) {
                        onCoinCollected(100);
                    }
                }
            }
        }
        return collectedCount;
    }

    checkEnemyCollision(player) {
        for (const enemy of this.enemies) {
            if (player.x < enemy.x + enemy.width &&
                player.x + player.width > enemy.x &&
                player.y < enemy.y + enemy.height &&
                player.y + player.height > enemy.y) {
                return true;
            }
        }
        return false;
    }

    checkExitCollision(player, onExitReached) {
        const isColliding = player.x < this.exit.x + this.exit.width &&
               player.x + player.width > this.exit.x &&
               player.y < this.exit.y + this.exit.height &&
               player.y + player.height > this.exit.y;
        
        if (isColliding && onExitReached) {
            onExitReached(500);
        }
        
        return isColliding;
    }

    drawPlatforms(ctx) {
        for (const platform of this.platforms) {
            if (platform.type === 'ground') {
                ctx.fillStyle = '#2d5a27';
                ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
                
                ctx.fillStyle = '#3d7a37';
                ctx.fillRect(platform.x, platform.y, platform.width, 10);
            } else {
                ctx.fillStyle = '#8b4513';
                ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
                
                ctx.fillStyle = '#a0522d';
                ctx.fillRect(platform.x, platform.y, platform.width, 5);
                
                for (let i = 0; i < platform.width; i += 20) {
                    ctx.fillStyle = '#654321';
                    ctx.fillRect(platform.x + i, platform.y + 5, 10, platform.height - 5);
                }
            }
        }
    }

    drawCoins(ctx) {
        for (const coin of this.coins) {
            if (!coin.collected) {
                ctx.beginPath();
                ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
                ctx.fillStyle = '#ffd700';
                ctx.fill();
                ctx.strokeStyle = '#daa520';
                ctx.lineWidth = 2;
                ctx.stroke();
                
                ctx.fillStyle = '#ffd700';
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('$', coin.x, coin.y);
            }
        }
    }

    drawEnemies(ctx) {
        for (const enemy of this.enemies) {
            ctx.fillStyle = '#ff4444';
            ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
            
            ctx.fillStyle = '#fff';
            ctx.fillRect(enemy.x + 5, enemy.y + 8, 8, 8);
            ctx.fillRect(enemy.x + 17, enemy.y + 8, 8, 8);
            
            ctx.fillStyle = '#000';
            ctx.fillRect(enemy.x + 7, enemy.y + 10, 4, 4);
            ctx.fillRect(enemy.x + 19, enemy.y + 10, 4, 4);
            
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.moveTo(enemy.x + 15, enemy.y - 5);
            ctx.lineTo(enemy.x + 10, enemy.y + 5);
            ctx.lineTo(enemy.x + 20, enemy.y + 5);
            ctx.closePath();
            ctx.fill();
        }
    }

    drawExit(ctx) {
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(this.exit.x, this.exit.y, this.exit.width, this.exit.height);
        
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(this.exit.x + 10, this.exit.y + 10, this.exit.width - 20, this.exit.height - 10);
        
        ctx.fillStyle = '#00ff00';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('EXIT', this.exit.x + this.exit.width / 2, this.exit.y - 10);
    }

    draw(ctx) {
        this.drawPlatforms(ctx);
        this.drawCoins(ctx);
        this.drawEnemies(ctx);
        this.drawExit(ctx);
    }

    getCollectedCoins() {
        return this.coins.filter(c => c.collected).length;
    }

    getTotalCoins() {
        return this.coins.length;
    }
}