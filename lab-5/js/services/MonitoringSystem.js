import { NoiseSensor } from "../models/NoiseSensor.js";

/**
 * Система моніторингу: зберігає колекцію NoiseSensor (композиція)
 * і виконує пошук, фільтрацію та агрегацію.
 * НЕ відповідає за: правила класифікації (NoiseSensor.getStatus) і за DOM.
 */
export class MonitoringSystem {
  constructor() {
    this.sensors = [];
  }

  addSensor(sensor) {
    if (!(sensor instanceof NoiseSensor)) {
      throw new TypeError("Можна додавати лише об'єкти NoiseSensor");
    }
    if (this.sensors.some(item => item.id === sensor.id)) {
      throw new Error(`Датчик ${sensor.id} вже існує`);
    }
    this.sensors.push(sensor);
  }

  /** Якщо датчика немає — явно повертаємо null (а не undefined). */
  findSensorById(id) {
    return this.sensors.find(sensor => sensor.id === id) ?? null;
  }

  /** Повертає НОВИЙ масив (filter не змінює this.sensors). */
  getSensorsByDistrict(district) {
    return this.sensors.filter(sensor => sensor.district === district);
  }

  getDistricts() {
    return [...new Set(this.sensors.map(sensor => sensor.district))];
  }

  /** Умова класифікації не дублюється — використовується sensor.getStatus(). */
  getCriticalSensors() {
    return this.sensors.filter(sensor => sensor.getStatus() === "critical");
  }

  /** Для порожньої колекції повертає null (щоб не вийшло 0/0 = NaN). */
  getAverageNoiseLevel() {
    if (this.sensors.length === 0) {
      return null;
    }
    const total = this.sensors.reduce((sum, sensor) => sum + sensor.noiseLevel, 0);
    return total / this.sensors.length;
  }
}
