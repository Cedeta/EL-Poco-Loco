class Endboss extends MovableObject {
  height = 350;
  width = 350;
  y = 95;
  x = 3950;
  speed = 25;
  activated = false;
  enterSoundPlayed = false;
  energy = 100;
  dead = false;
  deathTime = 0;
  dashMode = "walk";
  dashStartedAt = 0;
  dashFromX = 0;
  dashDirection = -1;
  invulnerableUntil = 0;
  revengeDash = false;
  deadFrame = 0;
  deadFrameShownAt = 0;
  deadHoldStartedAt = 0;
  hurtFrame = -1;
  hurtFrameShownAt = 0;

  enter_sound = new Audio("./audio/boss-enter.flac");
  target = null;

  IMAGES_WALKING = [
    "assets/img/4_enemie_boss_chicken/1_walk/G1.png",
    "assets/img/4_enemie_boss_chicken/1_walk/G2.png",
    "assets/img/4_enemie_boss_chicken/1_walk/G3.png",
    "assets/img/4_enemie_boss_chicken/1_walk/G4.png",
  ];

  IMAGES_ATTACK = [
    "assets/img/4_enemie_boss_chicken/3_attack/G13.png",
    "assets/img/4_enemie_boss_chicken/3_attack/G14.png",
    "assets/img/4_enemie_boss_chicken/3_attack/G15.png",
    "assets/img/4_enemie_boss_chicken/3_attack/G16.png",
    "assets/img/4_enemie_boss_chicken/3_attack/G17.png",
    "assets/img/4_enemie_boss_chicken/3_attack/G18.png",
    "assets/img/4_enemie_boss_chicken/3_attack/G19.png",
    "assets/img/4_enemie_boss_chicken/3_attack/G20.png",
  ];

  IMAGES_HURT = [
    "assets/img/4_enemie_boss_chicken/4_hurt/G21.png",
    "assets/img/4_enemie_boss_chicken/4_hurt/G22.png",
    "assets/img/4_enemie_boss_chicken/4_hurt/G23.png",
  ];

  IMAGES_DEAD = [
    "assets/img/4_enemie_boss_chicken/5_dead/G24.png",
    "assets/img/4_enemie_boss_chicken/5_dead/G25.png",
    "assets/img/4_enemie_boss_chicken/5_dead/G26.png",
  ];

  constructor() {
    super().loadImage(this.IMAGES_WALKING[0]);
    this.loadImages(this.IMAGES_WALKING);
    this.loadImages(this.IMAGES_ATTACK);
    this.loadImages(this.IMAGES_HURT);
    this.loadImages(this.IMAGES_DEAD);
    this.enter_sound.volume = 0.2;
    this.animate();
  }

  /**
   * Wakes the boss and plays the entrance sound once.
   * @param {Character} character - Pepe, stored as the boss target.
   */
  activate(character) {
    this.activated = true;
    this.target = character;
    if (!this.enterSoundPlayed) {
      this.enterSoundPlayed = true;
      playSound(this.enter_sound);
    }
  }

  /**
   * Applies one bottle hit, then makes the boss charge for two invulnerable seconds.
   */
  hitByBottle() {
    if (this.dead || this.isInvulnerable()) return;
    this.hit();
    if (this.finishIfDead()) return;
    this.beginHitReaction();
  }

  /**
   * Stops the fight when this hit was the last one.
   * @returns {boolean} True when the boss died on this hit.
   */
  finishIfDead() {
    if (!this.isDead()) return false;
    this.dead = true;
    this.deathTime = Date.now();
    this.dashMode = "walk";
    this.revengeDash = false;
    this.deadFrame = 0;
    this.deadFrameShownAt = Date.now();
    this.deadHoldStartedAt = 0;
    this.hurtFrame = -1;
    this.showDeadFrame();
    return true;
  }

  /**
   * Starts the two-second window and the charge toward Pepe.
   */
  beginHitReaction() {
    this.invulnerableUntil = Date.now() + 2000;
    this.startHurtPose();
    this.startRevengeDash();
  }

  /**
   * Shows the first hurt image for this hit.
   */
  startHurtPose() {
    this.hurtFrame = 0;
    this.hurtFrameShownAt = Date.now();
    this.showHurtFrame();
  }

  /**
   * Reports whether a new hit may still deal damage.
   * @returns {boolean} True while the invulnerable window is open.
   */
  isInvulnerable() {
    return Date.now() < this.invulnerableUntil;
  }

  /**
   * Dashes straight toward the spot where Pepe stood when the hit landed.
   */
  startRevengeDash() {
    if (!this.target) return;
    this.revengeDash = true;
    this.dashMode = "dash";
    this.dashStartedAt = Date.now();
    this.dashFromX = this.x;
    this.dashDirection = this.target.x >= this.x ? 1 : -1;
    this.otherDirection = this.dashDirection > 0;
  }

  /**
   * Separates movement from the sprite tick so the dash does not wait on the animation.
   */
  animate() {
    trackInterval(() => this.moveBoss(), 50);
    trackInterval(() => this.animateBoss(), 280);
  }

  /**
   * Moves the boss. A revenge dash keeps going through the hurt pause.
   */
  moveBoss() {
    if (!this.canMove()) return;
    if (this.dead) return this.stopDash();
    if (this.isHurt() && !this.revengeDash) return this.stopDash();
    if (this.dashMode === "walk") this.walkOrStart();
    else if (this.dashMode === "windup") this.stepWindup();
    else if (this.dashMode === "dash") this.stepDash();
    else this.stepRecover();
  }

  /**
   * Drops an active dash back to walking.
   */
  stopDash() {
    this.dashMode = "walk";
    this.revengeDash = false;
  }

  /**
   * Reports whether the boss may walk or attack.
   * @returns {boolean} False while paused, after the game ends, or before activation.
   */
  canMove() {
    const world = this.target?.world;
    if (world?.paused || world?.gameOver) return false;
    return this.activated && !!this.target;
  }

  /**
   * Switches the sprite for walking, attacking, being hit, or dying.
   */
  animateBoss() {
    const world = this.target?.world;
    if (world?.paused) return;
    if (world?.gameOver) return stopSound(this.enter_sound);
    if (this.dead) return this.playDeadPose();
    if (this.playHurtPose()) return;
    if (this.dashMode === "walk") return this.playAnimation(this.IMAGES_WALKING);
    this.playAnimation(this.IMAGES_ATTACK);
  }

  /**
   * Plays the three hurt images once, then lets the dash sprite continue.
   * @returns {boolean} True while a hurt image is still showing.
   */
  playHurtPose() {
    if (this.hurtFrame < 0) return false;
    this.advanceHurtFrame();
    if (this.hurtFrame < 0) return false;
    this.showHurtFrame();
    return true;
  }

  /**
   * Moves to the next hurt image after it has been visible for 280 ms.
   */
  advanceHurtFrame() {
    const last = this.IMAGES_HURT.length - 1;
    if (Date.now() - this.hurtFrameShownAt < 280) return;
    if (this.hurtFrame >= last) {
      this.hurtFrame = -1;
      return;
    }
    this.hurtFrame++;
    this.hurtFrameShownAt = Date.now();
  }

  /**
   * Shows the current hurt image without using the walk index.
   */
  showHurtFrame() {
    const path = this.IMAGES_HURT[this.hurtFrame];
    this.img = this.imageCache[path];
  }

  /**
   * Plays each death frame once, then holds the last one.
   */
  playDeadPose() {
    const last = this.IMAGES_DEAD.length - 1;
    const frameMs = 280;
    if (!this.deadFrameShownAt) this.deadFrameShownAt = Date.now();
    if (this.deadFrame < last && Date.now() - this.deadFrameShownAt >= frameMs) {
      this.deadFrame++;
      this.deadFrameShownAt = Date.now();
      if (this.deadFrame === last) this.deadHoldStartedAt = this.deadFrameShownAt;
    }
    this.showDeadFrame();
  }

  /**
   * Shows the current death frame without using the walk index.
   */
  showDeadFrame() {
    const last = this.IMAGES_DEAD.length - 1;
    const frame = Math.min(this.deadFrame, last);
    const path = this.IMAGES_DEAD[frame];
    this.img = this.imageCache[path];
  }

  /**
   * Reports when every death frame has been shown and the last one has settled.
   * @returns {boolean} True after the last frame has been visible for 700 ms.
   */
  deathPoseFinished() {
    if (!this.deadHoldStartedAt) return false;
    return Date.now() - this.deadHoldStartedAt >= 700;
  }

  /**
   * Walks toward Pepe or starts the windup when he is close enough.
   */
  walkOrStart() {
    if (Math.abs(this.x - this.target.x) < 320) return this.startWindup();
    this.stepTowardTarget(this.walkSpeed());
  }

  /**
   * Steps toward Pepe. Facing right mirrors the sprite.
   * @param {number} speed - Walk speed before the move-tick scale.
   */
  stepTowardTarget(speed) {
    const toRight = this.target.x > this.x;
    this.otherDirection = toRight;
    const step = speed * (50 / 280);
    this.x += toRight ? step : -step;
  }

  /**
   * Stands still so the coming dash can be read.
   */
  startWindup() {
    this.dashMode = "windup";
    this.dashStartedAt = Date.now();
    this.otherDirection = this.target.x > this.x;
  }

  /**
   * Starts the dash in the direction Pepe stands at the end of the windup.
   */
  stepWindup() {
    if (Date.now() - this.dashStartedAt < this.windupMs()) return;
    this.dashMode = "dash";
    this.dashStartedAt = Date.now();
    this.dashFromX = this.x;
    this.dashDirection = this.target.x >= this.x ? 1 : -1;
    this.otherDirection = this.dashDirection > 0;
  }

  /**
   * Moves straight ahead and does not follow Pepe during the dash.
   */
  stepDash() {
    const done = Math.min((Date.now() - this.dashStartedAt) / 450, 1);
    const distance = this.isEnraged() ? 240 : 180;
    this.x = this.dashFromX + this.dashDirection * distance * done;
    if (done < 1) return;
    this.dashMode = "recover";
    this.dashStartedAt = Date.now();
  }

  /**
   * Waits briefly after the dash before the boss walks again.
   */
  stepRecover() {
    if (Date.now() - this.dashStartedAt < 500) return;
    this.dashMode = "walk";
    this.revengeDash = false;
  }

  /**
   * Returns the walk speed. At 40 energy or below the boss walks faster.
   * @returns {number} 40 while enraged, otherwise 25.
   */
  walkSpeed() {
    if (this.isEnraged()) return 40;
    return 25;
  }

  /**
   * Returns the windup length. The second phase is shorter.
   * @returns {number} Windup in milliseconds.
   */
  windupMs() {
    if (this.isEnraged()) return 250;
    return 400;
  }

  /**
   * Reports the second phase after three hits.
   * @returns {boolean} True when energy is 40 or less.
   */
  isEnraged() {
    return this.energy <= 40;
  }
}
