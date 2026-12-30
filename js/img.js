class ImageManager {
  constructor() {
    this.cache = new Map();
    this.loading = new Map();   // 불러오는 중인 이미지 (중복 요청 방지)
  }

  async load(src) {
    // 이미 로드된 경우 바로 반환
    if (this.cache.has(src)) return this.cache.get(src);
    if (this.loading.has(src)) return this.loading.get(src);

    // 새 이미지 로드
    const promise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.cache.set(src, img);
        this.loading.delete(src);
        resolve(img);
      };
      img.onerror = () => {
        this.loading.delete(src);
        reject(`Image load failed: ${src}`);
      };
      img.src = src;
    });
    this.loading.set(src, promise);
    return promise;
  }

  // 게임 중에 그림이 늦게 뜨지 않도록 미리 불러오기
  preload(list) {
    list.forEach(src => this.load(src).catch(err => console.warn(err)));
  }

  get(src) {
    return this.cache.get(src);
  }

  async draw(src, x, y, w, h) {
    try {
      const img = await this.load(src);
      context.drawImage(img, x, y, w, h);
    } catch (err) {
      console.warn(err);
    }
  }

  async draw2(src, x, y, w, h, t = 0.5) { //투명도 반영
    try {
      const img = await this.load(src);
      context.save();
      context.globalAlpha = t;
      context.drawImage(img, x, y, w, h);
      context.restore();
    } catch (err) {
      console.warn(err);
    }
  }
}

const img = new ImageManager();

// 미리 불러올 이미지 목록
function getImageList() {
  const list = [...ballImage, ...bombImage];
  const add = (path, names) => names.forEach(name => list.push(`./images/${path}${name}.webp`));
  const range = (name, from, to) => Array.from({ length: to - from + 1 }, (_, i) => `${name}${from + i}`);

  add("", ["button", "joystick_left", "joystick_right", "joystick_n", "winner", "loser", "game_clear", "howtoplay"]);
  add("main_menu/", ["Bubble_Bobble_Logo", "Char1", "Char2"]);
  add("balls/", range("ball_appear", 1, 4));
  add("items/", typename);
  add("scenes/", range("scene1_", 1, 6));
  for (let i = 0; i <= 4; i++) add("stage/", [`${i}stage`, `stage${i}`]);

  add("enemy/", range("break", 1, 3));
  add("enemy/enemy1/", [...range("normal", 1, 5), ...range("hit", 1, 3)]);
  add("enemy/enemy2/", [...range("normal", 1, 2), ...range("angry", 1, 2), ...range("hit", 1, 3)]);
  add("enemy/enemy3/", [...range("normal_", 0, 3), ...range("angry_", 0, 3), ...range("hit", 1, 3)]);
  add("enemy/enemy4/", [...range("normal", 1, 6), ...range("hit", 1, 3)]);
  add("enemy/boss/", [...range("normal", 1, 4), ...range("angry", 1, 2), ...range("hit", 1, 4), ...range("attack", 1, 3)]);

  for (const player of ["1p", "2p"]) {
    add(`player/${player}_`, ["left", "right", ...range("left", 2, 4), ...range("right", 2, 4),
      ...range("over", 1, 4), ...range("win", 1, 2), ...range("stun", 1, 4)]);
    add(`scores/${player}_`, [10, 50, 100, 150, 200, 300, 500, 1000, 2000].map(score => `${score}p`));
  }
  customItem.filter(Boolean).forEach(name => add(`player/custom/${name}_`, ["left", "right"]));

  return list;
}