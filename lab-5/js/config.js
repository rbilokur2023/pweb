// Єдине місце для бізнес-правил (числа 55 і 70 більше ніде не повторюються)

export const NOISE_LIMITS = Object.freeze({
  normalMax: 55,   // <= 55 dB включно — normal
  warningMax: 70   // > 55 і <= 70 dB включно — warning; > 70 — critical
});

// Фізично допустимий діапазон рівня шуму, dB
export const NOISE_RANGE = Object.freeze({
  min: 0,
  max: 200
});

// Для мобільного датчика: нижче цього заряду потрібна зарядка, %
export const LOW_BATTERY_LIMIT = 20;
