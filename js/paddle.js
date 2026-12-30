class Paddle extends Moveable {
    constructor(x, name) {
        super(x+196, 852, 1, 128, 8);
        this.charWidth = 32;
        this.charHeight = 32;
        this.xx = x;
        this.life = 3;
        this.score = 0;
        this.name = name;
        this.scoreEffect = null;
        this.moonuEffect = null;
        this.paddleColor = "white";

        // 이동 방향 상태
        this.direction = "left";
        this.moveSpeed = 5;

        // 애니메이션 관련 속성
        this.animations = {
            idleleft: {
                frames: [`./images/player/${name}_left.webp`],
                frameDelay: 20,
                currentFrame: 0,
                frameTimer: 0
            },
            idleRight: {
                frames: [`./images/player/${name}_right.webp`],
                frameDelay: 20,
                currentFrame: 0,
                frameTimer: 0
            },
            left: {
                frames: [`./images/player/${name}_left2.webp`, `./images/player/${name}_left3.webp`, `./images/player/${name}_left4.webp`],
                frameDelay: 20,
                currentFrame: 0,
                frameTimer: 0
            },
            right: {
                frames: [`./images/player/${name}_right2.webp`, `./images/player/${name}_right3.webp`, `./images/player/${name}_right4.webp`],
                frameDelay: 20,
                currentFrame: 0,
                frameTimer: 0
            }
        };

        this.currentAnimation = "left";
        this.image = `./images/player/${name}_left.webp`;

        // 미리 계산해둘 수 있는 값들
        this.halfWidth = Math.floor(this.width / 2);

        this.leftPressed = false;
        this.rightPressed = false;
        this.lastDirection = "left";

        // 죽는 애니메이션 관련 속성
        this.deathImages = [
            `./images/player/${name}_over1.webp`,
            `./images/player/${name}_over2.webp`,
            `./images/player/${name}_over3.webp`,
            `./images/player/${name}_over4.webp`
        ];

        this.deathIndex = 0;
        this.deathTimer = 0;
        this.isDying = false;

        this.winImages = [
            `./images/player/${name}_win1.webp`,
            `./images/player/${name}_win2.webp`
        ];

        this.winIndex = 0;
        this.winTimer = 0;
        this.isWinning = false;

        // 스턴 애니메이션 관련 속성
        this.stunImages = [
            `./images/player/${name}_stun1.webp`,
            `./images/player/${name}_stun2.webp`,
            `./images/player/${name}_stun3.webp`,
            `./images/player/${name}_stun4.webp`
        ];

        this.stunIndex = 0;
        this.stunTimer = 0;
        this.isStun = false;

        // 게임 오브젝트 대기열에 추가
        addGameObject(this);
    }

    update() {
        if (this.isDying) {
            this.deathTimer++;
            if (this.deathTimer % 10 === 0) {
                this.deathIndex++;
                if (this.deathIndex >= this.deathImages.length) { 
                    this.deathIndex = 0;
                }
            }

        } 
        if (this.isWinning) {
            this.winTimer++;
            if (this.winTimer % 10 === 0) {
                this.winIndex++;
                if (this.winIndex >= this.winImages.length) { 
                    this.winIndex = 0;
                }
            }

        } 
        if (this.isStun) {
            this.stunTimer++;
            if (this.stunTimer % 10 === 0) {
                this.stunIndex++;
                if (this.stunIndex >= this.stunImages.length) {
                    this.stunIndex = 0;
                    if(this.stunTimer >= 100) {
                        this.stunTimer = 0;
                        this.stunIndex = 0;
                        this.isStun = false;
                    }
                }
            }

        }

        else {
            // 평소 움직임
            if (this.direction === "left") {
                this.move(-this.moveSpeed, 0);
                this.setAnimation("left");
            } else if (this.direction === "right") {
                this.move(this.moveSpeed, 0);
                this.setAnimation("right");
            } else if (this.direction === "idle" && this.lastDirection === "left") {
                this.setAnimation("idleleft");
            } else if (this.direction === "idle" && this.lastDirection === "right") {
                this.setAnimation("idleRight");
            }

            this.updateAnimation();
        }
        this.moonu();
    }
    setAnimation(animationName) {
        if (this.currentAnimation !== animationName && this.animations[animationName]) {
            this.currentAnimation = animationName;
            const animation = this.animations[animationName];
            animation.currentFrame = 0;
            animation.frameTimer = 0;
            this.image = animation.frames[0];
        }
    }

    updateAnimation() {
        const animation = this.animations[this.currentAnimation];
        if (animation && animation.frames.length > 1) {
            animation.frameTimer++;
            if (animation.frameTimer >= animation.frameDelay) {
                animation.frameTimer = 0;
                animation.currentFrame = (animation.currentFrame + 1) % animation.frames.length;
                this.image = animation.frames[animation.currentFrame];
            }
        }
    }

    move(x, y) {
        this.x += x;
        this.y += y;

        // 화면 경계 체크
        if (this.x < this.xx + 32) {
            this.x = this.xx + 32;
        }
        if (this.x + this.width > this.xx + 480) {
            this.x = this.xx + 480 - this.width;
        }
    }

    draw() {
        this.drawPaddle();
        this.drawCharacter();
        this.drawScore();
    }

    drawCharacter() {
        const charX = Math.floor(this.x + Math.floor(this.width / 2) - 16);
        const charY = Math.floor(this.y + this.height / 2 + 16);
        if (this.isDying) {
            img.draw(this.deathImages[this.deathIndex], charX - 20, charY - 32, 70, 70);
            img.draw("./images/loser.webp", this.xx + 117, 300, 288,224);
        } 
        else if (this.isWinning) {
            img.draw(this.winImages[this.winIndex], charX - 20, charY - 32, 70, 70);
            img.draw("./images/winner.webp", this.xx + 117, 300, 288,224);
        } 
        else if (this.isStun) {
            img.draw(this.stunImages[this.stunIndex], charX - 20, charY - 32, 70, 70); // 확대
        }

        else{
            img.draw(this.image, charX, charY, this.charWidth, this.charHeight);
            if(customObject.isEquip){   // 장식 그리기
                if(this.lastDirection === "left"){
                    img.draw(customObject.custom_img_left, charX, charY, customObject.width, customObject.height);
                }
                else{
                    img.draw(customObject.custom_img_right, charX, charY, customObject.width, customObject.height);
                }
            }
        }
    }

    drawPaddle() {
        if(!this.isDying&&!this.isStun&&!this.isWinning){
            context.fillStyle = this.paddleColor;
            context.fillRect(Math.floor(this.x), Math.floor(this.y), this.width, this.height);
        }
    }

    die() {
        if(!this.isDying){
            playSound(sounds.die);
            this.isDying = true;
        }
    }

    win(){
        this.isWinning = true;
    }

    stun(){
        this.isStun = true;
    }

    drawScore(){
        if (!this.scoreEffect) return;

        const now = Date.now();
        if (now > this.scoreEffect.expireTime) {
            this.scoreEffect = null;
            return;
        }

        const score = this.scoreEffect.value;
        img.draw(`./images/scores/${this.name}_${score}p.webp`,this.x+(this.width-128)/2, this.y-100, 128, 128);
    }

    moonu(){
        if(!this.moonuEffect) return;

        const now = Date.now();
        if (now > this.moonuEffect.expireTime) {
            this.moonuEffect = null;
            this.x += 20;
            this.width -= 40;
            return;
        }
        this.width = 168;
    }
}