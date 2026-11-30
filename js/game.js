let canvas;
let world;
let keyboard = new Keyboard();
let pausedUI = false;
let impressumPausedGame = false;
let activeIntervals = [];
let animationFrameId = 0;
const SOUND_STORAGE_KEY = "soundEnabled";
window.soundEnabled = true;

/**
 * Remembers an interval so it can be stopped when the game ends.
 * @param {Function} callback - Function called on each tick.
 * @param {number} delay - Delay between ticks, in milliseconds.
 * @returns {number} Interval id stored for later cleanup.
 */
function trackInterval(callback, delay) {
  const id = setInterval(callback, delay);
  activeIntervals.push(id);
  return id;
}

/**
 * Remembers the next draw frame.
 * @param {number} id - Animation-frame id from requestAnimationFrame.
 */
function rememberFrame(id) {
  animationFrameId = id;
}

/**
 * Stops movement intervals and the draw loop after a win or a loss.
 */
function stopAllLoops() {
  activeIntervals.forEach((id) => clearInterval(id));
  activeIntervals = [];
  cancelAnimationFrame(animationFrameId);
  animationFrameId = 0;
}

/**
 * Ends the world: no movement, no collision, and no gameplay sounds.
 */
function endWorld() {
  if (!world) return;
  world.gameOver = true;
  world.character?.stopSounds();
  stopEnemyEnterSounds();
  stopWorldAudio();
  stopAllLoops();
}

/**
 * Loads the canvas and the last saved sound setting.
 */
function init() {
  canvas = document.getElementById("canvas");
  loadSoundSetting();
  applySoundIcon();
}

/**
 * Restores the mute setting from localStorage.
 */
function loadSoundSetting() {
  const stored = localStorage.getItem(SOUND_STORAGE_KEY);
  if (stored === "true" || stored === "false") {
    window.soundEnabled = stored === "true";
  }
}

/**
 * Stores the mute setting for the next page load.
 */
function saveSoundSetting() {
  localStorage.setItem(SOUND_STORAGE_KEY, String(window.soundEnabled));
}

/**
 * Shows on the existing button whether sound is on or off.
 */
function applySoundIcon() {
  const icon = document.getElementById("sound-toggle");
  if (!icon) return;
  icon.src = soundIconPath();
}

/**
 * Returns the icon that matches the current sound setting.
 * @returns {string} Path of the volume or mute icon.
 */
function soundIconPath() {
  if (window.soundEnabled) return "./assets/img/icons/volume.png";
  return "./assets/img/icons/volume-mute.png";
}

/**
 * Starts a clip only while sound is not muted.
 * @param {HTMLAudioElement} audio - Clip to play.
 * @param {boolean} [rewind=true] - True restarts the clip from the beginning.
 */
function playSound(audio, rewind = true) {
  if (!audio || window.soundEnabled === false) return;
  if (rewind) audio.currentTime = 0;
  audio.play().catch(() => {});
}

/**
 * Stops a clip and resets it so it does not keep playing.
 * @param {HTMLAudioElement} audio - Clip to stop.
 */
function stopSound(audio) {
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
}

/**
 * Stops running game sounds so mute takes effect immediately.
 */
function stopActiveSounds() {
  if (!world) return;
  world.character?.stopSounds();
  stopEnemyEnterSounds();
  stopSound(world.bossMusic);
  stopSound(world.backgroundMusic);
  stopSound(world.winSound);
  stopSound(world.loseSound);
  stopSound(world.breakSound);
  stopSound(world.coinSound);
  stopSound(world.bottlePickupSound);
}

/**
 * Stops running enemy clips so mute takes effect immediately.
 */
function stopEnemyEnterSounds() {
  const enemies = world?.level?.enemies || [];
  enemies.forEach((enemy) => stopEnemyClips(enemy));
}

/**
 * Stops the boss entrance, chicken steps, and death sound.
 * @param {MovableObject} enemy - Enemy whose clips are stopped.
 */
function stopEnemyClips(enemy) {
  stopSound(enemy.enter_sound);
  stopSound(enemy.walking_sound);
  stopSound(enemy.death_sound);
}

/**
 * Unlocks audio output without an audible snore.
 */
function unlockAudioOutput() {
  const audio = world?.character?.idle_sound;
  if (!audio || window.soundEnabled === false) return;
  const previousVolume = audio.volume;
  audio.volume = 0;
  audio.play().then(() => releaseUnlock(audio, previousVolume)).catch(() => {
    audio.volume = previousVolume;
  });
}

/**
 * Resets the unlocked clip and restores its volume.
 * @param {HTMLAudioElement} audio - Clip that was played silently.
 * @param {number} previousVolume - Volume before the silent unlock.
 */
function releaseUnlock(audio, previousVolume) {
  stopSound(audio);
  audio.volume = previousVolume;
}

/**
 * Starts a new world and hides the start screen.
 */
function startGame() {
  const overlay = document.getElementById("start-overlay");
  if (world) return;
  document.body.classList.add("game-started");
  requestTouchFullscreen();
  world = new World(canvas, keyboard);
  hideStartOverlay(overlay);
  unlockAudioOutput();
}

/**
 * Opens fullscreen for the playfield on touch devices.
 */
function requestTouchFullscreen() {
  const container = document.getElementById("game-container");
  const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches;
  if (isTouch && container && !document.fullscreenElement) {
    container.requestFullscreen?.().catch(() => {});
  }
}

/**
 * Hides the start screen shortly after the game starts.
 * @param {HTMLElement|null} overlay - Start-screen element.
 */
function hideStartOverlay(overlay) {
  setTimeout(() => {
    if (overlay) overlay.style.display = "none";
  }, 50);
}

/**
 * Stops the music of the running world before it is replaced or left.
 */
function stopWorldAudio() {
  if (!world) return;
  stopSound(world.backgroundMusic);
  stopSound(world.bossMusic);
}

/**
 * Shows the game-over screen and plays the lose sound once.
 */
function showGameOver() {
  const overlay = document.getElementById("gameover-overlay");
  if (overlay) overlay.style.display = "flex";
  playLoseOnce();
  endWorld();
}

/**
 * Plays the lose sound once. Stopping the world does not cut it off.
 */
function playLoseOnce() {
  if (!world || world.loseSoundPlayed) return;
  world.loseSoundPlayed = true;
  playSound(world.loseSound);
}

/**
 * Returns from game over to the start screen and stops the world.
 */
function backToMenu() {
  const gameover = document.getElementById("gameover-overlay");
  const start = document.getElementById("start-overlay");
  if (gameover) gameover.style.display = "none";
  if (start) start.style.display = "flex";
  hidePauseOverlay();
  pausedUI = false;
  impressumPausedGame = false;
  document.body.classList.remove("game-started");
  stopSound(world?.loseSound);
  stopWorldAudio();
  stopAllLoops();
  world = null;
}

/**
 * Starts a new world after a loss.
 */
function restartGame() {
  const gameover = document.getElementById("gameover-overlay");
  const start = document.getElementById("start-overlay");
  if (gameover) gameover.style.display = "none";
  if (start) start.style.display = "none";

  stopSound(world?.loseSound);
  stopWorldAudio();
  stopAllLoops();
  world = new World(canvas, keyboard);
}

/**
 * Shows the win screen and stops the world.
 */
function showWin() {
  const win = document.getElementById("win-overlay");
  const gameover = document.getElementById("gameover-overlay");
  if (gameover) gameover.style.display = "none";
  if (win) win.style.display = "flex";
  endWorld();
}

/**
 * Returns from a win to the start screen.
 */
function backToMenuFromWin() {
  const win = document.getElementById("win-overlay");
  const start = document.getElementById("start-overlay");
  if (win) win.style.display = "none";
  if (start) start.style.display = "flex";
  document.body.classList.remove("game-started");
  stopWorldAudio();
  stopAllLoops();
  world = null;
}

/**
 * Starts a new world after a win.
 */
function restartGameFromWin() {
  const win = document.getElementById("win-overlay");
  const start = document.getElementById("start-overlay");
  if (win) win.style.display = "none";
  if (start) start.style.display = "none";
  stopWorldAudio();
  stopAllLoops();
  world = new World(canvas, keyboard);
}

/**
 * Toggles the existing sound setting and saves it.
 * Muting stops running clips immediately.
 */
function toggleSound() {
  window.soundEnabled = !window.soundEnabled;
  saveSoundSetting();
  applySoundIcon();
  if (!window.soundEnabled) stopActiveSounds();
  else resumeGameMusic();
}

/**
 * Resumes the background and boss music after sound is turned on.
 */
function resumeGameMusic() {
  world?.resumeBackgroundMusic();
  world?.resumeBossMusic();
}

/**
 * Toggles fullscreen for the playfield.
 */
function toggleFullscreen() {
  const container = document.getElementById("game-container");
  if (!container) return;

  if (document.fullscreenElement) {
    document.exitFullscreen?.().catch?.(() => {});
  } else {
    container.requestFullscreen?.().catch(() => {});
  }
}

/**
 * Leaves fullscreen when a touch device is held upright.
 */
function exitFullscreenOnPortrait() {
  const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches;
  if (!isTouch) return;
  const isPortrait = window.innerHeight > window.innerWidth;
  if (isPortrait && document.fullscreenElement) {
    document.exitFullscreen?.().catch?.(() => {});
  }
}
window.addEventListener("orientationchange", exitFullscreenOnPortrait);
window.addEventListener("resize", exitFullscreenOnPortrait);


/**
 * Shows the pause window.
 */
function showPauseOverlay() {
  const o = document.getElementById("pause-overlay");
  if (o) o.style.display = "flex";
}

/**
 * Hides the pause window.
 */
function hidePauseOverlay() {
  const o = document.getElementById("pause-overlay");
  if (o) o.style.display = "none";
}

/**
 * Pauses or resumes the game and shows the matching window.
 */
function togglePauseUI() {
  if (!world) return;
  if (world.gameOver) return;

  pausedUI = !pausedUI;
  if (world && typeof world.togglePause === "function") {
    world.togglePause();
  }
  if (pausedUI) showPauseOverlay();
  else hidePauseOverlay();
}

/**
 * Resumes the game when it is paused.
 */
function resumeGame() {
  if (pausedUI) togglePauseUI();
}

/**
 * Opens the control help.
 */
function openHowto() {
  const o = document.getElementById("howto-overlay");
  if (o) o.style.display = "flex";
}

/**
 * Closes the control help.
 */
function closeHowto() {
  const o = document.getElementById("howto-overlay");
  if (o) o.style.display = "none";
}

/**
 * Opens the legal notice and pauses a running game.
 */
function openImpressum() {
  const overlay = document.getElementById("impressum-overlay");
  if (overlay) overlay.style.display = "flex";
  pauseForImpressum();
}

/**
 * Closes the legal notice and resumes a game paused by it.
 */
function closeImpressum() {
  const overlay = document.getElementById("impressum-overlay");
  if (overlay) overlay.style.display = "none";
  resumeAfterImpressum();
}

/**
 * Pauses the running game while the legal notice is open.
 */
function pauseForImpressum() {
  if (!world || world.gameOver || pausedUI) return;
  togglePauseUI();
  impressumPausedGame = pausedUI;
}

/**
 * Resumes the game when the legal notice was what paused it.
 */
function resumeAfterImpressum() {
  if (!impressumPausedGame) return;
  impressumPausedGame = false;
  resumeGame();
}

/**
 * Binds the mobile buttons to the existing keyboard state.
 */
function initTouchControls() {
  bindHold("dpad-left", "LEFT");
  bindHold("dpad-right", "RIGHT");
  bindTap("btn-throw", "SPACE", 250);
  bindTap("btn-jump", "UP", 150);
}

/**
 * Holds a key while the finger stays on the button.
 * @param {string} id - Id of the on-screen button.
 * @param {string} key - Keyboard flag to set, such as "LEFT".
 */
function bindHold(id, key) {
  const button = document.getElementById(id);
  if (!button) return;
  button.addEventListener("pointerdown", (event) => pressHold(button, event, key));
  button.addEventListener("pointerup", (event) => releaseHold(event, key));
  button.addEventListener("pointercancel", (event) => releaseHold(event, key));
  button.addEventListener("pointerleave", (event) => releaseHold(event, key));
}

/**
 * Sets the key and keeps the finger captured on the button.
 * @param {HTMLElement} button - Button that received the pointer.
 * @param {PointerEvent} event - Pointer event to capture.
 * @param {string} key - Keyboard flag to set.
 */
function pressHold(button, event, key) {
  event.preventDefault();
  button.setPointerCapture?.(event.pointerId);
  keyboard[key] = true;
}

/**
 * Releases the held key.
 * @param {PointerEvent} event - Pointer event that ended the hold.
 * @param {string} key - Keyboard flag to clear.
 */
function releaseHold(event, key) {
  event.preventDefault();
  keyboard[key] = false;
}

/**
 * Taps a key for a short, fixed time.
 * @param {string} id - Id of the on-screen button.
 * @param {string} key - Keyboard flag to pulse.
 * @param {number} duration - How long the key stays down, in milliseconds.
 */
function bindTap(id, key, duration) {
  const button = document.getElementById(id);
  if (!button) return;
  button.addEventListener("pointerdown", (event) => tapKey(event, key, duration));
}

/**
 * Sets the key briefly and releases it afterwards.
 * @param {PointerEvent} event - Pointer event that started the tap.
 * @param {string} key - Keyboard flag to pulse.
 * @param {number} duration - How long the key stays down, in milliseconds.
 */
function tapKey(event, key, duration) {
  event.preventDefault();
  keyboard[key] = true;
  setTimeout(() => {
    keyboard[key] = false;
  }, duration);
}
window.addEventListener("load", initTouchControls);

// Which key was pressed
window.addEventListener("keydown", (event) => {
  // Move right
  if (event.key === "ArrowRight") {
    keyboard.RIGHT = true;
  }

  // Move left
  if (event.key === "ArrowLeft") {
    keyboard.LEFT = true;
  }

  // Jump
  if (event.key === "ArrowUp") {
    keyboard.UP = true;
  }

  // One throw per new press. Key repeat must not arm another throw.
  if (event.code === "Space" && !event.repeat) {
    keyboard.SPACE = true;
  }

  // Pause
  if ((event.key === "p" || event.key === "P") && !event.repeat) {
    togglePauseUI();
  }
});



// When the key is released
window.addEventListener("keyup", (event) => {
  // Move right
  if (event.key === "ArrowRight") {
    keyboard.RIGHT = false;
  }

  // Move left
  if (event.key === "ArrowLeft") {
    keyboard.LEFT = false;
  }

  // Jump
  if (event.key === "ArrowUp") {
    keyboard.UP = false;
  }
});

/**
 * Publishes the functions called by the page buttons and by other scripts.
 */
function exposePageActions() {
  window.toggleFullscreen = toggleFullscreen;
  window.togglePauseUI = togglePauseUI;
  window.resumeGame = resumeGame;
  window.openHowto = openHowto;
  window.closeHowto = closeHowto;
  window.openImpressum = openImpressum;
  window.closeImpressum = closeImpressum;
  window.toggleSound = toggleSound;
  window.startGame = startGame;
  window.showGameOver = showGameOver;
  window.backToMenu = backToMenu;
  window.restartGame = restartGame;
  window.showWin = showWin;
  window.backToMenuFromWin = backToMenuFromWin;
  window.restartGameFromWin = restartGameFromWin;
}

exposePageActions();
