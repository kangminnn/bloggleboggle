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

// 게임 오브젝트 업데이트 및 렌더링
function updateAndRenderGameObjects(timestamp) {
    // z-index 기준으로 정렬
    gameObjects.sort((a, b) => a.z - b.z);

    for (const object of gameObjects) {
        // 자동 이동 처리
        if (object.autoMove) {
            object.autoMove(timestamp);
        }

        // 일반 업데이트 처리
        if (object.update) {
            object.update(timestamp);
        }

        // 렌더링 처리
        if (object.draw) {
            object.draw();
        }
    }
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
    isGameover = false;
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
    // 소리 끄기
    if(stage == 4) sounds.boss.pause();
    else sounds.bgm.pause();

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
    // Exit
    else if(menuSelect == 5){
        window.close();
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
        case "a":
            paddle1.leftPressed = true;
            break;
        case "d":
            paddle1.rightPressed = true;
            break;
    }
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
        case "a":
            paddle1.leftPressed = false;
            break;
        case "d":
            paddle1.rightPressed = false;
            break;
    }
}