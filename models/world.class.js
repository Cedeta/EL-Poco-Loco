class World {
  character = new Character();
  level;

  canvas;
  ctx;
  keyboard;
  camera_x = 0;
  statusBar = new StatusBarHealth(20, 0);
  statusBarCoin = new StatusBarCoin(20, 45);
  statusBarBottle = new StatusBarBottle(20, 90);
  statusBarEndboss = new StatusBarEndboss(480, 0);

  collectedCoins = 0;
  collectedBottles = 0;

  maxCoins = 5;
  maxBottles = 5;

  throwableObjects = [];

  gameOver = false;
  paused = false;
  bossActivated = false;
  bossMusic = new Audio("./audio/final-boss-musik.wav");
  backgroundMusic = new Audio("./audio/bg-sound.mp3");

  winSoundPlayed = false;
  winSound = new Audio("./audio/win.wav");
  loseSoundPlayed = false;
  loseSound = new Audio("./audio/lose.wav");
  breakSound = new Audio("./audio/broken-glass.wav");
  coinSound = new Audio("./audio/coin-pickup.mp3");
  bottlePickupSound = new Audio("./audio/bottle-pickup.mp3");

  /**
   * Builds the level, starts drawing, and starts the collision loop.
   * @param {HTMLCanvasElement} canvas - Game canvas.
   * @param {Keyboard} keyboard - Shared key state.
   */
  constructor(canvas, keyboard) {
    this.ctx = canvas.getContext("2d");
    this.canvas = canvas;
    this.keyboard = keyboard;
    this.level = window.createLevel1();
    this.bossMusic.volume = 0.18;
    this.breakSound.volume = 0.3;
    this.coinSound.volume = 0.5;
    this.bottlePickupSound.volume = 0.5;
    this.loseSound.volume = 0.4;
    this.setWorld();
    this.draw();
    this.checkCollisions();
    this.checkThrowObjects();
    this.prepareBackgroundMusic();
  }

  /**
   * Starts the background music as a loop under the game sounds.
   */
  prepareBackgroundMusic() {
    this.backgroundMusic.loop = true;
    this.backgroundMusic.volume = 0.35;
    this.resumeBackgroundMusic();
  }

  /**
   * Resumes the background music, except during the boss, a pause, or after the game ends.
   */
  resumeBackgroundMusic() {
    if (this.paused || this.gameOver || this.bossActivated) return;
    playSound(this.backgroundMusic, false);
  }

  /**
   * Connects Pepe and the enemies to this world.
   */
  setWorld() {
    this.character.world = this;
    this.level.enemies.forEach((enemy) => {
      enemy.world = this;
    });
  }

  /**
   * Checks hits, collecting, and cleanup on a fixed tick.
   */
  checkCollisions() {
    trackInterval(() => this.runCollisions(), 1000 / 60);
  }

  /**
   * Resolves the stomp first, then coins, bottles, and dead enemies.
   */
  runCollisions() {
    if (this.gameOver || this.paused) return;
    this.resolveBossHit();
    this.resolveChickenHits();
    this.collectCoins();
    this.collectBottles();
    this.resolveThrownBottles();
    this.removeDeadEnemies();
  }

  /**
   * Collects touched coins. At five coins the rest of the level is cleared.
   */
  collectCoins() {
    if (this.coinBarFull()) return this.clearCoins();
    this.takeTouchedCoins();
    if (this.coinBarFull()) this.clearCoins();
  }

  /**
   * Reports whether the five bar steps are already filled.
   * @returns {boolean} True when five coins have been collected.
   */
  coinBarFull() {
    return this.collectedCoins >= this.maxCoins;
  }

  /**
   * Removes every remaining coin once the bar is full.
   */
  clearCoins() {
    this.collectedCoins = this.maxCoins;
    this.level.coins = [];
  }

  /**
   * Removes coins Pepe is touching, counts them, and plays one sound each.
   */
  takeTouchedCoins() {
    let picked = 0;
    this.level.coins = this.level.coins.filter((coin) => {
      if (!this.character.isColliding(coin)) return true;
      picked++;
      return false;
    });
    this.collectedCoins += picked;
    this.playPickup(this.coinSound, picked);
  }

  /**
   * Plays one short pickup clip per collected object without cutting the last one.
   * @param {HTMLAudioElement} audio - Pickup sound used as the template.
   * @param {number} times - How many clips to play.
   */
  playPickup(audio, times) {
    for (let i = 0; i < times; i++) {
      const clip = audio.cloneNode();
      clip.volume = audio.volume;
      playSound(clip);
    }
  }

  /**
   * Collects ground bottles while the bottle bar is not full.
   */
  collectBottles() {
    this.level.bottles = this.level.bottles.filter((bottle) => {
      return this.keepGroundBottle(bottle);
    });
  }

  /**
   * Leaves a ground bottle in place when Pepe does not take it.
   * @param {Bottle} bottle - Bottle lying in the level.
   * @returns {boolean} True when the bottle stays on the ground.
   */
  keepGroundBottle(bottle) {
    if (!this.character.isColliding(bottle)) return true;
    if (this.collectedBottles >= this.maxBottles) return true;
    this.collectedBottles++;
    this.playPickup(this.bottlePickupSound, 1);
    return false;
  }

  /**
   * Hits enemies with thrown bottles and removes those bottles afterwards.
   */
  resolveThrownBottles() {
    const bottlesToRemove = new Set();
    this.throwableObjects.forEach((bottle, bottleIndex) => {
      this.hitEnemiesWithBottle(bottle, bottleIndex, bottlesToRemove);
    });
    this.dropHitBottles(bottlesToRemove);
  }

  /**
   * Checks one bottle against every enemy. Enemies stay in the level.
   * @param {ThrowableObject} bottle - Bottle in flight.
   * @param {number} bottleIndex - Index in the thrown-bottle list.
   * @param {Set<number>} bottlesToRemove - Indexes removed after this tick.
   */
  hitEnemiesWithBottle(bottle, bottleIndex, bottlesToRemove) {
    this.level.enemies = this.level.enemies.filter((enemy) => {
      return this.bottleHitsEnemy(bottle, enemy, bottleIndex, bottlesToRemove);
    });
  }

  /**
   * Shatters the bottle once and applies the hit.
   * @param {ThrowableObject} bottle - Bottle in flight.
   * @param {MovableObject} enemy - Enemy the bottle may hit.
   * @param {number} bottleIndex - Index in the thrown-bottle list.
   * @param {Set<number>} bottlesToRemove - Indexes removed after this tick.
   * @returns {boolean} Always true, so the enemy stays in the level.
   */
  bottleHitsEnemy(bottle, enemy, bottleIndex, bottlesToRemove) {
    if (!bottle.isColliding(enemy)) return true;
    if (!bottlesToRemove.has(bottleIndex)) this.shatterBottle(bottle);
    bottlesToRemove.add(bottleIndex);
    this.applyBottleHit(enemy);
    return true;
  }

  /**
   * Kills a chicken or hits the boss, depending on the enemy.
   * @param {Chicken|SmallChicken|Endboss} enemy - Enemy touched by the bottle.
   */
  applyBottleHit(enemy) {
    const chicken = enemy instanceof Chicken || enemy instanceof SmallChicken;
    if (chicken && !enemy.isDead && typeof enemy.die === "function") enemy.die();
    if (enemy instanceof Endboss && typeof enemy.hitByBottle === "function") {
      enemy.hitByBottle();
    }
  }

  /**
   * Removes bottles that hit something on this tick.
   * @param {Set<number>} bottlesToRemove - Indexes removed after this tick.
   */
  dropHitBottles(bottlesToRemove) {
    this.throwableObjects = this.throwableObjects.filter((_, index) => {
      return !bottlesToRemove.has(index);
    });
  }

  /**
   * Removes dead chickens after 500 ms and the boss after 2500 ms.
   */
  removeDeadEnemies() {
    this.level.enemies = this.level.enemies.filter((enemy) => {
      return this.keepEnemy(enemy);
    });
  }

  /**
   * Keeps living enemies, and dead ones only for the short lie time.
   * @param {Chicken|SmallChicken|Endboss} enemy - Enemy in the level.
   * @returns {boolean} True when the enemy should stay in the level.
   */
  keepEnemy(enemy) {
    if (enemy instanceof Chicken && enemy.isDead) return this.diedWithin(enemy, 500);
    if (enemy instanceof SmallChicken && enemy.isDead) return this.diedWithin(enemy, 500);
    if (enemy instanceof Endboss && enemy.dead) return this.diedWithin(enemy, 2500);
    return true;
  }

  /**
   * Reports whether the death is still inside the lie time.
   * @param {Chicken|SmallChicken|Endboss} enemy - Dead enemy.
   * @param {number} limit - How long the corpse stays, in milliseconds.
   * @returns {boolean} True while the corpse is still inside that time.
   */
  diedWithin(enemy, limit) {
    const aliveTime = new Date().getTime() - (enemy.deathTime || 0);
    return aliveTime < limit;
  }

  /**
   * Damages Pepe when the boss touches him.
   */
  resolveBossHit() {
    const boss = this.level.enemies.find((enemy) => enemy instanceof Endboss);
    if (!boss || boss.dead || !this.character.isColliding(boss)) return;
    this.character.hit();
  }

  /**
   * Kills every affected chicken on a stomp, otherwise deals normal damage.
   */
  resolveChickenHits() {
    const colliding = this.livingChickens().filter((enemy) => {
      return this.character.isColliding(enemy);
    });
    if (!colliding.length) return;
    if (this.isStomping()) this.defeatStompGroup(colliding);
    else this.character.hit();
  }

  /**
   * Reports whether Pepe is falling onto a chicken from above.
   * @returns {boolean} True while Pepe is in the air and moving downward.
   */
  isStomping() {
    return this.character.speedY < 0 && this.character.isAboveGround();
  }

  /**
   * Returns the living normal and small chickens.
   * @returns {Array<Chicken|SmallChicken>} Chickens that are still alive.
   */
  livingChickens() {
    return this.level.enemies.filter((enemy) => this.isLivingChicken(enemy));
  }

  /**
   * Reports whether an enemy is a living chicken.
   * @param {MovableObject} enemy - Enemy in the level.
   * @returns {boolean} True for a living chicken or chick.
   */
  isLivingChicken(enemy) {
    const chicken = enemy instanceof Chicken || enemy instanceof SmallChicken;
    return chicken && !enemy.isDead;
  }

  /**
   * Kills the hit chicken and every directly overlapping neighbor.
   * @param {Array<Chicken|SmallChicken>} colliding - Chickens Pepe is touching.
   */
  defeatStompGroup(colliding) {
    this.stompGroup(colliding).forEach((enemy) => enemy.die());
    this.character.speedY = 15;
  }

  /**
   * Extends the hit chickens with overlapping neighbors.
   * @param {Array<Chicken|SmallChicken>} colliding - Chickens Pepe is touching.
   * @returns {Array<Chicken|SmallChicken>} The hit chickens plus their neighbors.
   */
  stompGroup(colliding) {
    const group = [...colliding];
    this.livingChickens().forEach((enemy) => this.addOverlap(group, enemy));
    return group;
  }

  /**
   * Adds a chicken to the group when it overlaps a hit chicken.
   * @param {Array<Chicken|SmallChicken>} group - Chickens already in the stomp.
   * @param {Chicken|SmallChicken} enemy - Chicken that may join the group.
   */
  addOverlap(group, enemy) {
    if (group.includes(enemy)) return;
    if (group.some((hit) => this.chickensOverlap(hit, enemy))) group.push(enemy);
  }

  /**
   * Reports whether two chickens touch or stand close beside each other.
   * @param {Chicken|SmallChicken} first - First chicken.
   * @param {Chicken|SmallChicken} second - Second chicken.
   * @returns {boolean} True when the chickens count as one stomp group.
   */
  chickensOverlap(first, second) {
    const left = Math.max(first.x, second.x);
    const right = Math.min(first.x + first.width, second.x + second.width);
    const closeInHeight = Math.abs(first.y - second.y) < 40;
    return left - right < 24 && closeInHeight;
  }

  /**
   * Plays the glass sound once when the bottle breaks.
   * @param {ThrowableObject} bottle - Thrown bottle that breaks.
   */
  shatterBottle(bottle) {
    if (bottle.broken) return;
    bottle.broken = true;
    playSound(this.breakSound);
  }

  /**
   * Checks landing and a new throw on a fixed tick.
   */
  checkThrowObjects() {
    trackInterval(() => this.runThrows(), 200);
  }

  /**
   * Removes landed bottles and throws a new one on space.
   */
  runThrows() {
    if (this.gameOver || this.paused) return;
    this.removeLandedBottles();
    this.throwBottle();
  }

  /**
   * Breaks bottles that touch the ground.
   */
  removeLandedBottles() {
    this.throwableObjects = this.throwableObjects.filter((bottle) => {
      if (bottle.isAboveGround()) return true;
      this.shatterBottle(bottle);
      return false;
    });
  }

  /**
   * Throws one bottle for a new press, then clears that press.
   */
  throwBottle() {
    if (!this.keyboard.SPACE) return;
    this.keyboard.SPACE = false;
    if (this.collectedBottles <= 0) return;
    const bottle = new ThrowableObject(
      this.character.x + 50,
      this.character.y + 100,
      this.character.otherDirection
    );
    this.throwableObjects.push(bottle);
    this.collectedBottles--;
  }

  /**
   * Activates the end boss and starts the existing boss sound.
   */
  activateBoss() {
    this.level.enemies.forEach((enemy) => {
      if (enemy instanceof Endboss) enemy.activate(this.character);
    });
    this.backgroundMusic.pause();
    playSound(this.bossMusic);
  }

  /**
   * Pauses the world and holds the boss sound without rewinding it.
   */
  togglePause() {
    this.paused = !this.paused;
    if (this.paused) {
      this.character?.stopSounds();
      this.bossMusic.pause();
      this.backgroundMusic.pause();
      return;
    }
    this.draw();
    this.resumeBossMusic();
    this.resumeBackgroundMusic();
  }

  /**
   * Resumes the boss sound while the fight is running and sound is on.
   */
  resumeBossMusic() {
    if (!this.bossActivated || this.paused || this.gameOver) return;
    playSound(this.bossMusic, false);
  }

  /**
   * Draws the background, bars, and actors, then schedules the next frame.
   */
  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawScenery();
    this.drawHud();
    this.drawActors();
    this.tryActivateBoss();
    this.scheduleNextFrame();
  }

  /**
   * Draws the background and clouds with the camera.
   */
  drawScenery() {
    this.ctx.translate(this.camera_x, 0);
    this.addObjectsToMap(this.level.backgroundObjects);
    this.addObjectsToMap(this.level.clouds);
    this.ctx.translate(-this.camera_x, 0);
  }

  /**
   * Draws the bars fixed to the screen, not with the camera.
   */
  drawHud() {
    this.drawStatus(this.statusBar, this.character.energy);
    this.drawStatus(this.statusBarCoin, this.coinPercent());
    this.drawStatus(this.statusBarBottle, this.bottlePercent());
    this.drawBossHud();
  }

  /**
   * Returns the coin-bar fill. Five collected coins fill it.
   * @returns {number} Fill from 0 to 100.
   */
  coinPercent() {
    if (this.maxCoins <= 0) return 0;
    return (this.collectedCoins / this.maxCoins) * 100;
  }

  /**
   * Returns the bottle-bar fill.
   * @returns {number} Fill from 0 to 100.
   */
  bottlePercent() {
    return (this.collectedBottles / this.maxBottles) * 100;
  }

  /**
   * Sets a bar and draws it when it is present.
   * @param {DrawableObject|undefined} bar - Status bar to draw.
   * @param {number} percentage - Fill passed to the bar.
   */
  drawStatus(bar, percentage) {
    if (!bar) return;
    bar.setPercentage(percentage);
    this.addToMap(bar);
  }

  /**
   * Plays the win and draws the boss bar.
   */
  drawBossHud() {
    const boss = this.level.enemies.find((enemy) => enemy instanceof Endboss);
    this.playWinOnce(boss);
    this.drawBossBar(boss);
  }

  /**
   * Plays the win once the boss death pose has been on screen.
   * @param {Endboss|undefined} boss - Boss found in the level.
   */
  playWinOnce(boss) {
    if (!this.canAnnounceWin(boss)) return;
    this.winSoundPlayed = true;
    stopSound(this.bossMusic);
    playSound(this.winSound);
    if (typeof window.showWin === "function") window.showWin();
  }

  /**
   * Waits until the boss is dead and the death frames have played.
   * @param {Endboss|undefined} boss - Boss found in the level.
   * @returns {boolean} True when the win screen may open.
   */
  canAnnounceWin(boss) {
    if (!this.bossActivated || !boss || !boss.dead || this.winSoundPlayed) return false;
    return boss.deathPoseFinished();
  }

  /**
   * Draws the boss bar only during the fight.
   * @param {Endboss|undefined} boss - Boss found in the level.
   */
  drawBossBar(boss) {
    if (!this.statusBarEndboss || !this.bossActivated || !boss || boss.dead) return;
    this.statusBarEndboss.setPercentage(boss.energy);
    this.addToMap(this.statusBarEndboss);
  }

  /**
   * Draws ground bottles behind Pepe and thrown bottles in front of him.
   */
  drawActors() {
    this.ctx.translate(this.camera_x, 0);
    this.addObjectsToMap(this.level.bottles);
    this.addToMap(this.character);
    this.addObjectsToMap(this.level.coins);
    this.addObjectsToMap(this.level.enemies);
    this.addObjectsToMap(this.throwableObjects);
    this.ctx.translate(-this.camera_x, 0);
  }

  /**
   * Starts the boss once, as soon as Pepe reaches the area.
   */
  tryActivateBoss() {
    if (this.bossActivated || this.character.x < 3300) return;
    this.bossActivated = true;
    this.activateBoss();
  }

  /**
   * Schedules the next frame, except after the game ends or during a pause.
   */
  scheduleNextFrame() {
    if (this.gameOver || this.paused) return;
    const self = this;
    rememberFrame(requestAnimationFrame(function () {
      self.draw();
    }));
  }

  /**
   * Draws a list of objects.
   * @param {DrawableObject[]} objects - Objects drawn in order.
   */
  addObjectsToMap(objects) {
    objects.forEach((object) => {
      this.addToMap(object);
    });
  }

  /**
   * Mirrors the image when facing right and draws it.
   * @param {DrawableObject} mo - Object to draw.
   */
  addToMap(mo) {
    if (mo.otherDirection) this.flipImage(mo);
    mo.draw(this.ctx);
    if (mo.otherDirection) this.flipImageBack(mo);
  }

  /**
   * Mirrors the drawing surface so the image faces right.
   * @param {DrawableObject} mo - Object whose position is mirrored.
   */
  flipImage(mo) {
    this.ctx.save();
    this.ctx.translate(mo.width, 0);
    this.ctx.scale(-1, 1);
    mo.x = mo.x * -1;
  }

  /**
   * Restores the mirror after drawing.
   * @param {DrawableObject} mo - Object whose position is restored.
   */
  flipImageBack(mo) {
    mo.x = mo.x * -1;
    this.ctx.restore();
  }
}
