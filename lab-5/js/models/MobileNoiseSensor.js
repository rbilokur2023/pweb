import { LOW_BATTERY_LIMIT } from "../config.js";
import { NoiseSensor } from "./NoiseSensor.js";

/**
 * Мобільний датчик є РІЗНОВИДОМ NoiseSensor («є-відношення»):
 * все, що вміє звичайний датчик, він теж вміє, плюс має батарею.
 */
export class MobileNoiseSensor extends NoiseSensor {
  constructor(id, district, location, noiseLevel, batteryLevel) {
    super(id, district, location, noiseLevel); // до super() звертатися до this не можна
    this.batteryLevel = batteryLevel;
  }

  needsCharging() {
    return this.batteryLevel < LOW_BATTERY_LIMIT;
  }
}
