class Moveable {
    constructor(x, y, z, width, height) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.width = width;
        this.height = height;
        this.animations = {};

        // 자동 이동 관련 속성
        this.moveSpeed = { x: 0, y: 0 }; 
        
        // 타이머 관련 속성
        this.lastMoveTime = 0;
        this.waitTimer = 0;
        this.waitDuration = 0;
        this.isWaiting = false;
    }

    move(x, y) {
        this.x += x;
        this.y += y;
    }
}


class Ball extends Moveable {
    constructor(x, y) {
        super(x+50, y, 1, 32, 32);
        this.rotation = Math.PI/2;
        this.speed = 40;
        this.dx = Math.cos(this.rotation) * this.speed;
        this.dy = Math.sin(this.rotation) * this.speed;

        this.appearFrames = [
            "./images/balls/ball_appear1.webp",
            "./images/balls/ball_appear2.webp",
            "./images/balls/ball_appear3.webp",
            "./images/balls/ball_appear4.webp"
        ]
        this.appearIndex = 0;
        this.appearTimer = 0;
        this.isAppearing = true;
        this.image = ballImage[ballSelect]; 
        this.shoeEffect = null;
        this.bombEffect = null;
        this.bombImg = bombImage[ballSelect];

        // 게임 오브젝트 대기열에 추가
        addGameObject(this);
    }

    setRotation(rotation) {
        this.rotation = rotation;
        this.dx = Math.cos(rotation) * this.speed;
        this.dy = Math.sin(rotation) * this.speed;
    }

    move() {
        const length = Math.sqrt(this.dx * this.dx + this.dy * this.dy);
        if (length !== 0) {
            this.x += this.dx / length * this.speed * 0.1;
            this.y += this.dy / length * this.speed * 0.1;
        }
    }

    draw() {
        if (this.isAppearing) {
            const src = this.appearFrames[this.appearIndex] || this.appearFrames[this.appearFrames.length - 1];
            img.draw(src, Math.floor(this.x), Math.floor(this.y), this.width, this.height);
        } else{
            img.draw(this.image, Math.floor(this.x), Math.floor(this.y), this.width, this.height);
        }
    }

    update() {
        if (this.isAppearing) {
            this.appearTimer++;

            if (this.appearTimer % 10 === 0) { // 10프레임마다 한 장씩 넘기기
                this.appearIndex++;

                if (this.appearIndex >= this.appearFrames.length) {
                    this.isAppearing = false;
                }   
            }
        } else {
            this.move();
        }
        this.shoe();
        this.bomb();
    }
    shoe(){
        if (!this.shoeEffect) return;

        const now = Date.now();
        if (now > this.shoeEffect.expireTime) {
            this.shoeEffect = null;
            this.speed = 40;
            return;
        }
        this.speed = 80;
    }
    bomb(){
        if (!this.bombEffect) return;

        const now = Date.now();
        if (now > this.bombEffect.expireTime) {
            this.bombEffect = null;
            this.image = ballImage[ballSelect];
            return;
        }
        this.image = this.bombImg;
    }
}

function checkCollision(balls, ball, paddle, bricks, x) {
    let collision = false;
    if (ball.x < x + 32) {
        ball.dx = Math.abs(ball.dx);
        ball.rotation = Math.atan2(ball.dy, ball.dx);
        collision = true;
    }
    else if (ball.x > x + 448) {
        ball.dx = -Math.abs(ball.dx);
        ball.rotation = Math.atan2(ball.dy, ball.dx);
        collision = true;
    }
    if (ball.y < 140) {
        ball.dy = Math.abs(ball.dy);
        ball.rotation = Math.atan2(ball.dy, ball.dx);
        collision = true;
    }
    else if (ball.y > 876) { //바닥충돌
        if(balls.length == 1){ //마지막 공인 경우
            paddle.life -= 1;
            playSound(sounds.loselife);
            if(paddle.life<=0) end(paddle, bricks, balls);
            else{
                removeGameObject(ball);
                balls.push(new Ball(paddle.x, paddle.y, 1, Math.PI / 2, 40));
                return;
            }
        }
        else {
            const index = balls.indexOf(ball);
            if (index > -1) {
                balls.splice(index, 1);
            }
            removeGameObject(ball);
        }
        collision = true;
    }

    //패들 충돌
    if (ball.x + ball.width > paddle.x &&
        ball.x < paddle.x + paddle.width &&
        ball.y + ball.height > paddle.y &&
        ball.y - ball.height < paddle.y + paddle.height) {

        const hitPos = (ball.x + ball.width / 2 - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
        const angle = hitPos * (Math.PI / 3);

        ball.setRotation(Math.atan2(-Math.cos(angle), Math.sin(angle)));
        ball.y = paddle.y - ball.height;
        collision = true;
    }

    //벽돌 충돌
    if (bricks && bricks.length > 0) {
        for (let i = 0; i < bricks.length; i++) {
            const brick = bricks[i];
            if(brick.y >= paddle.y-brick.height){ // 게임 종료
                end(paddle, bricks, balls);
            }
            if (brick && brick.active &&
                ball.x + ball.width > brick.x &&
                ball.x < brick.x + brick.width &&
                ball.y + ball.height > brick.y &&
                ball.y < brick.y + brick.height) {
                if (!brick.hasCollided) {continue;}
                if(brick instanceof BossBrick){   // 보스 브릭에 히트
                    if(ball.image == bombImage[ballSelect]) brick.damaged(2);
                    else brick.damaged(1)
                    getItem(brick.x, brick.y, balls, paddle, bricks);
                }
                else if((brick instanceof StrongBrick || brick instanceof BombBrick) && ball.image == ballImage[ballSelect]){   // 특수 브릭에 히트
                    if(brick.hp ==2 ) {
                        brick.hp = 1;
                        brick.setAnimation("angry");
                    }
                    else{   // 특수 브릭이 깨질 경우
                        brick.remove();
                        paddle.score += 200;  //점수 추가
                        getItem(brick.x, brick.y, balls, paddle, bricks);
                    }
                }
                else{   // 체력 1인 브릭에 히트하거나, 폭탄 공으로 특수 브릭을 한 번에 깬 경우
                    brick.remove();
                    paddle.score += (brick instanceof StrongBrick || brick instanceof BombBrick) ? 200 : 100;  //점수 추가
                    getItem(brick.x, brick.y, balls, paddle, bricks);
                }
                

                const hitFromLeft = ball.x + ball.width - brick.x;
                const hitFromRight = brick.x + brick.width - ball.x;
                const hitFromTop = ball.y + ball.height - brick.y;
                const hitFromBottom = brick.y + brick.height - ball.y;
                const minDistance = Math.min(hitFromLeft, hitFromRight, hitFromTop, hitFromBottom);

                if (minDistance === hitFromLeft) {
                    ball.x = brick.x - ball.width -1;
                    ball.dx = -ball.dx;
                } else if (minDistance === hitFromRight) {
                    ball.x = brick.x + brick.width +1;
                    ball.dx = -ball.dx;
                } else if (minDistance === hitFromTop) {
                    ball.y = brick.y - ball.height -1;
                    ball.dy = -ball.dy;
                } else {
                    ball.y = brick.y + brick.height +1;
                    ball.dy = -ball.dy;
                }

                ball.setRotation(Math.atan2(ball.dy, ball.dx));
                collision = true;
                break;
            }
        }
    }
    if(collision) playSound(sounds.bounce, 0.01);
}