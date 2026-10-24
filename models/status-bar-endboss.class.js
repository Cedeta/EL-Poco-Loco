class StatusBarEndboss extends DrawableObject {
    percentage = 100;
  
    IMAGES = [
        "./assets/img/7_statusbars/2_statusbar_endboss/green/green0.png",
        "./assets/img/7_statusbars/2_statusbar_endboss/green/green20.png",
        "./assets/img/7_statusbars/2_statusbar_endboss/green/green40.png",
        "./assets/img/7_statusbars/2_statusbar_endboss/green/green60.png",
        "./assets/img/7_statusbars/2_statusbar_endboss/green/green80.png",
        "./assets/img/7_statusbars/2_statusbar_endboss/green/green100.png",
      ];
  
    /**
     * Places the boss bar and loads its images.
     * @param {number} [x=20] - Horizontal position.
     * @param {number} [y=0] - Vertical position.
     */
    constructor(x = 20, y = 0) {
      super();
      this.x = x;
      this.y = y;
      this.width = 220;
      this.height = 60;
      this.otherDirection = false;
      
      // Load every bar image.
      this.loadImages(this.IMAGES);
      // The first shown image is full health.
      this.loadImage(this.IMAGES[5]);
    }
  
    /**
     * Chooses the image that matches the boss health.
     * @returns {number} Index of the boss-bar image.
     */
    resolveImageIndex() {
      if (this.percentage == 100) return 5;
      if (this.percentage >= 80) return 4;
      if (this.percentage >= 60) return 3;
      if (this.percentage >= 40) return 2;
      if (this.percentage >= 20) return 1;
      return 0;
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
  
    /**
     * Draws the boss bar through the base class.
     * @param {CanvasRenderingContext2D} ctx - Canvas drawing context.
     */
    draw(ctx) {
      super.draw(ctx);
    }
  }
  
  