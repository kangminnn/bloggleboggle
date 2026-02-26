const sounds = {
	bgm : new Audio("./sounds/main.mp3"),
	item : new Audio("./sounds/item.mp3"),
	die : new Audio("./sounds/gameover.mp3"),
	loselife : new Audio("./sounds/loselife.mp3"),
	select : new Audio("./sounds/select.mp3"),
	bounce:  new Audio("./sounds/bounce.mp3"),
	boss : new Audio("./sounds/boss.mp3")
}

function playSound(sound, vol = 0.1){
	sound.currentTime = 0;
	sound.volume = vol;
	sound.play();
}

function playNormalSound(){
	if(sounds.bgm.paused) playSound(sounds.bgm);
}

function playBossSound(){
	if(sounds.boss.paused) playSound(sounds.boss);
}