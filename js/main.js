const targetFrameTime = 1000 / 60;
let context, canvas, dpr;
let stage = 0;

// 게임 오브젝트 및 애니메이션 관리
// 통합된 게임 오브젝트 대기열 시스템
let gameObjects = [];
let frameCount = 0;

let gameState="MENU";

$(document).ready(function () {
    initCanvas();
    img.preload(getImageList());
    menuSelector();
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && gameState !== "MENU") {
            init();
            menuSelector();
        }
    })
});

// 게임 오브젝트 대기열에 객체 추가
function addGameObject(object) {
    if (!gameObjects.includes(object)) {
        gameObjects.push(object);
    }
}

// 게임 오브젝트 대기열에서 객체 제거
function removeGameObject(object) {
    const index = gameObjects.indexOf(object);
    if (index !== -1) {
        gameObjects.splice(index, 1);
    }
}

// 게임 오브젝트 업데이트 (초당 60번 고정)
function updateGameObjects(timestamp) {
    // 업데이트 중에 객체가 제거돼도 건너뛰지 않도록 복사본을 순회
    for (const object of [...gameObjects]) {
        if (!gameObjects.includes(object)) continue;

        // 자동 이동 처리
        if (object.autoMove) {
            object.autoMove(timestamp);
        }

        // 일반 업데이트 처리
        if (object.update) {
            object.update(timestamp);
        }
    }
}

// 게임 오브젝트 렌더링
// alpha(0~1): 직전 위치와 현재 위치 사이에서 그릴 지점
function renderGameObjects(alpha) {
    // z-index 기준으로 정렬
    gameObjects.sort((a, b) => a.z - b.z);

    for (const object of gameObjects) {
        if (!object.draw) continue;

        const { x, y } = object;
        object.x = interpolate(object.prevX, x, alpha);
        object.y = interpolate(object.prevY, y, alpha);
        object.draw();
        object.x = x;
        object.y = y;
    }
}

function interpolate(prev, current, alpha) {
    // 새로 생겼거나 순간이동한 경우에는 현재 위치에 바로 그림
    if (prev === undefined || Math.abs(current - prev) > 16) return current;
    return prev + (current - prev) * alpha;
}

// 게임 계산은 모니터 주사율과 관계없이 초당 60번 실행
const maxFrameTime = targetFrameTime * 5;   // 탭을 벗어났다 돌아왔을 때 한꺼번에 몰아서 계산하는 것 방지
let lastFrameTime = null;
let accumulator = 0;

function resetGameLoop() {
    lastFrameTime = null;
    accumulator = 0;
}

// 지난 시간만큼 step을 실행하고, 렌더링에 쓸 alpha를 반환
function runFixedSteps(timestamp, step) {
    if (lastFrameTime === null) lastFrameTime = timestamp;
    accumulator += Math.min(timestamp - lastFrameTime, maxFrameTime);
    lastFrameTime = timestamp;

    while (accumulator >= targetFrameTime && gameState === "PLAY") {
        accumulator -= targetFrameTime;
        frameCount++;
        for (const object of gameObjects) {
            object.prevX = object.x;
            object.prevY = object.y;
        }
        step(timestamp - accumulator);
    }
    return accumulator / targetFrameTime;
}

function init(){
    // 캔버스 초기화
    initCanvas();

    // Object 초기화
    gameObjects = [];
    frameCount = 0;
    ball = undefined;
    balls = [];
    paddle = undefined;
    bricks = [];
    ball1 = undefined;
    balls1 = [];
    paddle1 = undefined;
    bricks1 = [];
    ball2 = undefined;
    balls2 = [];
    paddle2 = undefined;
    bricks2 = [];
    items = [];
    itemPercent = 80;
    isGameOver = false;
    isShowScore = true; // 블럭이 부서질때 점수를 표시하는지

    // 키 입력 초기화
    document.removeEventListener("keydown", KeyDown);
    document.removeEventListener("keyup", KeyUp);
    document.removeEventListener("keydown", KeyDown2);
    document.removeEventListener("keyup", KeyUp2);
    document.removeEventListener("keydown", stageKeyDown);
    document.removeEventListener("keydown", customKeyDown);
    document.removeEventListener("keydown", playNormalSound);
    document.removeEventListener("keydown", playBossSound);
    document.removeEventListener("keydown", nextScene);
    document.removeEventListener("keydown", pressEnter);
    clearReverse();
    // 소리 끄기
    if(stage == 4) sounds.boss.pause();
    else sounds.bgm.pause();
    stage = 0;

    gameState="MENU";
}

function initCanvas(){
    canvas = document.getElementById("gameCanvas");
    context = canvas.getContext("2d");
    dpr = window.devicePixelRatio;
    context.imageSmoothingEnabled = false;

    canvas.width = 1920 * dpr;
    canvas.height = 1080 * dpr;
    context.scale(dpr, dpr);
    menuSelect = 0;
    context.clearRect(0,0,canvas.width,canvas.height);
}

// 메뉴에서 선택되면 호출될 함수.
function startGame(){
    isSelect = false;
    document.removeEventListener("keydown", menuKeyDown);
    context.imageSmoothingEnabled = false;
    getCustom(customSelect);
    // 1P Start
    if(menuSelect == 0){
        gameState="STAGE_SELECT";
        stageSelected = 0;
        document.addEventListener("keydown", stageKeyDown);
        drawStageSelector();
    }
    // 2P Start
    else if(menuSelect == 1){
        gameState="PLAY";
        document.addEventListener("keydown", playNormalSound);
        init2p();
        update2p();
    }
    // customize
    else if(menuSelect == 2){
        gameState="CUSTOM";
        document.addEventListener("keydown", customKeyDown);
        drawCustomizing();
    }
    // How To Play
    else if(menuSelect == 3){   
        gameState="HOWTOPLAY";
        drawHowToPlay();
    }
    // Credit
    else if(menuSelect == 4){
        gameState="CREDIT";
        document.addEventListener("keydown", pressEnter);
        drawCredit();
    }
}


// 게임 플레이시 등록될 이벤트 리스너들..!
function KeyDown(e) {
    switch (e.key) {
        case "Left":
        case "ArrowLeft":
            paddle.leftPressed = true;
            break;
        case "Right":
        case "ArrowRight":
            paddle.rightPressed = true;
            break;
    }
}
function KeyUp(e) {
    switch (e.key) {
        case "Left":
        case "ArrowLeft":
            paddle.leftPressed = false;
            break;
        case "Right":
        case "ArrowRight":
            paddle.rightPressed = false;
            break;
    }
}

function KeyDown2(e) {
    switch (e.key) {
        case "Left":
        case "ArrowLeft":
            paddle2.leftPressed = true;
            break;
        case "Right":
        case "ArrowRight":
            paddle2.rightPressed = true;
            break;
    }
    // 한글 입력, Caps Lock 상태에서도 동작하도록 물리 키(code)로 확인
    if (e.code === "KeyA") paddle1.leftPressed = true;
    else if (e.code === "KeyD") paddle1.rightPressed = true;
}
function KeyUp2(e) {
    switch (e.key) {
        case "Left":
        case "ArrowLeft":
            paddle2.leftPressed = false;
            break;
        case "Right":
        case "ArrowRight":
            paddle2.rightPressed = false;
            break;
    }
    if (e.code === "KeyA") paddle1.leftPressed = false;
    else if (e.code === "KeyD") paddle1.rightPressed = false;
}