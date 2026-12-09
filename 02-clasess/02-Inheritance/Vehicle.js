export class Vehicle {
  constructor(brand, model, speed = 0) {
    this.brand = brand;
    this.model = model;
    this.speed = speed; // nilai awal 0
  }

  // Menambah kecepatan (delta harus > 0)
  accelerate(delta) {
    if (typeof delta !== "number" || !(delta > 0)) {
      throw new RangeError("delta harus berupa angka > 0");
    }
    this.speed += delta;
  }

  // Mengurangi kecepatan (minimum 0, tidak boleh negatif)
  brake(delta) {
    if (typeof delta !== "number" || !(delta > 0)) {
      throw new RangeError("delta harus berupa angka > 0");
    }
    this.speed = Math.max(0, this.speed - delta);
  }

  info() {
    return `${this.brand} ${this.model} - Speed: ${this.speed} km/h`;
  }

  toJSON() {
    return {
      brand: this.brand,
      model: this.model,
      speed: this.speed,
    };
  }
}

export class ElectricCar extends Vehicle {
  #batteryLevel; // field privat, valid 0..100

  constructor(brand, model, batteryLevel = 100) {
    super(brand, model);
    if (
      typeof batteryLevel !== "number" ||
      batteryLevel < 0 ||
      batteryLevel > 100
    ) {
      throw new RangeError("batteryLevel harus berada di rentang 0..100");
    }
    this.#batteryLevel = batteryLevel;
  }

  // Menambah level baterai, maksimum 100
  charge(percent) {
    if (typeof percent !== "number" || !(percent > 0)) {
      throw new RangeError("percent harus berupa angka > 0");
    }
    this.#batteryLevel = Math.min(100, this.#batteryLevel + percent);
  }

  info() {
    return `${super.info()} | battery: ${this.#batteryLevel}%`;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      batteryLevel: this.#batteryLevel,
    };
  }
}
