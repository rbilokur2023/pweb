import { NoiseSensor } from "./models/NoiseSensor.js";
import { MobileNoiseSensor } from "./models/MobileNoiseSensor.js";
import { NoiseMeasurement } from "./models/NoiseMeasurement.js";
import { MonitoringSystem } from "./services/MonitoringSystem.js";

/* ==========================================================================
   1. Дані та створення об'єктів
   ========================================================================== */
const sensorsData = [
  { id: "NS-01", district: "Галицький", location: "просп. Свободи", noiseLevel: 58 },
  { id: "NS-02", district: "Франківський", location: "вул. Наукова", noiseLevel: 74 },
  { id: "NS-03", district: "Шевченківський", location: "просп. Чорновола", noiseLevel: 83 }
];

const system = new MonitoringSystem();

// map + static fromObject: перевірка полів і створення екземпляра в одному місці
sensorsData.map(NoiseSensor.fromObject).forEach(sensor => system.addSensor(sensor));

// Мобільний датчик — демонстрація extends/super()
system.addSensor(new MobileNoiseSensor("NS-04", "Личаківський", "вул. Стрийська (мобільний)", 49, 15));

/* ==========================================================================
   2. Представлення (DOM) — окремо від моделі
   ========================================================================== */
const STATUS_LABELS = { normal: "Норма", warning: "Попередження", critical: "Критичний" };
const BADGE_CLASSES = { normal: "badge--ok", warning: "badge--warning", critical: "badge--critical" };

const listEl = document.querySelector("#sensors-list");
const summaryEl = document.querySelector("#sensor-summary");
const districtEl = document.querySelector("#district-filter");
const criticalOnlyEl = document.querySelector("#critical-only");
const formEl = document.querySelector("#measure-form");
const sensorSelectEl = document.querySelector("#measure-sensor");
const valueEl = document.querySelector("#measure-value");
const messageEl = document.querySelector("#measure-message");

function createLine(className, text) {
  const p = document.createElement("p");
  p.className = className;
  p.textContent = text;
  return p;
}

function renderSensorCard(sensor) {
  const status = sensor.getStatus(); // правила 55/70 тут НЕ повторюються

  const card = document.createElement("article");
  card.className = `card sensor-card ${status}`; // normal | warning | critical

  const badge = document.createElement("span");
  badge.className = `badge ${BADGE_CLASSES[status]}`;
  badge.textContent = STATUS_LABELS[status];

  card.append(
    createLine("card__label", sensor.id),
    createLine("card__title", sensor.district),
    createLine("card__note", sensor.location),
    createLine("card__value card__value--lg", `${sensor.noiseLevel} dB`),
    badge,
    createLine("card__note", `Вимірювань у журналі: ${sensor.measurements.length}`)
  );

  if (sensor instanceof MobileNoiseSensor) {
    const text = `Заряд: ${sensor.batteryLevel}%` + (sensor.needsCharging() ? " — потрібна зарядка" : "");
    card.append(createLine("card__note", text));
  }

  return card;
}

function getVisibleSensors() {
  let sensors = districtEl.value === ""
    ? system.sensors
    : system.getSensorsByDistrict(districtEl.value);

  if (criticalOnlyEl.checked) {
    const criticalIds = system.getCriticalSensors().map(sensor => sensor.id);
    sensors = sensors.filter(sensor => criticalIds.includes(sensor.id));
  }
  return sensors;
}

function renderSummary() {
  const average = system.getAverageNoiseLevel();
  const averageText = average === null ? "немає даних" : `${average.toFixed(2).replace(".", ",")} dB`;
  summaryEl.textContent =
    `Датчиків: ${system.sensors.length} · Критичних: ${system.getCriticalSensors().length} · Середній рівень: ${averageText}`;
}

function renderAll() {
  const sensors = getVisibleSensors();
  listEl.replaceChildren(...sensors.map(renderSensorCard));
  if (sensors.length === 0) {
    listEl.append(createLine("card__note", "Датчиків за обраними умовами не знайдено."));
  }
  renderSummary();
}

function fillSelects() {
  const allOption = new Option("Усі райони", "");
  districtEl.replaceChildren(allOption, ...system.getDistricts().map(d => new Option(d, d)));
  sensorSelectEl.replaceChildren(
    ...system.sensors.map(s => new Option(`${s.id} — ${s.district}`, s.id))
  );
}

function showMessage(text, isError) {
  messageEl.textContent = text;
  messageEl.className = `measure-message ${isError ? "measure-message--error" : "measure-message--ok"}`;
}

/* ==========================================================================
   3. Події
   ========================================================================== */
districtEl.addEventListener("change", renderAll);
criticalOnlyEl.addEventListener("change", renderAll);

formEl.addEventListener("submit", event => {
  event.preventDefault();

  const sensor = system.findSensorById(sensorSelectEl.value);
  if (sensor === null) {
    showMessage("Датчик не знайдено.", true);
    return;
  }

  try {
    sensor.addMeasurement(new NoiseMeasurement(valueEl.valueAsNumber));
    showMessage(`${sensor.id}: додано вимірювання, статус — ${STATUS_LABELS[sensor.getStatus()]}.`, false);
    formEl.reset();
    renderAll(); // повторний рендеринг відображає новий стан
  } catch (error) {
    showMessage(error.message, true);
  }
});

/* ==========================================================================
   4. Консольні перевірки та експерименти
   ========================================================================== */
function runConsoleChecks() {
  console.group("Лабораторна 5 — перевірки");

  // Контрольні значення для трьох початкових сенсорів
  const control = new MonitoringSystem();
  sensorsData.map(NoiseSensor.fromObject).forEach(sensor => control.addSensor(sensor));
  const statuses = control.sensors.map(sensor => sensor.getStatus());
  console.assert(statuses.join() === "warning,critical,critical", "Статуси не збігаються з контрольними");
  console.log("Статуси NS-01..03:", statuses.join(", "));
  console.log("Середнє для трьох:", control.getAverageNoiseLevel().toFixed(2), "dB");

  // Екземпляри мають незалежний стан
  const a = new NoiseSensor("T-A", "Тест", "a", 40);
  const b = new NoiseSensor("T-B", "Тест", "b", 40);
  a.updateNoiseLevel(90);
  console.log("Зміна лише в A:", a.noiseLevel, b.noiseLevel);

  // prototype і власні властивості
  console.log("a.getStatus === b.getStatus:", a.getStatus === b.getStatus);             // true
  console.log('hasOwn(a, "noiseLevel"):', Object.hasOwn(a, "noiseLevel"));            // true
  console.log('hasOwn(a, "getStatus"):', Object.hasOwn(a, "getStatus"));              // false
  console.log("getStatus у prototype:", Object.hasOwn(NoiseSensor.prototype, "getStatus")); // true

  // Втрата this
  const detached = a.getStatus;
  try {
    detached();
  } catch (error) {
    console.log("Окремий виклик getStatus без об'єкта:", error.constructor.name);
  }

  // Порожня система
  console.log("Середнє для порожньої системи:", new MonitoringSystem().getAverageNoiseLevel());
  console.groupEnd();
}

/* ==========================================================================
   Запуск
   ========================================================================== */
fillSelects();
renderAll();
runConsoleChecks();

// Для експериментів у Console (модулі не створюють глобальних змінних)
window.acoustic = { system, NoiseSensor, MobileNoiseSensor, NoiseMeasurement, MonitoringSystem };
