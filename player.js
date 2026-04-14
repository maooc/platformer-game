class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 50;
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 5;
        this.jumpPower = 15;
        this.gravity = 0.8;
        this.grounded = false;
        this.facingRight = true;
        
        this.color = '#00d9ff';
        this.health = 3;
        this.invulnerable = false;
        this.invulnerableTimer = 0;
        
        this.animationFrame = 0;
        this.animTimer = 0;
    }

    update(keys, platforms, enemies) {
        if (keys['ArrowLeft'] || keys['a']) {
            this.velocityX = -this.speed;
            this.facingRight = false;
        } else if (keys['ArrowRight'] || keys['d']) {
            this.velocityX = this.speed;
            this.facingRight = true;
        } else {
            this.velocityX = 0;
        }

        if ((keys[' '] || keys['ArrowUp'] || keys['w']) && this.grounded) {
            this.velocityY = -this.jumpPower;
            this.grounded = false;
        }

        this.velocityY += this.gravity;

        this.x += this.velocityX;
        this.checkHorizontalCollision(platforms);

        this.y += this.velocityY;
        this.grounded = false;
        this.checkVerticalCollision(platforms);

        if (this.x < 0) this.x = 0;
        if (this.x + this.width > 800) this.x = 800 - this.width;

        if (this.y > 600) {
            this.health--;
            this.y = 100;
            this.velocityY = 0;
        }

        if (this.invulnerable) {
            this.invulnerableTimer--;
            if (this.invulnerableTimer <= 0) {
                this.invulnerable = false;
            }
        }

        this.updateAnimation();
    }

    checkHorizontalCollision(platforms) {
        for (const platform of platforms) {
            if (this.intersects(platform)) {
                if (this.velocityX > 0) {
                    this.x = platform.x - this.width;
                } else if (this.velocityX < 0) {
                    this.x = platform.x + platform.width;
                }
                this.velocityX = 0;
            }
        }
    }

    checkVerticalCollision(platforms) {
        for (const platform of platforms) {
            if (this.intersects(platform)) {
                if (this.velocityY > 0) {
                    const playerBottom = this.y + this.height;
                    const platformTop = platform.y;
                    const overlap = playerBottom - platformTop;
                    if (overlap < 20 && this.x + this.width > platform.x + 5 && this.x < platform.x + platform.width - 5) {
                        this.y = platform.y - this.height;
                        this.velocityY = 0;
                        this.grounded = true;
                    }
                } else if (this.velocityY < 0) {
                    const playerTop = this.y;
                    const platformBottom = platform.y + platform.height;
                    const overlap = platformBottom - playerTop;
                    if (overlap < 20) {
                        this.y = platform.y + platform.height;
                        this.velocityY = 0;
                    }
                }
            }
        }
    }

    intersects(rect) {
        return this.x < rect.x + rect.width &&
               this.x + this.width > rect.x &&
               this.y < rect.y + rect.height &&
               this.y + this.height > rect.y;
    }

    updateAnimation() {
        this.animTimer++;
        if (this.animTimer > 10) {
            this.animTimer = 0;
            this.animationFrame = (this.animationFrame + 1) % 4;
        }
    }

    takeDamage() {
        if (!this.invulnerable) {
            this.health--;
            this.invulnerable = true;
            this.invulnerableTimer = 60;
            return true;
        }
        return false;
    }

    draw(ctx) {
        ctx.save();
        
        if (this.invulnerable && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }

        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.fillStyle = '#fff';
        const eyeX = this.facingRight ? this.x + 25 : this.x + 5;
        ctx.fillRect(eyeX, this.y + 10, 10, 10);

        ctx.fillStyle = '#000';
        const pupilX = this.facingRight ? eyeX + 5 : eyeX + 2;
        ctx.fillRect(pupilX, this.y + 13, 4, 4);

        ctx.fillStyle = '#ff6b6b';
        const legOffset = this.animationFrame * 3;
        ctx.fillRect(this.x + 5, this.y + this.height - 5, 12, 5 + (this.grounded ? legOffset : 0));
        ctx.fillRect(this.x + 23, this.y + this.height - 5, 12, 5 + (this.grounded ? (4 - legOffset) : 0));

        ctx.restore();
    }
}