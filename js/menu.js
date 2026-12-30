let menuSelect = 0;
let isSelect = false;
let menu;

let ballImage = [];     
let bombImage = [];
let ballNumber = 7;
for(let i = 1; i<=ballNumber;i++){
    ballImage.push(`./images/balls/ball${i}.webp`);
    bombImage.push(`./images/balls/ball${i}_bomb.webp`);
} 

let custom_Selector = 0;
let ballSelect = 0;

let customItem = [null, "sunglasses", "hat", "hat2", "goblin", "balloon", "cat", "minecraft"];
let customObject = null;        // customizing 객체를 저장 할 전역 변수.

let customSelect = 0;

class Customizing {
  constructor(item_select) {
    this.isEquip = true;
    this.item_select = item_select;
    this.width = 32;
    this.height = 32;
    // 외부에서 정의했음. (배열을)
    const itemName = customItem[this.item_select];

    this.custom_img_left;
    this.custom_img_right;

    if(this.item_select == 0){
        this.isEquip = false;
        this.custom_img_left = null;
        this.custom_img_right = null;
    }

    if(this.isEquip){
        this.custom_img_left = `./images/player/custom/${itemName}_left.webp`;
        this.custom_img_right = `./images/player/custom/${itemName}_right.webp`;
    }
    
  }
}

function menuKeyDown(e){
    switch (e.key) {
            case "ArrowUp":
                if(menuSelect > 0){
                    menuSelect--;
                    playSound(sounds.select);
                }
                break;
            case "ArrowDown":
                if(menuSelect < menu_string.length - 1){
                    menuSelect++;
                    playSound(sounds.select);
                }
                break;
            case "Enter":
                isSelect = true;
                break;
        }
}

let stageSelected = 0;

function stageKeyDown(e){
    switch (e.key) {
        case "ArrowUp":
            if(stageSelected > 0){
                playSound(sounds.select);
                stageSelected--;
                drawStageSelector();
            }
            
            break;
        case "ArrowDown":
            if(stageSelected < stage_string.length - 1){
                playSound(sounds.select);
                stageSelected++;
                drawStageSelector();
            }
            
            break;
        case "Enter":
            stageSelector();
            break;
    }
}

function stageSelector(){
    document.removeEventListener("keydown", stageKeyDown);

    
    paddle = new Paddle(player_x, "1p");
    document.addEventListener("keydown", KeyDown);
    document.addEventListener("keyup", KeyUp);

    // 메뉴로..
    if(stageSelected == 5){
        init();
        menuSelector();
        return;
    }

    if(stageSelected == 0){ // Story Mode
        document.addEventListener("keydown", nextScene);
        drawScene1();
        // showStageIntro(stageSelected, initStage0);
    }
    // Stage 1, 2, 3
    else if(stageSelected == 1)
        showStageIntro(stageSelected, initStage1);
    else if(stageSelected == 2)
        showStageIntro(stageSelected, initStage2);
    else if(stageSelected == 3)
        showStageIntro(stageSelected, initStage3);
    // 보스 모드
    else if(stageSelected == 4){
        showStageIntro(stageSelected, initStage4);
    }
}


function menuSelector(){
    drawMainMenu();
    document.removeEventListener("keydown", customKeyDown);
    document.addEventListener("keydown", menuKeyDown);
    menu = setInterval(drawMenuSelector, 80);
}

function pressEnter(e){
    if(e.key === "Enter"){
        init();
        menuSelector();
    }
}

function customKeyDown(e){
    switch (e.key) {
        case "ArrowUp":
            if(custom_Selector > 0){
                custom_Selector--;
                playSound(sounds.select);
                drawCustomizing();
            }
            break;

        case "ArrowDown":
            if(custom_Selector < 2){
                custom_Selector++;
                playSound(sounds.select);
                drawCustomizing();
            }
            break;

        case "ArrowLeft":
            if(custom_Selector == 0){
                if(customSelect > 0){
                    customSelect--;
                    playSound(sounds.select);
                    drawCustomizing();
                }
                
            }
            else if(custom_Selector == 1){
                if(ballSelect > 0){
                    ballSelect--;
                    playSound(sounds.select);
                    drawCustomizing();
                }
            }
            break;
        case "ArrowRight":
            if(custom_Selector == 0){
                if(customSelect < customItem.length-1){
                    customSelect++;
                    playSound(sounds.select);
                    drawCustomizing();
                }
            }
            else if(custom_Selector == 1){
                if(ballSelect < ballImage.length - 1){
                    ballSelect++;
                    playSound(sounds.select);
                    drawCustomizing();
                }
            }
            
            break;
        case "Enter":
            if(custom_Selector == 2){
                playSound(sounds.select);
                menuSelector();
            }
            break;
    }
}

// 전역에 객체 할당하는 함수.
function getCustom(select){
    customObject = new Customizing(select);
}
