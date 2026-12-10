"use strict";

/* ==========================================================================
   Акустична варта — Лабораторна робота №4
   Аналіз послідовності вимірювань шуму. Результат друкується в Console.
   Сторінка (DOM) цим скриптом НЕ змінюється.
   ========================================================================== */

// ---------- Вихідні дані (початковий масив не змінюється) ----------
const noiseLevels = [
  42, 55, 61, 78, 83, 67, 49, 72, 91, 58, 64, 76,
  53, 47, 88, 69, 74, 82, 95, 51, 71, -1, 85, 63,
  79, 39, 141, 86
];
const warningLevel = 70;
const criticalLevel = 85;
const minValidLevel = 30;
const maxValidLevel = 130;

/* --------------------------------------------------------------------------
   Експерименти зі scope/hoisting (6.4). Запускайте їх у Console, а в робочому
   файлі залишайте закоментованими:

   // 1) Function Declaration піднімається (hoisting) — виклик ДО оголошення працює:
   // console.log(findFirstCritical(noiseLevels, warningLevel, criticalLevel, minValidLevel, maxValidLevel));

   // 2) Function Expression у const: виклик ДО рядка з присвоєнням
   //    викличе ReferenceError (змінна в «тимчасовій мертвій зоні»):
   // console.log(countByCategory(noiseLevels, warningLevel, criticalLevel, minValidLevel, maxValidLevel));
   -------------------------------------------------------------------------- */


/* ==========================================================================
   1. ARROW FUNCTIONS (6.4, п. 6)
   ========================================================================== */

// Один параметр: дужки навколо нього опущено, implicit return
const statusLabel = value => `Рівень: ${value} dB`;

// Кілька параметрів: дужки обов'язкові
const isAbove = (value, threshold) => value > threshold;

// Форматування числа лише для показу (кома, 2 знаки); null -> "немає даних"
const formatNumber = value =>
  value === null ? "немає даних" : value.toFixed(2).replace(".", ",");


/* ==========================================================================
   2. БАЗОВА ПЕРЕВІРКА (використовується в усіх функціях — без дублювання)
   ========================================================================== */

/**
 * Коректне значення — скінченне число від min до max включно.
 * Функція лише повертає true/false і нічого не друкує.
 */
function isValidLevel(level, min, max) {
  return Number.isFinite(level) && level >= min && level <= max;
}


/* ==========================================================================
   3. ЦИКЛ for...of: середнє, мінімум, максимум (6.2, п. 1–2)
      (без filter / reduce / Math.min / Math.max)
   ========================================================================== */

function calculateAverage(data, min, max) {
  let sum = 0;
  let count = 0;

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue; // некоректне значення пропускаємо
    }
    sum += level;
    count++;
  }

  return count === 0 ? null : sum / count;
}

function findMinimum(data, min, max) {
  let result = null;

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    // початкове значення — перший коректний показник
    if (result === null || level < result) {
      result = level;
    }
  }

  return result;
}

function findMaximum(data, min, max) {
  let result = null;

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    if (result === null || level > result) {
      result = level;
    }
  }

  return result;
}


/* ==========================================================================
   4. FUNCTION EXPRESSION (const): підрахунок за категоріями (6.4, п. 5)
   ========================================================================== */

const countByCategory = function (data, warning, critical, min, max) {
  const counts = { total: data.length, valid: 0, invalid: 0, normal: 0, warning: 0, critical: 0 };

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      counts.invalid++;
      continue;
    }
    counts.valid++;

    if (isAbove(level, critical)) {
      counts.critical++;                 // level > criticalLevel
    } else if (isAbove(level, warning)) {
      counts.warning++;                  // warningLevel < level <= criticalLevel
    } else {
      counts.normal++;                   // level <= warningLevel
    }
  }

  return counts;
};

/**
 * Callback: функція counter приходить параметром і викликається синхронно.
 * При виклику counter передається БЕЗ дужок: summarize(data, countByCategory, ...)
 */
function summarize(data, counter, warning, critical, min, max) {
  const counts = counter(data, warning, critical, min, max);
  return {
    ...counts,
    exceedWarning: counts.warning + counts.critical, // перевищення warningLevel
    exceedCritical: counts.critical                  // перевищення criticalLevel
  };
}


/* ==========================================================================
   5. FUNCTION DECLARATION + for + break: перше критичне (6.2, п. 3; 6.4, п. 4)
   ========================================================================== */

function findFirstCritical(data, warning, critical, min, max) {
  let found = null;

  for (let i = 0; i < data.length; i++) {
    if (isValidLevel(data[i], min, max) && isAbove(data[i], critical)) {
      found = { level: data[i], position: i + 1 }; // позиція = індекс + 1
      break;                                       // зупиняємося на першому
    }
  }

  return found;
}


/* ==========================================================================
   6. while: момент відновлення (6.2, п. 4)
      Три коректні вимірювання <= warningLevel поспіль після першого критичного.
   ========================================================================== */

function findRecovery(data, firstCritical, warning, min, max) {
  if (firstCritical === null) {
    return null;
  }

  // position = index + 1, тому як індекс це вже ЕЛЕМЕНТ ПІСЛЯ критичного
  let index = firstCritical.position;
  let safeInRow = 0;

  while (index < data.length) {
    const level = data[index];

    if (isValidLevel(level, min, max) && !isAbove(level, warning)) {
      safeInRow++;
      if (safeInRow === 3) {
        return index + 1;     // позиція третього безпечного
      }
    } else {
      safeInRow = 0;          // серія перервана — відлік спочатку
    }

    index++;                  // без цього цикл був би нескінченним
  }

  return null;
}


/* ==========================================================================
   7. do...while: перше коректне вимірювання (6.2, п. 5)
      Для непорожнього масиву перше значення треба перевірити щонайменше
      один раз ДО перевірки умови повтору — тому do...while.
   ========================================================================== */

function findFirstValid(data, min, max) {
  if (data.length === 0) {
    return null;
  }

  let i = 0;
  do {
    if (isValidLevel(data[i], min, max)) {
      return { level: data[i], position: i + 1 };
    }
    i++;
  } while (i < data.length);

  return null;
}


/* ==========================================================================
   8. Некоректні записи для діагностики (цикл for з індексом)
   ========================================================================== */

function collectInvalid(data, min, max) {
  const invalid = [];

  for (let i = 0; i < data.length; i++) {
    if (!isValidLevel(data[i], min, max)) {
      invalid.push({ position: i + 1, level: data[i] });
    }
  }

  return invalid;
}


/* ==========================================================================
   9. Обчислення (повертає результат) і показ (друкує) — окремі обов'язки
   ========================================================================== */

function analyze(data, warning, critical, min, max) {
  const summary = summarize(data, countByCategory, warning, critical, min, max);
  const firstCritical = findFirstCritical(data, warning, critical, min, max);

  return {
    data,
    warning,
    critical,
    summary,
    average: calculateAverage(data, min, max),
    minimum: findMinimum(data, min, max),
    maximum: findMaximum(data, min, max),
    firstValid: findFirstValid(data, min, max),
    firstCritical,
    recovery: findRecovery(data, firstCritical, warning, min, max),
    invalid: collectInvalid(data, min, max)
  };
}

function buildConclusion(result) {
  const { summary, firstCritical, recovery } = result;

  if (summary.valid === 0) {
    return "коректних вимірювань немає, оцінити рівень шуму неможливо.";
  }
  if (firstCritical !== null) {
    const tail = recovery !== null
      ? `після першого з них відновлення настало на позиції ${recovery}.`
      : "після першого з них стійкого відновлення не виявлено.";
    return `зафіксовано критичних вимірювань: ${summary.critical}; ${tail}`;
  }
  if (summary.warning > 0) {
    return `критичних вимірювань немає, попереджень: ${summary.warning}.`;
  }
  return "перевищень порогових рівнів не зафіксовано.";
}

function printReport(result) {
  const { summary, firstCritical, recovery, invalid } = result;

  console.group("Акустична варта -- звіт моніторингу");

  console.log(`Пороги: попередження > ${result.warning} dB; критичний рівень > ${result.critical} dB`);
  console.log(`Усього вимірювань: ${summary.total}`);
  console.log(`Коректних: ${summary.valid}`);
  console.log(`Некоректних: ${summary.invalid}`);

  console.table([
    { "Категорія": "Без перевищення", "Кількість": summary.normal },
    { "Категорія": "Попередження", "Кількість": summary.warning },
    { "Категорія": "Критичні", "Кількість": summary.critical }
  ]);

  const unit = value => (value === null ? "немає даних" : `${value} dB`);
  console.log(`Середній рівень: ${result.average === null ? "немає даних" : formatNumber(result.average) + " dB"}`);
  console.log(`Мінімальний рівень: ${unit(result.minimum)}`);
  console.log(`Максимальний рівень: ${unit(result.maximum)}`);

  console.log(
    firstCritical === null
      ? "Перше критичне вимірювання: не знайдено"
      : `Перше критичне вимірювання: ${firstCritical.level} dB, позиція ${firstCritical.position}`
  );

  if (firstCritical !== null) {
    console.log(
      recovery === null
        ? "Відновлення -- три безпечні вимірювання поспіль: не знайдено"
        : `Відновлення -- три безпечні вимірювання поспіль: позиція ${recovery}`
    );
  }

  if (summary.exceedWarning > 0) {
    console.warn(`Поріг ${result.warning} dB перевищено у ${summary.exceedWarning} вимірюваннях.`);
  }

  if (invalid.length > 0) {
    const list = invalid.map(item => `позиція ${item.position} (${item.level} dB)`).join(", ");
    console.error(`Некоректні дані: ${list}.`); // діагностика вхідних даних, не збій програми
  }

  console.log(`Висновок: ${buildConclusion(result)}`);

  console.groupEnd();
}


/* ==========================================================================
   10. Додаткові тестові набори (6.2, п. 6) — основний масив не змінюється
   ========================================================================== */

function runTests() {
  const tests = [
    { name: "[] (порожній)", data: [] },
    { name: "[-1, 141] (лише некоректні)", data: [-1, 141] },
    { name: "[70, 85, 86] (межі порогів)", data: [70, 85, 86] },
    { name: "Серія безпечних перервана, потім відновлення", data: [90, 60, 65, 80, 60, 65, 70] }
  ];

  console.groupCollapsed("Тестові набори");
  for (const test of tests) {
    const r = analyze(test.data, warningLevel, criticalLevel, minValidLevel, maxValidLevel);
    console.log(
      `${test.name}: коректних ${r.summary.valid}, середнє ${formatNumber(r.average)}, ` +
      `min ${r.minimum}, max ${r.maximum}, перше коректне ${r.firstValid ? r.firstValid.position : null}, ` +
      `перше критичне ${r.firstCritical ? r.firstCritical.position : null}, відновлення ${r.recovery}`
    );
  }
  console.groupEnd();
}


/* ==========================================================================
   Запуск
   ========================================================================== */
printReport(analyze(noiseLevels, warningLevel, criticalLevel, minValidLevel, maxValidLevel));
runTests();
