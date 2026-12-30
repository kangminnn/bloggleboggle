let isShowScore = true;
class Brick extends Moveable {
    constructor(x, y, z, width, height) {
        super(x, y, z, width, height);
        this.active = true;
        this.hasCollided = true;
        this.tick = 0;
        this.tickLimit = 60;
        //시계 아이템으로 멈춘 상태 관리
        this.isFrozen = false;
        this.freezeDuration = 0;
        this.freezeTimer = 0;

        // 애니메이션 관련 속성
        this.animations = {
            normal: {
                frames: [
                    "./images/enemy/enemy1/normal1.webp",
                    "./images/enemy/enemy1/normal2.webp",
                    "./images/enemy/enemy1/normal3.webp",
                    "./images/enemy/enemy1/normal4.webp",
                    "./images/enemy/enemy1/normal5.webp"
                ],
                frameDelay: 10,
                currentFrame: 0,
                frameTimer: 0,
            },
            breaking: {
                frames: ["./images/enemy/enemy1/hit1.webp", "./images/enemy/enemy1/hit2.webp", "./images/enemy/enemy1/hit3.webp",
                    "./images/enemy/break1.webp", "./images/enemy/break2.webp", "./images/enemy/break3.webp"],
                frameDelay: 5,
                currentFrame: 0,
                frameTimer: 0
            }
        };

        this.currentAnimation = "normal";
        this.image = "./images/enemy/enemy1/normal1.webp";

        // 게임 오브젝트 대기열에 추가
        addGameObject(this);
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
        // 점수 표시가 위로 떠오르는 정도
        if (this.currentAnimation === "breaking" && this.tick < this.tickLimit) this.tick++;

        const animation = this.animations[this.currentAnimation];
        if (animation && animation.frames.length > 1) {
            animation.frameTimer++;
            if (animation.frameTimer >= animation.frameDelay) {
                animation.frameTimer = 0;
                animation.currentFrame++;

                // breaking은 끝나면 사라짐 (한 번만 실행)
                if (this.currentAnimation === "breaking") {
                    if (animation.currentFrame >= animation.frames.length) {
                        this.active = false;
                        removeGameObject(this);
                        return;
                    }
                } else {
                    // 나머지 애니메이션은 반복
                    if (animation.currentFrame >= animation.frames.length) {
                        animation.currentFrame = 0;  // 루프
                    }
                }

                this.image = animation.frames[animation.currentFrame];
            }
        }
    }

    move(x, y) {
        this.x += x;
        this.y += y;
    }

    draw() {
        if (this.active) {
            img.draw(this.image, Math.floor(this.x), Math.floor(this.y), this.width, this.height);
            if(this.currentAnimation === "breaking" && this.tick < this.tickLimit && isShowScore){
                img.draw(paddle2 ? (this.x < 960 ? "./images/scores/1p_100p.webp" : "./images/scores/2p_100p.webp") : "./images/scores/1p_100p.webp", Math.floor(this.x - this.width/2), Math.floor(this.y - this.tick * 2), 64, 64);
            }
        }

    }

    update() {
        if (this.isFrozen && this.currentAnimation !== "breaking") return;
        this.updateAnimation();
    }

    remove() {
        this.setAnimation("breaking");
        this.hasCollided = false;
    }

    freeze(duration){}
}

class moveBrick extends Brick {
    constructor(x, y, waitDuration = 2000, speedy = 1, speedx = 0) {
        super(x, y, 1, 32, 32);
        this.moveSpeed = { x: speedx, y: speedy };
        this.moveDistance = 10;
        this.targetPosition = { x: this.x, y: this.y };
        this.isMoving = false;
        this.waitDuration = waitDuration;
        this.waitTimer = 0;
        this.lastMoveTime = null;
    }
    
    updateTimer(timestamp) {
        if (!this.lastMoveTime) {
            this.lastMoveTime = timestamp;
            return false;
        }
        
        const timeDiff = timestamp - this.lastMoveTime;
        this.lastMoveTime = timestamp;
        
        this.waitTimer += timeDiff;
        
        if (this.waitTimer >= this.waitDuration && !this.isMoving) {
            this.waitTimer = 0;
            return true;
        }
        
        return false;
    }
    
    autoMove(timestamp) {
        if (this.isFrozen) {
            this.freezeTimer += timestamp - (this.lastMoveTime || timestamp);
            this.lastMoveTime = timestamp;
            if (this.freezeTimer >= this.freezeDuration) {
                this.isFrozen = false;
                this.freezeTimer = 0;
            }
            return;
        }
        if (this.updateTimer(timestamp)) {
            this.isMoving = true;
            this.targetPosition = {
                x: this.x + this.moveSpeed.x * this.moveDistance,
                y: this.y + this.moveSpeed.y * this.moveDistance
            };
        }
        
        if (this.isMoving) {
            const distanceX = this.targetPosition.x - this.x;
            const distanceY = this.targetPosition.y - this.y;
            
            if (Math.abs(distanceX) < 0.5 && Math.abs(distanceY) < 0.5) {
                this.x = this.targetPosition.x;
                this.y = this.targetPosition.y;
                this.isMoving = false;
                return;
            }
            
            this.x += distanceX * 0.1;
            this.y += distanceY * 0.1;
        }
    }

    freeze(duration) {
        this.isFrozen = true;
        this.freezeDuration = duration;
        this.freezeTimer = 0;
    }
}

//stage1 추가 블럭
class StrongBrick extends moveBrick {
    constructor(x, y, waitDuration = 2000) {
        super(x, y, waitDuration);
        this.hp = 2;                    // 두 번 맞아야 제거
        this.animations = {
            angry:  { frames: [
                "./images/enemy/enemy2/angry1.webp",
                "./images/enemy/enemy2/angry2.webp"
            ],  frameDelay: 10,currentFrame: 0, frameTimer: 0},
            normal: { frames: [
                "./images/enemy/enemy2/normal1.webp",
                "./images/enemy/enemy2/normal2.webp"
            ], frameDelay: 10,currentFrame: 0, frameTimer: 0},
            breaking:{frames:[
                "./images/enemy/enemy2/hit1.webp",
                "./images/enemy/enemy2/hit2.webp",
                "./images/enemy/enemy2/hit3.webp",
                "./images/enemy/break1.webp", 
                "./images/enemy/break2.webp", 
                "./images/enemy/break3.webp"
            ], frameDelay:5 ,currentFrame: 0, frameTimer: 0}
        };
        this.currentAnimation = "normal";
        this.image = this.animations.normal.frames[0];
    }
    draw() {
        if (this.active) {
            img.draw(this.image, Math.floor(this.x), Math.floor(this.y), this.width, this.height);
            if(this.currentAnimation === "breaking" && this.tick < this.tickLimit && isShowScore){
                img.draw(paddle2 ? (this.x < 960 ? "./images/scores/1p_200p.webp" : "./images/scores/2p_200p.webp") : "./images/scores/1p_200p.webp", Math.floor(this.x - this.width/2), Math.floor(this.y - this.tick * 2), 64, 64);
            }
        }

    }
}

//stage2 추가 블럭
/* ---------- BombBrick : 대각선 이동 + 벽 반사 + 600px 제한 ---------- */
class BombBrick extends Brick {
  constructor(x, y) {
    super(x, y, 1, 32, 32);

    /* ── 기본 설정 ─────────────────────────────── */
    this.hp = 2;                       // 두 번 맞아야 파괴
    this.speedX = 2;               
    this.speedY = 2;                 
    this.dirX   = 1;               
    this.dirY   = 1;               

    /* 이동 가능 경계 (Stage 내부) */
    this.left   = player_x + 44;
    this.right  = this.left + 9*48 - this.width; // 9칸 폭
    this.top    = 140;
    this.bottom = this.top + 600 - this.height;  // 세로 600px 범위
    this.lastMoveTime = null;

    /* 애니메이션 프레임 */
    this.animations = {
        normal : { frames:[
            "./images/enemy/enemy3/normal_0.webp",
            "./images/enemy/enemy3/normal_1.webp",
            "./images/enemy/enemy3/normal_2.webp",
            "./images/enemy/enemy3/normal_3.webp"
        ], frameDelay:12 ,currentFrame: 0, frameTimer: 0},
        angry  : { frames:[
            "./images/enemy/enemy3/angry_0.webp",
            "./images/enemy/enemy3/angry_1.webp",
            "./images/enemy/enemy3/angry_2.webp",
            "./images/enemy/enemy3/angry_3.webp"
        ],  frameDelay:12  ,currentFrame: 0, frameTimer: 0},
        breaking:{frames:[
        "./images/enemy/enemy3/hit1.webp",
        "./images/enemy/enemy3/hit2.webp",
        "./images/enemy/enemy3/hit3.webp",
        "./images/enemy/break1.webp","./images/enemy/break2.webp","./images/enemy/break3.webp"
        ], frameDelay:5 ,currentFrame: 0, frameTimer: 0}
    };
    this.currentAnimation = "normal";
    this.image = this.animations.normal.frames[0];
  }



  /* 이동 & 벽 반사 */
  update(timestamp) {
    if (this.isFrozen && this.currentAnimation!="breaking") {
        this.freezeTimer += timestamp - (this.lastMoveTime || timestamp);
        this.lastMoveTime = timestamp;
        if (this.freezeTimer >= this.freezeDuration) {
            this.isFrozen = false;
            this.freezeTimer = 0;
        }
        return;
    }
    if (!this.active) return;               // 이미 파괴되면 더 이상 업데이트 X
    this.lastMoveTime = timestamp;

    /* 포지션 갱신 */
    this.x += this.speedX * this.dirX;
    this.y += this.speedY * this.dirY;

    /* ── 경계 충돌 시 방향 반전 ── */
    if (this.x <= this.left || this.x >= this.right)  this.dirX *= -1;
    if (this.y <= this.top  || this.y >= this.bottom) this.dirY *= -1;

    /* 애니메이션 프레임 갱신 */
    this.updateAnimation();
  }

  freeze(duration) {
        this.isFrozen = true;
        this.freezeDuration = duration;
        this.freezeTimer = 0;
    }

  hit () {
  if (!this.active) return;

  this.hp--;

  if (this.hp === 1) {                     // 첫 번째 피격
    this.setAnimation("angry");
  } else {                                 // 두 번째 피격 → 폭발
    /* 1) 이동 정지 · 충돌 OFF */
    this.speedX = this.speedY = 0;
    this.hasCollided = false;

    /* 2) 폭발 애니 시작 */
    this.setAnimation("breaking");
    }
  }

    draw () {
      if (!this.active) return;
      img.draw(this.image, this.x|0, this.y|0, this.width, this.height);
      if(this.currentAnimation === "breaking" && this.tick < this.tickLimit && isShowScore){
        img.draw(paddle2 ? (this.x < 960 ? "./images/scores/1p_200p.webp" : "./images/scores/2p_200p.webp") : "./images/scores/1p_200p.webp", this.x|0, (this.y- this.tick)|0 , 64, 64);
    }
    }

    setAnimation (name){
      if (this.currentAnimation === name || !this.animations[name]) return;
      this.currentAnimation = name;
      const anim = this.animations[name];
      anim.currentFrame = anim.frameTimer = 0;
      this.image = anim.frames[0];
    }
}

/* ---------- HideBrick : 3s 페이드 In/Out, 충돌 ON/OFF ---------- */
class HideBrick extends moveBrick {
  constructor(x, y, waitDuration = 1500) {
    super(x, y, waitDuration);

    this.period  = 3000;   // ON → OFF 주기
    this.stateTime = -1;   // ← 첫 update에서 timestamp 초기화
    this.visible   = true;

    this.animations = {
        normal : { frames:[
            "./images/enemy/enemy4/normal1.webp",
            "./images/enemy/enemy4/normal2.webp",
            "./images/enemy/enemy4/normal3.webp",
            "./images/enemy/enemy4/normal4.webp",
            "./images/enemy/enemy4/normal5.webp",
            "./images/enemy/enemy4/normal6.webp",
        ], frameDelay:12  ,currentFrame: 0, frameTimer: 0},
        breaking:{frames:[
            "./images/enemy/enemy4/hit1.webp",
            "./images/enemy/enemy4/hit2.webp",
            "./images/enemy/enemy4/hit3.webp",
            "./images/enemy/break1.webp","./images/enemy/break2.webp","./images/enemy/break3.webp"
        ], frameDelay:5 ,currentFrame: 0, frameTimer: 0}
    };
    this.currentAnimation = "normal";
    this.image = this.animations.normal.frames[0];
  }

  update(timestamp) {
    if (this.currentAnimation === "breaking") {
        super.update(); // 부모 update → updateAnimation() 포함
        return;
    }

    if (this.isFrozen) {
        this.freezeTimer += timestamp - (this.lastMoveTime || timestamp);
        this.lastMoveTime = timestamp;
        if (this.freezeTimer >= this.freezeDuration) {
            this.isFrozen = false;
            this.freezeTimer = 0;
        }
        return;
    }

    /* 첫 프레임: 기준 시각만 저장하고 바로 리턴 */
    if (this.stateTime < 0) {
      this.stateTime = timestamp;
      return;
    }
    const elapsed = timestamp - this.stateTime;

    /* 3초마다 보임/숨김 토글 */
    if (elapsed >= this.period) {
      this.visible     = !this.visible;
      this.stateTime   = timestamp;
      this.hasCollided = this.visible;  // 숨김 중엔 공 통과
    }

    this.alpha = this.visible ? 1 : 0;

    /* 보일 때만 애니메이션 진행 */
    if (this.alpha > 0) this.updateAnimation();
  }

  draw() {
    // 문제 해결: image가 로드되지 않았더라도 alpha > 0이면 시도
    if (this.currentAnimation !== "breaking" && this.alpha <= 0) return;

    img.draw(this.image, this.x | 0, this.y | 0, this.width, this.height, this.alpha);
    if(this.currentAnimation === "breaking" && this.tick < this.tickLimit && isShowScore){
        img.draw(paddle2 ? (this.x < 960 ? "./images/scores/1p_100p.webp" : "./images/scores/2p_100p.webp") : "./images/scores/1p_100p.webp", Math.floor(this.x - this.width/2), Math.floor(this.y - this.tick * 2), 64, 64);
    }
  }
}

class BossBrick extends Brick {
    constructor(HP = 30) {
        super(gameSizeX + gameWidth / 2 - 64, gameSizeY + 100, 1, 128, 128);
        this.hp = HP;
        this.maxHP = HP;
        this.width = 128;
        this.height = 128;

        this.period = 3000;   // 공격 주기
        this.lastAttackTime = 0;
        this.lastDamagedTime = 0;
        this.lastMoveTime = null;
        this.stateTime = -1;
        this.animations = {
            normal: {
                frames: [
                    "./images/enemy/boss/normal1.webp",
                    "./images/enemy/boss/normal2.webp",
                    "./images/enemy/boss/normal3.webp",
                    "./images/enemy/boss/normal4.webp",
                ],
                frameDelay: 12,
                currentFrame: 0,
                frameTimer: 0
            },
            angry  : { 
                frames:[
                    "./images/enemy/boss/angry1.webp",
                    "./images/enemy/boss/angry2.webp",
                ],  
                frameDelay:12  ,
                currentFrame: 0, 
                frameTimer: 0
            },
            breaking: {
                frames: [
                    "./images/enemy/boss/hit1.webp",
                    "./images/enemy/boss/hit2.webp",
                    "./images/enemy/boss/hit3.webp",
                    "./images/enemy/boss/hit4.webp",
                    "./images/enemy/break1.webp", "./images/enemy/break2.webp", "./images/enemy/break3.webp"
                ],
                frameDelay: 5,
                currentFrame: 0,
                frameTimer: 0
            }
        };

        this.currentAnimation = "normal";
        this.image = this.animations.normal.frames[0];
    }

    update(timestamp) {
        if (this.currentAnimation === "breaking") {
            super.update();
            return;
        }

        if (this.isFrozen) {
            this.freezeTimer += timestamp - (this.lastMoveTime || timestamp);
            this.lastMoveTime = timestamp;
            if (this.freezeTimer >= this.freezeDuration) {
                this.isFrozen = false;
                this.freezeTimer = 0;
            }
            return;
        }

        if (this.stateTime < 0) {
            this.stateTime = timestamp;
            this.lastAttackTime = timestamp;
            this.lastDamagedTime = timestamp;
            return;
        }
        this.lastMoveTime = timestamp;

        if (this.currentAnimation === "angry" && timestamp - this.lastAttackTime >= 1000) {
            this.setAnimation("normal");
        }

        if(this.attacked && timestamp - this.lastDamagedTime >= 100){
            this.attacked = false;
        }

        // 공격: n초마다 발사
        if (timestamp - this.lastAttackTime >= this.period) {
            this.attack();
            this.lastAttackTime = timestamp;
        }

        this.updateAnimation();
    }

    freeze(duration) {
        this.isFrozen = true;
        this.freezeDuration = duration;
        this.freezeTimer = 0;
    }

    attack() {
        this.setAnimation("angry");
        const bullet = new Attack(this.x+this.width/2-8, this.y + this.height, Math.floor(Math.random()*3+1));
    }

    draw() {
        if (this.active) {
            if(this.attacked){
                img.draw2(this.image, this.x, this.y, this.width, this.height);
                context.fillStyle = "red";
            }
            else {
                img.draw(this.image, this.x, this.y, this.width, this.height);
                context.fillStyle = "white";
            }
            if(this.hp>0){
                context.fillRect(this.x+14, this.y + 150, this.hp*3, 10);
            }
        }

    }

    damaged(damage){
        this.hp -= damage;
        this.attacked = true;
        this.lastDamagedTime = performance.now();
        if(this.hp <= 0) this.remove();
    }
}

class Attack extends Moveable {
    constructor(x, y, type) {
        super(x, y, 1, 32, 32);
        this.type = type;
        this.active = true;

        /* ── 기본 설정 ─────────────────────────────── */                 
        this.dirX   = Math.random() < 0.5 ? 1 : -1;

        /* 이동 가능 경계 (Stage 내부) */
        this.left   = 794;
        this.right  = 1094; 

        // 속도 (아래로 떨어짐)
        this.fallSpeed = 2;

        // 게임 오브젝트에 등록
        addGameObject(this);
    }

    update() {
        if (!this.active) return;

        /* 포지션 갱신 */
        var left = Math.random()*2;
        var x2;
        var rand = Math.floor(Math.random()*10);

        if(left<0.5) x2 = this.x + rand * this.dirX;
        else x2 = this.x - rand * this.dirX;

        /* ── 경계 충돌 시 방향 반전 ── */
        if (x2 <= this.left || x2 >= this.right)  this.dirX *= -1;

        if(left<0.5) this.x += rand * this.dirX;
        else this.x -= rand * this.dirX;
        this.y += this.fallSpeed;

        // 화면 밖으로 나가면 제거
        if (this.y > 876) {
            this.active = false;
            removeGameObject(this);
        }

        // 플레이어 바와 충돌 체크
        if (checkPaddleCollision(this, paddle)) {
            this.applyEffect();
            this.active = false;
            removeGameObject(this);
        }
    }

    draw() {
        if (this.active) {
            img.draw(`./images/enemy/boss/attack${this.type}.webp`, this.x, this.y, this.width, this.height);
        }
    }

    applyEffect(){
        if(this.type == 1) paddle.stun();
        else if(this.type == 2) reverse();
        else {
            paddle.life -= 1;
            playSound(sounds.loselife);
            if(paddle.life <= 0){
                end(paddle, bricks, balls);
            }
        }
    }
}

let reverseTimer = null;

// 좌우 반전 타이머와 키 입력 해제
function clearReverse(){
    clearTimeout(reverseTimer);
    reverseTimer = null;
    document.removeEventListener("keydown", RVKeyDown);
    document.removeEventListener("keyup", RVKeyUp);
}

function reverse(){
    clearReverse();     // 반전 중에 다시 맞으면 5초를 새로 시작
    paddle.paddleColor = "Red";
    document.removeEventListener("keydown", KeyDown);
    document.removeEventListener("keyup", KeyUp);
    paddle.leftPressed = false;
    paddle.rightPressed = false;
    document.addEventListener("keydown", RVKeyDown);
    document.addEventListener("keyup", RVKeyUp);

    reverseTimer = setTimeout(() => {
        clearReverse();
        paddle.paddleColor = "White";
        document.addEventListener("keydown", KeyDown);
        document.addEventListener("keyup", KeyUp);
        paddle.leftPressed = false;
        paddle.rightPressed = false;
    }, 5000);
}

function RVKeyDown(e) {
    switch (e.key) {
        case "Left":
        case "ArrowLeft":
            paddle.rightPressed = true;
            break;
        case "Right":
        case "ArrowRight":
            paddle.leftPressed = true;
            break;
    }
}
function RVKeyUp(e) {
    switch (e.key) {
        case "Left":
        case "ArrowLeft":
            paddle.rightPressed = false;
            break;
        case "Right":
        case "ArrowRight":
            paddle.leftPressed = false;
            break;
    }
}
