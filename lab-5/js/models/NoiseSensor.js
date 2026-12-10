import { NOISE_LIMITS, NOISE_RANGE } from "../config.js";
import { NoiseMeasurement } from "./NoiseMeasurement.js";

/**
 * Датчик шуму: має власний стан (id, район, адреса, поточний рівень, історія)
 * і поведінку, що залежить лише від цього стану.
 * НЕ відповідає за: пошук серед усіх датчиків (MonitoringSystem) і за DOM (app.js).
 */
export class NoiseSensor {
  constructor(id, district, location, noiseLevel) {
    if (!NoiseSensor.isValidNoiseLevel(noiseLevel)) {
      throw new RangeError(`Некоректний рівень шуму для ${id}: ${noiseLevel}`);
    }
    this.id = id;
    this.district = district;
    this.location = location;
    this.noiseLevel = noiseLevel;
    this.measurements = []; // власний масив у кожного екземпляра
  }

  /** Статус визначається за централізованою конфігурацією NOISE_LIMITS. */
  getStatus() {
    if (this.noiseLevel <= NOISE_LIMITS.normalMax) {
      return "normal";
    }
    if (this.noiseLevel <= NOISE_LIMITS.warningMax) {
      return "warning";
    }
    return "critical";
  }

  /** Спочатку перевірка (через static), лише потім зміна стану. */
  updateNoiseLevel(value) {
    if (!NoiseSensor.isValidNoiseLevel(value)) {
      throw new RangeError(
        `Рівень шуму має бути числом від ${NOISE_RANGE.min} до ${NOISE_RANGE.max} dB`
      );
    }
    this.noiseLevel = value;
  }

  /** Композиція: датчик містить об'єкти NoiseMeasurement. */
  addMeasurement(measurement) {
    if (!(measurement instanceof NoiseMeasurement)) {
      throw new TypeError("Очікується об'єкт NoiseMeasurement");
    }
    if (!measurement.isValid()) {
      throw new RangeError("Некоректне вимірювання");
    }
    this.measurements.push(measurement);
    this.updateNoiseLevel(measurement.value); // поточний рівень = останнє вимірювання
  }

  /** Не потребує this конкретного датчика, тому static. */
  static isValidNoiseLevel(value) {
    return Number.isFinite(value) && value >= NOISE_RANGE.min && value <= NOISE_RANGE.max;
  }

  /** Фабрика: створює екземпляр зі звичайного об'єкта, перевіряючи поля. */
  static fromObject(data) {
    const required = ["id", "district", "location", "noiseLevel"];
    for (const field of required) {
      if (data[field] === undefined || data[field] === null) {
        throw new Error(`Відсутнє поле "${field}"`);
      }
    }
    return new NoiseSensor(data.id, data.district, data.location, data.noiseLevel);
  }
}
