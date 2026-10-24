class BackgroundObject extends MovableObject {
  width = 720;
  height = 480;
  /**
   * Places one background layer.
   * @param {string} imagePath - Path of the layer image.
   * @param {number} x - Horizontal position.
   */
  constructor(imagePath, x) {
    super().loadImage(imagePath);
    this.x = x;
    this.y = 480 - this.height; // Aligns the layer with the bottom of the canvas.
  }
}
