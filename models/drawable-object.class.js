class DrawableObject {
  img;
  imageCache = {};
  currentImage = 0;
  x = 5;
  height = 230;
  width = 130;
  offset = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  };

  /**
   * Loads the current image.
   * @param {string} path - Path of the image to show.
   */
  loadImage(path) {
    this.img = new Image();
    this.img.src = path;
  }

  /**
   * Draws the image and ignores errors while it is still loading.
   * @param {CanvasRenderingContext2D} ctx - Canvas drawing context.
   */
  draw(ctx) {
    if (!this.img) return;
    try {
      this.drawFrame(ctx);
    } catch (e) {
      // Ignore a draw error while the image is still loading.
    }
  }

  /**
   * Draws the image even when it has not finished loading.
   * @param {CanvasRenderingContext2D} ctx - Canvas drawing context.
   */
  drawFrame(ctx) {
    const ready = this.img.complete && this.img.naturalWidth > 0;
    if (ready || this.img.src) {
      ctx.drawImage(this.img, this.x, this.y || 0, this.width, this.height);
    }
  }

  /**
   * Loads an image row into the cache.
   * @param {string[]} arr - Image paths to cache.
   */
  loadImages(arr) {
    arr.forEach((path) => {
      let img = new Image();
      img.src = path;
      this.imageCache[path] = img;
    });
  }
}
