let typename = ["gaji","clock","beer","moonu","bomb","shoe","banana","burger","cake","cherry",
    "candy", "fried", "icecream", "lemon", "onion", "corn"];
let itemPercent = 80;
let items = [];

class Item extends Moveable {
    constructor(x, y, z, width, height, type, balls, paddle, bricks) {
        super(x, y, z, width, height);
        this.type = typename[type]; // 아이템 종류 (예: 'speedUp', 'multiBall' 등)
        this.active = true;
        this.balls = balls;
        this.paddle = paddle;
        this.bricks = bricks;

        // 속도 (아래로 떨어짐)
        this.fallSpeed = 2;

        // 게임 오브젝트에 등록
        items.push(this);
        addGameObject(this);
    }

    update() {
        if (!this.active) return;

        // 아래로 떨어짐
        this.y += this.fallSpeed;

        // 화면 밖으로 나가면 제거
        if (this.y > 876) {
            this.active = false;
            removeGameObject(this);
        }

        // 플레이어 바와 충돌 체크
        if (checkPaddleCollision(this, this.paddle)) {
            playSound(sounds.item);
            this.applyEffect();
            this.active = false;
            removeGameObject(this);
        }
    }

    applyEffect() {
        const now = Date.now();

        switch (this.type) {
            case 'beer':  if(this.paddle.life < 3) this.paddle.life += 1; break;
            case 'clock': freezeAllMoveBricks(5000, this.bricks); break;
            case 'gaji':  spawnExtraBalls(this.balls, this.paddle); break;
            //공 능력부여
            case 'bomb':  this.balls.forEach(ball => {ball.bombEffect = {expireTime: now + 5000};}); break;
            case 'shoe':  this.balls.forEach(ball => {ball.shoeEffect = {expireTime: now + 5000};}); break;
            //패들 버프/디버프
            case 'banana':   this.paddle.stun(); break;
            case 'moonu':    this.paddle.x -= 20; this.paddle.moonuEffect = {expireTime: now + 5000}; break;
            //단순 점수 지급
            case 'cake':     this.paddle.score += 1000; this.paddle.scoreEffect = { value: 1000, expireTime: now + 1000 }; break;
            case 'candy':    this.paddle.score += 2000; this.paddle.scoreEffect = { value: 2000, expireTime: now + 1000 }; break;
            case 'cherry':   this.paddle.score +=  200; this.paddle.scoreEffect = { value: 200,  expireTime: now + 1000 }; break;
            case 'burger':   this.paddle.score +=  100; this.paddle.scoreEffect = { value: 100,  expireTime: now + 1000 }; break;
            case 'fried':    this.paddle.score +=  150; this.paddle.scoreEffect = { value: 150,  expireTime: now + 1000 }; break;
            case 'icecream': this.paddle.score +=   50; this.paddle.scoreEffect = { value: 50,   expireTime: now + 1000 }; break;
            case 'lemon':    this.paddle.score +=   10; this.paddle.scoreEffect = { value: 10,   expireTime: now + 1000 }; break;
            case 'onion':    this.paddle.score +=  300; this.paddle.scoreEffect = { value: 300,  expireTime: now + 1000 }; break;
            case 'corn':     this.paddle.score +=  500; this.paddle.scoreEffect = { value: 500,  expireTime: now + 1000 }; break;
        }
    }

    draw() {
        if (this.active) {
            img.draw(`./images/items/${this.type}.webp`, this.x, this.y, this.width, this.height);
        }
    }
}

function checkPaddleCollision(item, paddle){
    if (item.x + item.width > paddle.x &&
        item.x < paddle.x + paddle.width &&
        item.y + item.height > paddle.y &&
        item.y - item.height < paddle.y + paddle.height) return true;
    return false;
}

function getItem(x, y, balls, paddle, bricks) {
    var rand = Math.random()*100;
    var itemType = getItemType();
    if(stage === 4){
        itemPercent = 50;
        x = paddle.x + paddle.width/2 - 16;
        y += 128;
    }
    if(rand < itemPercent){
        // 아이템 생성 및 게임 오브젝트 대기열에 추가
        const item = new Item(x, y, 2, 32, 32, itemType, balls, paddle, bricks);
        return item;
    }
    return;
}


function getItemType(){
    let prob = [20, 10, 5, 10, 10, 10, 5, 5, 2, 5, 3, 4, 3, 3, 2, 3];
    let rand = Math.random() * 100;
    if(paddle2) prob[1] = 0;
    else if(stage == 4){ // 보스전
        for(let i = 3; i < prob.length; i++){
            prob[i] = 0;
        }
        prob[0] = 25;   // 가지 25
        prob[1] = 15;   // 시계 15
        prob[2] = 15;   // 맥주 15
        prob[4] = 10;   // 폭탄 10
    }
    else{   // 일반 스테이지
        prob[0] = prob[0] - stage;       // gaji 줄임
        prob[1] = prob[1] - stage * 0.5; // clock 줄임
        prob[2] = prob[2] - stage * 0.5; // beer 줄임
        prob[6] += stage * 0.5;          // banana 증가
    }
    

    let total = prob.reduce((a, b) => a + b, 0);
    let normalized = prob.map(p => (p / total) * 100);

    let cumulative = [];
    let sum = 0;
    for (let i = 0; i < normalized.length; i++) {
        sum += normalized[i];
        cumulative.push(sum);
    }

    
    for (let i = 0; i < cumulative.length; i++) {
        if (rand < cumulative[i]) return i;
    }

    return 0;
}

function freezeAllMoveBricks(duration, bricks) {
    bricks.forEach(obj => {obj.freeze(duration);});
}

function spawnExtraBalls(balls, paddle){
    balls.push(new Ball(paddle.x, paddle.y, 1, Math.PI / 2, 40));
}