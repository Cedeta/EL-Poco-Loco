class StatusBarCoin extends DrawableObject {
    percentage = 0;
  
    IMAGES = [
      "./assets/img/7_statusbars/1_statusbar/1_statusbar_coin/green/0.png",
      "./assets/img/7_statusbars/1_statusbar/1_statusbar_coin/green/20.png",
      "./assets/img/7_statusbars/1_statusbar/1_statusbar_coin/green/40.png",
      "./assets/img/7_statusbars/1_statusbar/1_statusbar_coin/green/60.png",
      "./assets/img/7_statusbars/1_statusbar/1_statusbar_coin/green/80.png",
      "./assets/img/7_statusbars/1_statusbar/1_statusbar_coin/green/100.png",
    ];
  
    /**
     * Places the coin bar and loads its images.
     * @param {number} [x=20] - Horizontal position.
     * @param {number} [y=45] - Vertical position.
     */
    constructor(x = 20, y = 45) {
      super();
      this.x = x;
      this.y = y;
      this.width = 150;
      this.height = 40;
      this.otherDirection = false;
  
      this.loadImages(this.IMAGES);
      this.loadImage(this.IMAGES[0]);
    }
  
    /**
     * Moves the coin bar one step per collected coin. Five coins fill it.
     * @returns {number} Index of the coin-bar image.
     */
    resolveImageIndex() {
        const step = Math.round(this.percentage / 20);
        if (step <= 0) return 0;
        if (step >= 5) return 5;
        return step;
      }
  
    /**
     * Sets the percentage and swaps the image.
     * @param {number} percentage - Fill from 0 to 100.
     */
    setPercentage(percentage) {
      this.percentage = percentage;
      let path = this.IMAGES[this.resolveImageIndex()];
      this.img = this.imageCache[path];
    }
  }