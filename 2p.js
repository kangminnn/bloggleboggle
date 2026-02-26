let player1_x = 350, player2_x = 1050;
let balls1 = [], balls2 = [], paddle1, paddle2;
let bricks1 = [];
let bricks2 = [];
let isGameOver = false;
const maxScore = 30000;

function init2p() {

    paddle1 = new Paddle(player1_x, "1p");
    balls1.push(new Ball(paddle1.x, paddle1.y));
    
    paddle2 = new Paddle(player2_x, "2p");
    balls2.push(new Ball(paddle2.x, paddle2.y));
    
    Stage2p();

    document.addEventListener("keydown", KeyDown2);
    document.addEventListener("keyup", KeyUp2);

    drawBackground(player1_x);
    drawBackground(player2_x);
    drawBackgroundText(paddle1.score, paddle1.life, player1_x);
    drawBackgroundText(paddle2.score, paddle2.life, player2_x);
}

function update2p(timestamp) {
    //60프레임 기준으로 업데이트
    if (gameState !== "PLAY"){
        return;
    }
    if (!update2p.lastTime) {
        update2p.lastTime = timestamp;
        lastTriggerTime = timestamp;
    }
    const deltaTime = timestamp - update2p.lastTime;
    if (deltaTime >= targetFrameTime) {
        update2p.lastTime = timestamp - (deltaTime % targetFrameTime);
        frameCount++;

        if(timestamp - lastTriggerTime >= 8000 && !isGameOver){
            lastTriggerTime = timestamp;
            Stage2p();
        }

        if(paddle1.isDying&&paddle2.isDying){
            remove(bricks1, balls1);
            remove(bricks2, balls2);
            isGameOver = true;
        }
        else if(paddle2.life>0&&paddle1.isDying) {
            remove(bricks1, balls1);
            remove(bricks2, balls2);
            paddle2.win();
            isGameOver = true;
        }
        else if(paddle1.life>0&&paddle2.isDying){
            remove(bricks2, balls2);
            remove(bricks1, balls1);
            paddle1.win();
            isGameOver = true;
        }
        else if(paddle1.score >= maxScore && paddle1.score > paddle2.score){
            paddle1.win();
            remove(bricks1, balls1);
            end(paddle2, bricks2, balls2);
        }
        else if(paddle2.score >= maxScore && paddle2.score > paddle1.score){
            paddle2.win();
            remove(bricks2, balls2);
            end(paddle1, bricks1, balls1);
        }

        // 패들 입력 처리
        if (paddle1.leftPressed) {
            paddle1.direction = "left";
            paddle1.lastDirection = "left";
        } else if (paddle1.rightPressed) {
            paddle1.direction = "right";
            paddle1.lastDirection = "right";
        } else {
            paddle1.direction = "idle";
        }

        if (paddle2.leftPressed) {
            paddle2.direction = "left";
            paddle2.lastDirection = "left";
        } else if (paddle2.rightPressed) {
            paddle2.direction = "right";
            paddle2.lastDirection = "right";
        } else {
            paddle2.direction = "idle";
        }

        // 충돌 검사
        balls1.forEach(ball => {checkCollision(balls1, ball, paddle1, bricks1, player1_x);});
        balls2.forEach(ball => {checkCollision(balls2, ball, paddle2, bricks2, player2_x);});

        context.clearRect(player1_x, 108, 512, 832);
        context.clearRect(player2_x, 108, 512, 832);


        // 게임 오브젝트 업데이트 및 렌더링
        updateAndRenderGameObjects(timestamp);

        //배경 그리기
        drawBackground(player1_x, 2);
        drawBackground(player2_x, 3);
        drawMachine(player1_x, paddle1);
        drawMachine(player2_x, paddle2);
        drawBackgroundText(paddle1.score, paddle1.life, player1_x);
        drawBackgroundText(paddle2.score, paddle2.life, player2_x);
    }

    requestAnimationFrame(update2p);
}


function Stage2p(){
    if(isGameOver) return;
    let random = Math.random()*6;
    for (let i = 0; i < 9; i++) {
        const x = player1_x+44 + i * 48;
        const x2 = player2_x+44 + i * 48;
        if(random<3){
            bricks1.push(new moveBrick(x,140,2000));
            bricks2.push(new moveBrick(x2,140,2000));
        }
        else if(random<5){
            bricks1.push(new StrongBrick(x,140,2000));
            bricks2.push(new StrongBrick(x2,140,2000));
        }
        else{
            bricks1.push(new HideBrick(x,140,2000));
            bricks2.push(new HideBrick(x2,140,2000));
        }
    }
}