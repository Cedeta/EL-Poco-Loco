/**
 * Places coins at random positions in the level.
 * @param {number} count - How many coins to create.
 * @returns {Coin[]} The created coins.
 */
function createCoins(count) {
  const coins = [];
  for (let i = 0; i < count; i++) {
    const x = 200 + Math.random() * 3000;
    coins.push(new Coin(x));
  }
  return coins;
}

/**
 * Places bottles at random positions in the level.
 * @param {number} count - How many bottles to create.
 * @returns {Bottle[]} The created bottles.
 */
function createBottles(count) {
  const bottles = [];
  for (let i = 0; i < count; i++) {
    const x = 200 + Math.random() * 3000;
    bottles.push(new Bottle(x));
  }
  return bottles;
}

/**
 * Builds level 1 with the same enemies, clouds, and backgrounds.
 * @returns {Level} The first level.
 */
function createLevel1() {
  return new Level(
    createEnemies(),
    [new Cloud()],
    createBackgrounds(),
    createCoins(15),
    createBottles(10)
  );
}

/**
 * Returns the five chickens, five chicks, and the end boss.
 * @returns {Array<Chicken|SmallChicken|Endboss>} Enemies for level 1.
 */
function createEnemies() {
  return createChickens().concat(createSmallChickens(), [new Endboss()]);
}

/**
 * Returns the five normal chickens.
 * @returns {Chicken[]} Five chickens.
 */
function createChickens() {
  return [new Chicken(), new Chicken(), new Chicken(), new Chicken(), new Chicken()];
}

/**
 * Returns the five small chickens.
 * @returns {SmallChicken[]} Five chicks.
 */
function createSmallChickens() {
  return [
    new SmallChicken(),
    new SmallChicken(),
    new SmallChicken(),
    new SmallChicken(),
    new SmallChicken(),
  ];
}

/**
 * Places the backgrounds at the same positions as before.
 * @returns {BackgroundObject[]} Background layers for the level.
 */
function createBackgrounds() {
  const parts = [];
  for (let i = 0; i < 7; i++) {
    const variant = i % 2 === 0 ? 2 : 1;
    parts.push(...backgroundAt(-719 + 719 * i, variant));
  }
  return parts;
}

/**
 * Builds one background column. Even columns use image 2, odd columns image 1.
 * @param {number} x - Horizontal position of the column.
 * @param {number} variant - 1 or 2, selecting the layer image.
 * @returns {BackgroundObject[]} The four layers of one column.
 */
function backgroundAt(x, variant) {
  const layer = String(variant);
  return [
    new BackgroundObject("./assets/img/5_background/layers/air.png", x),
    new BackgroundObject(layerPath("3_third_layer", layer), x),
    new BackgroundObject(layerPath("2_second_layer", layer), x),
    new BackgroundObject(layerPath("1_first_layer", layer), x),
  ];
}

/**
 * Builds the path of one background layer.
 * @param {string} folder - Layer folder name.
 * @param {string} layer - Image number inside that folder.
 * @returns {string} Path of the layer image.
 */
function layerPath(folder, layer) {
  return "./assets/img/5_background/layers/" + folder + "/" + layer + ".png";
}

window.createLevel1 = createLevel1;
