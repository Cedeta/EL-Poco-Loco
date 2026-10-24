class Character extends MovableObject {
  speed = 5;
  x = 0;
  // y = 193;
  y = 198;
  offset = {
    top: 100,
    bottom: 10,
    left: 35,
    right: 35,
  };
  long_standing = 0;
  deadAnimationCounter = 0;
  deadAnimationFinished = false;
  isSnoring = false;
  die_sound_played = false;
  jumpFrame = 0;
  jumpStartedAt = 0;
  jumpFallAt = 0;

  IMAGES_STANDING = [
    "./assets/img/2_character_pepe/1_idle/idle/I-2.png",
    "./assets/img/2_character_pepe/1_idle/idle/I-3.png",
    "./assets/img/2_character_pepe/1_idle/idle/I-4.png",
    "./assets/img/2_character_pepe/1_idle/idle/I-5.png",
    "./assets/img/2_character_pepe/1_idle/idle/I-6.png",
    "./assets/img/2_character_pepe/1_idle/idle/I-7.png",
    "./assets/img/2_character_pepe/1_idle/idle/I-8.png",
    "./assets/img/2_character_pepe/1_idle/idle/I-9.png",
  ];

  IMAGES_LONG_STANDING = [
    "./assets/img/2_character_pepe/1_idle/long_idle/I-11.png",
    "./assets/img/2_character_pepe/1_idle/long_idle/I-12.png",
    "./assets/img/2_character_pepe/1_idle/long_idle/I-13.png",
    "./assets/img/2_character_pepe/1_idle/long_idle/I-14.png",
    "./assets/img/2_character_pepe/1_idle/long_idle/I-15.png",
    "./assets/img/2_character_pepe/1_idle/long_idle/I-16.png",
    "./assets/img/2_character_pepe/1_idle/long_idle/I-17.png",
    "./assets/img/2_character_pepe/1_idle/long_idle/I-18.png",
    "./assets/img/2_character_pepe/1_idle/long_idle/I-19.png",
    "./assets/img/2_character_pepe/1_idle/long_idle/I-20.png",
  ];

  IMAGES_WALKING = [
    "./assets/img/2_character_pepe/2_walk/W-21.png",
    "./assets/img/2_character_pepe/2_walk/W-22.png",
    "./assets/img/2_character_pepe/2_walk/W-23.png",
    "./assets/img/2_character_pepe/2_walk/W-24.png",
    "./assets/img/2_character_pepe/2_walk/W-25.png",
    "./assets/img/2_character_pepe/2_walk/W-26.png",
  ];

  IMAGES_JUMPING = [
    "assets/img/2_character_pepe/3_jump/J-31.png",
    "assets/img/2_character_pepe/3_jump/J-32.png",
    "assets/img/2_character_pepe/3_jump/J-33.png",
    "assets/img/2_character_pepe/3_jump/J-34.png",
    "assets/img/2_character_pepe/3_jump/J-35.png",
    "assets/img/2_character_pepe/3_jump/J-36.png",
    "assets/img/2_character_pepe/3_jump/J-37.png",
    "assets/img/2_character_pepe/3_jump/J-38.png",
    "assets/img/2_character_pepe/3_jump/J-39.png",
  ];

  IMAGES_DEAD = [
    "./assets/img/2_character_pepe/5_dead/D-51.png",
    "./assets/img/2_character_pepe/5_dead/D-52.png",
    "./assets/img/2_character_pepe/5_dead/D-53.png",
    "./assets/img/2_character_pepe/5_dead/D-54.png",
    "./assets/img/2_character_pepe/5_dead/D-55.png",
    "./assets/img/2_character_pepe/5_dead/D-56.png",
    "./assets/img/2_character_pepe/5_dead/D-57.png",
  ];

  IMAGES_HURT = [
    "assets/img/2_character_pepe/4_hurt/H-41.png",
    "assets/img/2_character_pepe/4_hurt/H-42.png",
    "assets/img/2_character_pepe/4_hurt/H-43.png",
  ];

  world;

  // Sounds
  walking_sound = new Audio("./audio/footstep.wav");
  jump_sound = new Audio("./audio/jump.wav");
  idle_sound = new Audio("./audio/snoring.wav"); 
  hit_sound = new Audio("./audio/hit.wav");
  die_sound = new Audio("./audio/player-death.wav");

  constructor() {
    super().loadImage("./assets/img/2_character_pepe/2_walk/W-21.png");
    this.loadCharacterImages();
    this.prepareCharacterSounds();
    this.applyGravity();
    this.animate();
  }

  /**
   * Loads the image rows for walking, jumping, death, hurt, and idle.
   */
  loadCharacterImages() {
    this.loadImages(this.IMAGES_WALKING);
    this.loadImages(this.IMAGES_JUMPING);
    this.loadImages(this.IMAGES_DEAD);
    this.loadImages(this.IMAGES_HURT);
    this.loadImages(this.IMAGES_STANDING);
    this.loadImages(this.IMAGES_LONG_STANDING);
  }

  /**
   * Keeps snoring and footsteps quiet so they do not cover the other sounds.
   */
  prepareCharacterSounds() {
    this.idle_sound.volume = 0.15;
    this.walking_sound.volume = 0.2;
    this.walking_sound.loop = true;
  }

  /**
   * Starts movement, poses, and idle on separate loops so each one stays short.
   */
  animate() {
    trackInterval(() => this.moveTick(), 1000 / 60);
    trackInterval(() => this.poseTick(), 200);
    trackInterval(() => this.idleTick(), 200);
  }

  /**
   * Moves Pepe while he is alive and follows him with the camera.
   */
  moveTick() {
    if (this.world && this.world.paused) return this.stopSounds();
    if (this.world && this.world.gameOver) return this.stopSounds();
    if (!this.isDead()) this.handleMovement();
    this.syncJumpPose();
    this.world.camera_x = -this.x + 60;
  }

  /**
   * Chooses death, hurt, or walk. The jump pose is updated with the movement.
   */
  poseTick() {
    if (this.holdsPose()) return;
    if (this.isDead()) return this.playDeadPose();
    if (this.isHurt()) return this.playAnimation(this.IMAGES_HURT);
    if (this.isAboveGround()) return;
    this.playWalkPose();
  }

  /**
   * Keeps the jump image in step with the rise instead of the slow pose tick.
   */
  syncJumpPose() {
    if (this.holdsPose() || this.isDead() || this.isHurt()) return;
    if (!this.isAboveGround()) return;
    this.playJumpPose();
  }

  /**
   * Shows the current jump frame. Walking keeps its own image index.
   */
  playJumpPose() {
    const frame = this.currentJumpFrame();
    this.jumpFrame = frame;
    const path = this.IMAGES_JUMPING[frame];
    this.img = this.imageCache[path];
  }

  /**
   * Uses the early frames while rising and the later frames while falling.
   * @returns {number} Index in the jump image row.
   */
  currentJumpFrame() {
    if (this.speedY > 0) return this.risingJumpFrame();
    return this.fallingJumpFrame();
  }

  /**
   * Reaches the arms-up image while Pepe is still moving upward.
   * @returns {number} Index of the rising jump frame.
   */
  risingJumpFrame() {
    const elapsed = Date.now() - this.jumpStartedAt;
    if (elapsed < 40) return 0;
    if (elapsed < 80) return 1;
    if (elapsed < 120) return 2;
    return 3;
  }

  /**
   * Plays the remaining jump images once, then holds the last one.
   * @returns {number} Index of the falling jump frame.
   */
  fallingJumpFrame() {
    if (!this.jumpFallAt) this.jumpFallAt = Date.now();
    const elapsed = Date.now() - this.jumpFallAt;
    const last = this.IMAGES_JUMPING.length - 1;
    return Math.min(last, 4 + Math.floor(elapsed / 90));
  }

  /**
   * Stops the sounds while paused. After the game ends the last pose stays.
   * @returns {boolean} True when the current pose must not change.
   */
  holdsPose() {
    if (this.world && this.world.paused) {
      this.stopSounds();
      return true;
    }
    return Boolean(this.world && this.world.gameOver);
  }

  /**
   * Plays the death sound once and then the death images through the last frame.
   */
  playDeadPose() {
    this.playDieSound();
    if (this.deadAnimationFinished) return;
    if (this.deadAnimationCounter < this.IMAGES_DEAD.length) return this.showNextDeadFrame();
    this.finishDeadPose();
  }

  /**
   * Plays Pepe's death sound only once.
   */
  playDieSound() {
    if (this.die_sound_played) return;
    playSound(this.die_sound);
    this.die_sound_played = true;
  }

  /**
   * Shows the next death image.
   */
  showNextDeadFrame() {
    const path = this.IMAGES_DEAD[this.deadAnimationCounter];
    this.img = this.imageCache[path];
    this.deadAnimationCounter++;
  }

  /**
   * Finishes the death images and opens the game-over screen.
   */
  finishDeadPose() {
    this.deadAnimationFinished = true;
    this.world.gameOver = true;
    if (typeof window.showGameOver === "function") window.showGameOver();
    const lastImage = this.IMAGES_DEAD[this.IMAGES_DEAD.length - 1];
    this.img = this.imageCache[lastImage];
  }

  /**
   * Plays the walk images only while left or right is held.
   */
  playWalkPose() {
    if (this.world.keyboard.RIGHT || this.world.keyboard.LEFT) {
      this.playAnimation(this.IMAGES_WALKING);
    }
  }

  /**
   * Counts the idle time and switches to snoring after three seconds.
   */
  idleTick() {
    if (this.holdsPose()) return;
    if (this.canIdle()) this.advanceIdle();
    else this.resetIdle();
  }

  /**
   * Reports whether Pepe is standing still on the ground.
   * @returns {boolean} True when idle may advance.
   */
  canIdle() {
    const grounded = !this.isDead() && !this.isHurt() && !this.isAboveGround();
    const still = !this.world.keyboard.RIGHT && !this.world.keyboard.LEFT;
    return grounded && still;
  }

  /**
   * Switches from the short idle animation to snoring after three seconds.
   */
  advanceIdle() {
    this.long_standing += 200;
    if (this.long_standing >= 3000) this.playLongIdle();
    else this.playAnimation(this.IMAGES_STANDING);
  }

  /**
   * Starts the snore once and plays the long idle animation.
   */
  playLongIdle() {
    if (!this.isSnoring && window.soundEnabled !== false) {
      playSound(this.idle_sound);
      this.isSnoring = true;
    }
    this.playAnimation(this.IMAGES_LONG_STANDING);
  }


  /**
   * Removes energy and plays the hit or death sound once.
   */
  hit() {
    if (this.isDead()) return;
    if (this.isHurt()) return;
    super.hit();
    if (this.isDead()) {
      if (!this.die_sound_played) {
        playSound(this.die_sound);
        this.die_sound_played = true;
      }
      return;
    }
    playSound(this.hit_sound);
  }

  /**
   * Jumps and plays the jump sound exactly once.
   */
  jump() {
    this.speedY = 25;
    playSound(this.jump_sound);
  }

  /**
   * Moves Pepe and ties the walking sound to the ground.
   */
  handleMovement() {
    const movingRight = this.canMoveRight();
    const movingLeft = this.canMoveLeft();
    if (movingRight) this.moveGround(false);
    if (movingLeft) this.moveGround(true);
    if (this.world.keyboard.UP && !this.isAboveGround()) this.startJump();
    this.updateWalkingSound(movingRight || movingLeft);
  }

  /**
   * Reports whether Pepe may walk right.
   * @returns {boolean} True while right is held and the level end is ahead.
   */
  canMoveRight() {
    return this.world.keyboard.RIGHT && this.x < this.world.level.level_end_x;
  }

  /**
   * Reports whether Pepe may walk left.
   * @returns {boolean} True while left is held and Pepe is not at the start.
   */
  canMoveLeft() {
    return this.world.keyboard.LEFT && this.x > 0;
  }

  /**
   * Walks in one direction and stops the snore.
   * @param {boolean} toLeft - True walks left and mirrors the sprite.
   */
  moveGround(toLeft) {
    if (toLeft) this.moveLeft();
    else this.moveRight();
    this.otherDirection = toLeft;
    this.resetIdle();
  }

  /**
   * Starts one jump from the ground and rewinds the jump frames.
   */
  startJump() {
    this.jumpFrame = 0;
    this.jumpStartedAt = Date.now();
    this.jumpFallAt = 0;
    this.jump();
    this.resetIdle();
    this.playJumpPose();
  }

  /**
   * Plays footsteps only on the ground, as a loop.
   * In the air the walking sound would cover the jump.
   * @param {boolean} isMoving - True while left or right is moving Pepe.
   */
  updateWalkingSound(isMoving) {
    const inAir = this.isAboveGround() || this.speedY > 0;
    if (!isMoving || inAir) {
      stopSound(this.walking_sound);
      return;
    }
    const audio = this.walking_sound;
    audio.volume = 0.2;
    audio.loop = true;
    if (!audio.paused) return;
    playSound(audio, false);
  }

  /**
   * Stops the snore as soon as Pepe moves again.
   */
  resetIdle() {
    this.long_standing = 0;
    this.isSnoring = false;
    stopSound(this.idle_sound);
  }

  /**
   * Stops Pepe's clips so pause and mute do not leave them running.
   */
  stopSounds() {
    stopSound(this.walking_sound);
    stopSound(this.jump_sound);
    stopSound(this.idle_sound);
    stopSound(this.hit_sound);
    stopSound(this.die_sound);
    // Mute stops the clip. The flag must not block the next snore.
    this.isSnoring = false;
  }
}
