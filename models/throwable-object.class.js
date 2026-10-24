class ThrowableObject extends MovableObject {
    width = 60;
    height = 60;
  
    IMAGES = [
      "./assets/img/6_salsa_bottle/1_salsa_bottle_on_ground.png",
      "./assets/img/6_salsa_bottle/2_salsa_bottle_on_ground.png",
    ];
  
    /**
     * Places the thrown bottle and starts its flight.
     * @param {number} x - Horizontal start.
     * @param {number} y - Vertical start.
     * @param {boolean} otherDirection - True throws to the left.
     */
    constructor(x, y, otherDirection) {
      super().loadImage("./assets/img/6_salsa_bottle/1_salsa_bottle_on_ground.png");
      this.loadImages(this.IMAGES);
  
      this.x = x;
      this.y = y;
      this.otherDirection = otherDirection;
      this.speedY = 20;
      this.applyGravity();
      this.throw();
    }
  
    /**
     * Moves the bottle sideways and spins its image.
     */
    throw() {
      trackInterval(() => {
        if (this.otherDirection) {
          this.x -= 14;
        } else {
          this.x += 14;
        }
      }, 1000 / 25);
  
      trackInterval(() => {
        this.playAnimation(this.IMAGES);
      }, 120);
    }
  
    /**
     * Reports whether the bottle is still above the ground.
     * @returns {boolean} True while the bottle has not landed.
     */
    isAboveGround() {
      return this.y < 426 - this.height;
    }
  }