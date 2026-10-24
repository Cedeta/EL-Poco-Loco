class Cloud extends MovableObject {
  y = 15;
  height = 300;
  width = 500;

  constructor() {
    super().loadImage("./assets/img/5_background/layers/4_clouds/1.png");

    this.x = Math.random() * 500; // Random start from 0 up to 500.
    this.animate();
  }

  /**
   * Lets the cloud drift slowly to the left.
   */
  animate() {
    trackInterval(() => {
      this.moveLeft();
    }, 1000 / 60);
  }

}
