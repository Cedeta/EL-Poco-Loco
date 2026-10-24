class Chicken extends MovableObject {
  y = 366;
  width = 55;
  height = 60;
  offset = {
    top: 5,
    bottom: 5,
    left: 5,
    right: 5,
  };
  isDead = false;
  deathTime = 0;
  walking_sound = new Audio("./audio/chicken-footstep.wav");
  death_sound = new Audio("./audio/chicken-death.flac");

  IMAGES_WALKING = [
    "./assets/img/3_enemies_chicken/chicken_normal/1_walk/1_w.png",
    "./assets/img/3_enemies_chicken/chicken_normal/1_walk/2_w.png",
    "./assets/img/3_enemies_chicken/chicken_normal/1_walk/3_w.png",
  ];

  IMAGES_DEAD = [
    "./assets/img/3_enemies_chicken/chicken_normal/2_dead/dead.png",
  ];

  constructor() {
    super().loadImage(
      "./assets/img/3_enemies_chicken/chicken_normal/1_walk/1_w.png"
    );
    this.loadImages(this.IMAGES_WALKING);
    this.loadImages(this.IMAGES_DEAD);
    this.prepareChicken();
    this.animate();
  }

  /**
   * Sets the start position, speed, and the quiet step and death sounds.
   */
  prepareChicken() {
    this.x = 950 + Math.random() * 2500;
    this.speed = 0.25 + Math.random() * 0.65;
    this.walking_sound.volume = 0.2;
    this.walking_sound.loop = true;
    this.death_sound.volume = 0.2;
  }

  /**
   * Ends the chicken once and plays the death sound.
   */
  die() {
    if (this.isDead) return;
    stopSound(this.walking_sound);
    this.isDead = true;
    this.deathTime = new Date().getTime();
    this.speed = 0;
    this.showDeadFrame();
    this.death_sound.volume = 0.2;
    playSound(this.death_sound);
  }

  /**
   * Shows the last death image.
   */
  showDeadFrame() {
    const frame = this.IMAGES_DEAD[this.IMAGES_DEAD.length - 1];
    this.img = this.imageCache[frame];
  }

  /**
   * Keeps walking, or stops the steps on pause, game over, and death.
   */
  updateWalk() {
    if (this.isMovementBlocked() || this.isDead) {
      stopSound(this.walking_sound);
      return;
    }
    this.moveLeft();
    this.playWalkingSound();
  }

  /**
   * Reports whether pause or game over blocks movement and steps.
   * @returns {boolean} True when the chicken must stand still.
   */
  isMovementBlocked() {
    return Boolean(this.world && (this.world.paused || this.world.gameOver));
  }

  /**
   * Plays quiet steps in a loop without restarting them on every frame.
   */
  playWalkingSound() {
    const audio = this.walking_sound;
    audio.volume = 0.2;
    audio.loop = true;
    if (!audio.paused) return;
    playSound(audio, false);
  }

  /**
   * Lets the chicken walk and cycle its walk images.
   */
  animate() {
    trackInterval(() => this.updateWalk(), 1000 / 60);
    
    trackInterval(() => {
      if (this.world && this.world.paused) return;
      if (!this.isDead) this.playAnimation(this.IMAGES_WALKING);
    }, 280);
  }
}