let player_x = 700;
let balls = [], paddle;
let bricks = [];

function initStage0() {
    
    balls = [];
    balls.push(new Ball(paddle.x, paddle.y));

    bricks.length = 0;               // 초기화

    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 9; c++) {              
            const x = player_x + 44 + c * 48;
            const y = 140 + r * 48;
            bricks.push(new moveBrick(x, y));
        }
    }

    drawBackground(player_x, stage);
}

function initStage1() {
    
    remove(bricks, balls);
    paddle.life = 3;
    balls.push(new Ball(paddle.x, paddle.y));
    bricks.length = 0;

    bricks.length = 0;               // 초기화
    const strongIdx = [];            // enemy2 위치 인덱스
    while (strongIdx.length < 9) {   // 0~44 중 9개 뽑기
        const r = Math.floor(Math.random() * 45);
        if (!strongIdx.includes(r)) strongIdx.push(r);
    }

    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 9; c++) {
            const idx = r * 9 + c;                     // 0~44
            const x = player_x + 44 + c * 48;
            const y = 140 + r * 48;
            bricks.push(
                strongIdx.includes(idx)                  // enemy2?
                ? new StrongBrick(x, y)
                : new moveBrick(x, y)
            );
        }
    }

    drawBackground(player_x, stage);
}

/* ---------- Stage 2 : Bomb 5 + Strong 9 + Weak 31 = 45 ---------- */
function initStage2(){
   
    remove(bricks, balls);
    paddle.life = 3;
    balls.push(new Ball(paddle.x, paddle.y));
    bricks.length = 0;

    /* ---------- 배치 비율 ---------- */
    const BOMB   = 5;    // enemy3
    const STRONG = 9;    // enemy2
    const WEAK   = 31;   // enemy1  (=45-5-9)

    /* 무작위 칸 고르기 유틸 */
    const pick = (n,set)=>{
    while(set.size<n) set.add(Math.floor(Math.random()*45));
    };
    const bombPos   = new Set(), strongPos = new Set();
    pick(BOMB,   bombPos);
    pick(BOMB+STRONG, strongPos);   // bomb + strong

    for(let r=0;r<5;r++){
        for(let c=0;c<9;c++){
            const idx = r*9+c;
            const x   = player_x+44 + c*48;
            const y   = 140 + r*48;

            if     (bombPos.has(idx))   bricks.push(new BombBrick(x,y));
            else if(strongPos.has(idx)) bricks.push(new StrongBrick(x,y,1500));
            else                        bricks.push(new moveBrick(x,y,1500));
        }
    }

    drawBackground(player_x, stage);
}

function initStage3() {
    /* 공·브릭 초기화 --------------------------------------------------- */
    remove(bricks, balls);
    paddle.life = 3;
    balls.push(new Ball(paddle.x, paddle.y));
    bricks.length = 0;

    /* 필요한 칸 번호 무작위 추출 ---------------------------------------- */
    const hidePos   = new Set();   // enemy4
    const strongPos = new Set();   // enemy2
    const bombPos   = new Set();   // enemy3
    const pick = (need, target, ...others) => {
        while (target.size < need) {
            const r = Math.floor(Math.random() * 45);   // 0‥44
            if ([ ...others ].every(set => !set.has(r))) target.add(r);
        }
    };
    pick(11, hidePos);
    pick(11, strongPos, hidePos);
    pick(11, bombPos, hidePos, strongPos);          // 나머지 12칸은 enemy1

    /* 벽돌 생성 -------------------------------------------------------- */
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 9; c++) {
            const idx = r * 9 + c;
            const x   = player_x + 44 + c * 48;
            const y   = 140 + r * 48;
            
            if      (hidePos.has(idx))   bricks.push(new HideBrick (x, y, 1500));
            else if (strongPos.has(idx)) bricks.push(new StrongBrick(x, y, 1500));
            else if (bombPos.has(idx))   bricks.push(new BombBrick  (x, y));
            else                         bricks.push(new moveBrick  (x, y, 1500));
        }
    }

    drawBackground(player_x,stage);
}

function initStage4() {
    remove(bricks, balls);
    paddle.life = 3;
    balls.push(new Ball(paddle.x, paddle.y));
    bricks.length = 0;

    bricks.push(new BossBrick ());

    drawBackground(player_x,stage);
}

//스테이지 전환 공통 함수
/**
 * n  : 몇 번째 스테이지 인트로인지 (1,2,3…)
 * initFn : 인트로가 끝난 뒤 실제 스테이지를 세팅할 함수
 */
function showStageIntro(n, initFn){
    gameState = "INTRO";
    remove(bricks, balls);
    // 상태 초기화
    bricks.length = 0;
    balls.length = 0;
    context.clearRect(0, 0, canvas.width, canvas.height); 

    drawStageIntro(n);  // stage 메뉴 이미지 출력

    function proceed(){
        if (gameState !== "INTRO") return;
        gameState = "PLAY";

        context.clearRect(0,0,canvas.width,canvas.height); // 초기화 후 시작
        initFn();
        update1p();
    }

    document.addEventListener("keydown", function handleKey(e) {
        if (e.code === "Enter") {
            proceed();
            document.removeEventListener("keydown", handleKey); 
        }
    });

    stage = n;

    // 보스전과 일반 스테이지의 BGM 구분
    if(stage !== 4) document.addEventListener("keydown", playNormalSound);  // 일반
    else document.addEventListener("keydown", playBossSound);   // 보스
}



function update1p(timestamp) {
    //60프레임 기준으로 업데이트
    if (gameState !== "PLAY"){
        return;
    }
    if (!update1p.lastTime) {
        update1p.lastTime = timestamp;
    }
    const deltaTime = timestamp - update1p.lastTime;
    if (deltaTime >= targetFrameTime) {
        update1p.lastTime = timestamp - (deltaTime % targetFrameTime);
        frameCount++;

        //여기에 게임 로직 구현
        // 패들 입력 처리
        if (paddle.leftPressed) {
            paddle.direction = "left";
            paddle.lastDirection = "left";
        } else if (paddle.rightPressed) {
            paddle.direction = "right";
            paddle.lastDirection = "right";
        } else {
            paddle.direction = "idle";
        }

        // 충돌 검사
        balls.forEach(ball => {checkCollision(balls, ball, paddle, bricks, player_x);});

        /* ------- Stage 클리어 체크 ------- */
        if (gameState === "PLAY") {
            let alive = false;
            for (const b of bricks) {
                if (b.active) { alive = true; break;}
            }
            if (!alive && !paddle.isDying) {               // 모든 벽돌이 제거됨
                if(stage === 0){
                    showStageIntro(++stage, initStage1);
                }else if(stage === 1){
                    showStageIntro(++stage, initStage2);
                }else if(stage === 2){
                    showStageIntro(++stage, initStage3);
                }else if(stage === 3){
                    showStageIntro(++stage, initStage4);
                    document.removeEventListener("keydown", playNormalSound);
                    sounds.bgm.pause();
                }else{                        // Stage 4까지 끝!
                    gameState="CLEAR";
                    gameObjects.length = 0;
                    document.removeEventListener("keydown", playBossSound);
                    sounds.boss.pause();
                    drawGameClear();
                }
            }
        }

        context.clearRect(player_x, 108, 512, 832);


        // 게임 오브젝트 업데이트 및 렌더링
        updateAndRenderGameObjects(timestamp);

        //배경 그리기
        if(gameState==="PLAY"){
            drawBackground(player_x, stage);
            drawMachine(player_x, paddle);
            drawBackgroundText(paddle.score, paddle.life, player_x);
        }
        
    }

    requestAnimationFrame(update1p);
}


function end(paddle, bricks, balls){
    isShowScore = false;
    if(stage == 4) sounds.boss.pause();
    else sounds.bgm.pause();
    document.removeEventListener("keydown", playNormalSound);
    document.removeEventListener("keydown", playBossSound);
    remove(bricks, balls);
    paddle.die();
}

function remove(bricks, balls){
    for(let i = 0; i < bricks.length; i++)
        bricks[i].remove();
    bricks = [];
    while (balls.length > 0) {
        const ball = balls.pop();
        removeGameObject(ball);
    }
    while (items.length > 0) {
        const item = items.pop();
        removeGameObject(item);
    }
}