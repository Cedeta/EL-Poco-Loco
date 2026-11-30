class ThrowableObject extends MovableObject {
  width = 60;
  height = 60;
  splashing = false;
  splashFrame = 0;

  IMAGES_ROTATION = [
    "./assets/img/6_salsa_bottle/bottle_rotation/1_bottle_rotation.png",
    "./assets/img/6_salsa_bottle/bottle_rotation/2_bottle_rotation.png",
    "./assets/img/6_salsa_bottle/bottle_rotation/3_bottle_rotation.png",
    "./assets/img/6_salsa_bottle/bottle_rotation/4_bottle_rotation.png",
  ];

  IMAGES_SPLASH = [
    "./assets/img/6_salsa_bottle/bottle_rotation/bottle_splash/1_bottle_splash.png",
    "./assets/img/6_salsa_bottle/bottle_rotation/bottle_splash/2_bottle_splash.png",
    "./assets/img/6_salsa_bottle/bottle_rotation/bottle_splash/3_bottle_splash.png",
    "./assets/img/6_salsa_bottle/bottle_rotation/bottle_splash/4_bottle_splash.png",
    "./assets/img/6_salsa_bottle/bottle_rotation/bottle_splash/5_bottle_splash.png",
    "./assets/img/6_salsa_bottle/bottle_rotation/bottle_splash/6_bottle_splash.png",
  ];

  /**
   * Places the thrown bottle and starts its flight.
   * @param {number} x - Horizontal start.
   * @param {number} y - Vertical start.
   * @param {boolean} otherDirection - True throws to the left.
   */
  constructor(x, y, otherDirection) {
    super().loadImage(this.IMAGES_ROTATION[0]);
    this.loadBottleImages();
    this.x = x;
    this.y = y;
    this.otherDirection = otherDirection;
    this.speedY = 20;
    this.applyGravity();
    this.throw();
  }

  /**
   * Loads the rotation and splash frames.
   */
  loadBottleImages() {
    this.loadImages(this.IMAGES_ROTATION);
    this.loadImages(this.IMAGES_SPLASH);
  }

  /**
   * Moves the bottle sideways and plays its current animation.
   */
  throw() {
    trackInterval(() => this.moveThrownBottle(), 1000 / 25);
    trackInterval(() => this.animateBottle(), 120);
  }

  /**
   * Slides the bottle until it breaks.
   */
  moveThrownBottle() {
    if (this.splashing) return;
    this.x += this.otherDirection ? -14 : 14;
  }

  /**
   * Spins the bottle in the air and plays the splash once it breaks.
   */
  animateBottle() {
    if (this.splashing) return this.playSplashFrame();
    this.playAnimation(this.IMAGES_ROTATION);
  }

  /**
   * Shows the next splash image once.
   */
  playSplashFrame() {
    if (this.splashFrame >= this.IMAGES_SPLASH.length) return;
    const path = this.IMAGES_SPLASH[this.splashFrame];
    this.img = this.imageCache[path];
    this.splashFrame++;
  }

  /**
   * Stops the flight and shows the first splash image.
   */
  startSplash() {
    if (this.splashing) return;
    this.splashing = true;
    this.speedY = 0;
    this.splashFrame = 0;
    this.playSplashFrame();
  }

  /**
   * Reports whether every splash image has been shown.
   * @returns {boolean} True after the last splash frame.
   */
  splashFinished() {
    return this.splashing && this.splashFrame >= this.IMAGES_SPLASH.length;
  }

  /**
   * Pulls the bottle down until it breaks.
   */
  applyGravity() {
    trackInterval(() => this.fall(), 1000 / 25);
  }

  /**
   * Applies one gravity step while the bottle is still flying.
   */
  fall() {
    if (this.splashing || this.resting()) return;
    this.y -= this.speedY;
    this.speedY -= this.acceleration;
  }

  /**
   * Reports whether the bottle has landed and is no longer rising.
   * @returns {boolean} True when gravity should stop.
   */
  resting() {
    return !this.isAboveGround() && this.speedY <= 0;
  }

  /**
   * Reports whether the bottle is still above the ground.
   * @returns {boolean} True while the bottle has not landed.
   */
  isAboveGround() {
    return this.y < 426 - this.height;
  }
}
