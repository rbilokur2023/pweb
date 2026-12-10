import { NOISE_RANGE } from "../config.js";

/**
 * Одне вимірювання: значення і момент часу.
 * Не знає про датчик, у який буде додане (залежність лише в один бік).
 */
export class NoiseMeasurement {
  constructor(value, measuredAt = new Date()) {
    this.value = value;
    this.measuredAt = measuredAt;
  }

  isValid() {
    return (
      Number.isFinite(this.value) &&
      this.value >= NOISE_RANGE.min &&
      this.value <= NOISE_RANGE.max &&
      this.measuredAt instanceof Date &&
      !Number.isNaN(this.measuredAt.getTime())
    );
  }

  toString() {
    const time = this.measuredAt.toLocaleTimeString("uk-UA");
    return `${this.value} dB (${time})`;
  }
}
