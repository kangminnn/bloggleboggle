const gameSizeX = 160;
const gameSizeY = 40;
const gameWidth = 1600;
const gameHeight = 900;

// 배경 이미지 캐싱
let main_title = null;
let main_char1 = null;
let main_char2 = null;

let lifeImage = null;
let joystickImage = null;
let buttonImage = null;
let backgroundImage = null;
let backImgSrc = null;
let scoreImg = null;

function drawMainMenu(){
    context.clearRect(0, 0, canvas.width, canvas.height);
    img.draw("./images/main_menu/Bubble_Bobble_Logo.webp", 674, 100, 572, 448);
    img.draw("./images/main_menu/Char1.webp", 1280, 300, 250, 231);
    img.draw("./images/main_menu/Char2.webp", 400, 300, 250, 231);
}

let menu_string = ["1P Start", "2P Start", "Customizing", "How To Play", "Credit", "Exit"];
let credit_string = ["컴퓨터 공학부 202211261 김강민", "컴퓨터 공학부 202411362 임동주", "컴퓨터 공학부 202312341 김도현", "컴퓨터 공학부 202211281 김종민"];
function drawCredit(){
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.font = "28px HBIOS-SYS";
    drawCenteredText("Credit", 300);
    
    for(let i = 0; i < credit_string.length; i++){
        drawCenteredText(credit_string[i], 400 + i*50);
    }
    context.fillStyle = "yellow";
    drawCenteredText("확인", 700);
}

function drawMenuSelector() {
    context.clearRect(800, 600, 1000, 1000);
    context.font = "28px HBIOS-SYS";
    for(let i = 0; i < menu_string.length; i++){
        if(menuSelect == i)
            context.fillStyle = "yellow";
        else
            context.fillStyle = "white";
        drawCenteredText(menu_string[i], 625 + i*50);
    }
    
    if(isSelect){
        clearInterval(menu);
        context.clearRect(0, 0, canvas.width, canvas.height);
        startGame();
    }
}

function drawCenteredText(text, y) {
    const textWidth = context.measureText(text).width;
    const x = 960 - textWidth / 2;
    context.fillText(text, x, y);
}

function drawCustomizing() {
    context.imageSmoothingEnabled = false;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "white";
    context.font = "60px HBIOS-SYS";
    
    if(custom_Selector == 0){
        drawCenteredText("Character", 100);
        drawCenteredText(customSelect+1, 160);
        img.draw("./images/player/1p_right.webp", 800, 200, 320, 320);
        getCustom(customSelect);
        if(customObject.custom_img_right != null){
            img.draw(customObject.custom_img_right, 800, 200, 320, 320);
        }
    }
    else if(custom_Selector == 1 || custom_Selector == 2){
        drawCenteredText("Ball", 100);
        drawCenteredText(ballSelect+1, 160);
        img.draw(ballImage[ballSelect], 800, 200, 320, 320);
    }
    for(let i = 0; i < 3; i++){
        if(custom_Selector == i)
            context.fillStyle = "yellow";
        else
            context.fillStyle = "white";
        if(i == 2)
            drawCenteredText("확인", 650);
        else{
            context.fillText("◀", 960 - 260, 400 + i*100);
            context.fillText("▶", 960 + 200, 430 + i*100);
        }
            
    }
}

function drawBackground(x, i=1) {
    img.draw(`./images/stage/${i}stage.webp`, x, 108, 512, 832); 
}

function drawBackgroundText(score, life, x) {
    context.clearRect(x+50, 40, 800, 60); 
    context.font = "28px HBIOS-SYS";
    context.fillStyle = "white";
    context.fillText("score", x+64, 80);
    context.fillText(score, x+160, 80);
    context.fillText("life", x+310, 80);

    for(let i = 0; i < life; i++){
        img.draw(ballImage[ballSelect], x+390+i*30, 60, 20, 20);
    }
}

function drawMachine(x, paddle) {
    context.clearRect(x-50, 1000, 300, 100);
    if(paddle.leftPressed) {
        var t = "left";
    }
    else if(paddle.rightPressed) {
        var t = "right";
    }
    else {
        var t = "n";
    }
    img.draw(`./images/joystick_${t}.webp`, x-50, 1000, 300, 100);
    img.draw("./images/button.webp", x+150, 980, 100, 100);
    img.draw("./images/button.webp", x+250, 980, 100, 100);
    img.draw("./images/button.webp", x+350, 980, 100, 100);
}

let stage_string = ["Story", "1 Stage", "2 Stage", "3 Stage", "보스 모드", "메뉴로"];

function drawStageSelector(){
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.font = "28px HBIOS-SYS";
    for(let i = 0; i < stage_string.length; i++){
        if(stageSelected == i)
            context.fillStyle = "yellow";
        else
            context.fillStyle = "white";
        drawCenteredText(stage_string[i], i == stage_string.length-1 ? 600 : 300 + i*50)
    }
}

function drawHowToPlay(){
    context.clearRect(0, 0, canvas.width, canvas.height);
    img.draw("./images/howtoplay.webp", 160, 40, 1600, 900);
}

//인트로화면 그리기
/* ---------- Stage-intro 화면 ---------- */
function drawStageIntro(n){
    if (gameState !== "INTRO") return;
    context.clearRect(0,0,canvas.width,canvas.height);
    img.draw(`./images/stage/stage${n}.webp`, gameSizeX, gameSizeY, gameWidth, gameHeight);
}

function drawGameClear() {
    context.clearRect(0, 0, canvas.width, canvas.height);  // 전체 클리어

    const imgWidth = 956;
    const imgHeight = 800;

    const centerX = (1920 - imgWidth) / 2;  // 논리 해상도 기준
    const centerY = (1080 - imgHeight) / 2;

    img.draw("./images/game_clear.webp", centerX, centerY-70, imgWidth, imgHeight);
}

let sceneNum = 0;

function drawScene1(){
    switch(sceneNum){
    case 0:
        context.clearRect(0,0,canvas.width,canvas.height);
        // 560은 이미지 센터
        img.draw("./images/scenes/scene1_1.webp", 560, gameSizeY + 150, gameWidth/2, gameHeight/2);
        drawCenteredText("한때 평화로웠던 버블아일랜드는", 700);
        drawCenteredText("비눗방울이 춤추고 과일이 무르익는 천국 같은 곳이었어요.", 760);
        break;
    case 1:
        context.clearRect(0,0,canvas.width,canvas.height);
        img.draw("./images/scenes/scene1_2.webp", 560, gameSizeY + 150, gameWidth/2, gameHeight/2);
        drawCenteredText("아기 드래곤 보보와 여자친구는 함께 매일같이 거품 놀이를 하며", 700);
        drawCenteredText("행복하게 살고 있었죠.", 760);
        break;
    case 2:
        context.clearRect(0,0,canvas.width,canvas.height);
        img.draw("./images/scenes/scene1_3.webp", 560, gameSizeY + 150, gameWidth/2, gameHeight/2);
        drawCenteredText("하지만 어느 날 밤, 하늘에서 정체불명의 별똥별이 떨어졌고...", 700);
        drawCenteredText("그 자리에선 이상한 일이 벌어지기 시작했어요.", 760);
        break;
    case 3:
        context.clearRect(0,0,canvas.width,canvas.height);
        img.draw("./images/scenes/scene1_4.webp", 560, gameSizeY + 150, gameWidth/2, gameHeight/2);
        drawCenteredText("섬 곳곳에 퍼져 있던 평범한 벽돌들이 살아 움직이며 괴물로 변해버린 거예요!", 700);
        drawCenteredText("이 정체불명의 생명체들은 \"브릭스터\" 라 불리며, 각기 다른 속성과 성격을 가진 무시무시한 벽돌 몬스터로 진화했어요.", 760);
        break;
    case 4:
        context.clearRect(0,0,canvas.width,canvas.height);
        img.draw("./images/scenes/scene1_5.webp", 560, gameSizeY + 150, gameWidth/2, gameHeight/2);
        drawCenteredText("브릭스터들은 거품 에너지를 흡수하고, 여자친구를 벽돌로 봉인하기 시작했어요.", 700);
        drawCenteredText("그 모든 일의 배후에는 벽돌왕 \"로드 브릭시무스\" 가 있었던 거죠.", 760);
        break;
    case 5:
        context.clearRect(0,0,canvas.width,canvas.height);
        img.draw("./images/scenes/scene1_5.webp", 560, gameSizeY + 150, gameWidth/2, gameHeight/2);
        drawCenteredText("그는 오래전 잊혀진 마법으로 봉인되었지만, 별똥별의 힘으로 되살아나,", 700);
        drawCenteredText("버블 세계를 차갑고 딱딱한 벽돌 제국으로 바꾸려는 야망을 품고 있었어요.", 760);
        break;
    case 6:
        context.clearRect(0,0,canvas.width,canvas.height);
        img.draw("./images/scenes/scene1_6.webp", 560, gameSizeY + 150, gameWidth/2, gameHeight/2);
        drawCenteredText("이제 보보는 벽돌을 부수어 나가며 로드 브릭시무스를 무찌르는 여행을 떠납니다!", 700);
        break;
    case 7:
        document.removeEventListener("keydown", nextScene);
        sceneNum = 0;
        showStageIntro(stageSelected, initStage0);
        return;
    }
    
     
}

function nextScene(e){
    if(e.code === "Enter"){
        sceneNum++;
        drawScene1();
    }
}
