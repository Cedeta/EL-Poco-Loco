class MovableObject extends DrawableObject {
  speed = 0.15;
  otherDirection = false;
  speedY = 0;
  acceleration = 2.5;
  energy = 100;
  lastHit = 0;

  /**
   * Pulls the object down while it is in the air.
   */
  applyGravity() {
    trackInterval(() => {
      if (this.isAboveGround() || this.speedY > 0) {
        this.y -= this.speedY;
        this.speedY -= this.acceleration;
      }
    }, 1000 / 25);
  }

  /**
   * Reports whether the object is above Pepe's ground line.
   * @returns {boolean} True while the object is in the air.
   */
  isAboveGround() {
    return this.y < 198;
  }


  /**
   * Reports a touch through the offset hit box.
   * @param {DrawableObject} mo - Other object to test.
   * @returns {boolean} True when the hit boxes overlap.
   */
  isColliding(mo) {
    return (
      this.x + this.width - this.offset.right > mo.x + mo.offset.left &&
      this.y + this.height - this.offset.bottom > mo.y + mo.offset.top &&
      this.x + this.offset.left < mo.x + mo.width - mo.offset.right &&
      this.y + this.offset.top < mo.y + mo.height - mo.offset.bottom
    );
  }

  /**
   * Removes 20 energy and remembers when the hit landed.
   */
  hit() {
    this.energy -= 20;
    if (this.energy < 0) {
      this.energy = 0;
    } else {
      this.lastHit = new Date().getTime();
    }
  }

  /**
   * Reports whether the last hit was less than one second ago.
   * @returns {boolean} True during the hurt pause.
   */
  isHurt() {
    let timepassed = new Date().getTime() - this.lastHit; // Difference in milliseconds.
    timepassed = timepassed / 1000;
    return timepassed < 1;
  }

  /**
   * Reports whether no energy is left.
   * @returns {boolean} True when energy is 0.
   */
  isDead() {
    return this.energy == 0;
  }

  /**
   * Moves the object to the right.
   */
  moveRight() {
    this.x += this.speed;
  }

  /**
   * Moves the object to the left.
   */
  moveLeft() {
    this.x -= this.speed;
  }

  /**
   * Gives the object an upward jump impulse.
   */
  jump() {
    this.speedY = 25;
  }

  /**
   * Shows the next image in the row and then starts again at the beginning.
   * @param {string[]} images - Image paths for this animation.
   */
  playAnimation(images) {
    let i = this.currentImage % images.length; // Loops the image index back to the start.
    let path = images[i];
    this.img = this.imageCache[path];
    this.currentImage++;
  }
}
