class Level {
  enemies;
  clouds;
  backgroundObjects;
  coins;
  bottles;
  level_end_x = 3650;

  /**
   * Stores the enemies, scenery, coins, and bottles of one level.
   * @param {Array<Chicken|SmallChicken|Endboss>} enemies - Enemies in the level.
   * @param {Cloud[]} clouds - Clouds in the level.
   * @param {BackgroundObject[]} backgroundObjects - Background layers.
   * @param {Coin[]} coins - Coins that can be collected.
   * @param {Bottle[]} bottles - Bottles lying on the ground.
   */
  constructor(enemies, clouds, backgroundObjects, coins, bottles) {
    this.enemies = enemies;
    this.clouds = clouds;
    this.backgroundObjects = backgroundObjects;
    this.coins = coins;
    this.bottles = bottles;
  }
}
