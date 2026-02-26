class ImageManager {
  constructor() {
    this.cache = new Map();
  }

  async load(src) {
    // 이미 로드된 경우 바로 반환
    if (this.cache.has(src)) return this.cache.get(src);

    // 새 이미지 로드
    const img = new Image();
    img.src = src;

    return new Promise((resolve, reject) => {
      img.onload = () => {
        this.cache.set(src, img);
        resolve(img);
      };
      img.onerror = (e) => reject(`Image load failed: ${src}`);
    });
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