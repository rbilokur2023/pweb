// Лабораторна 8: дані з API на TypeScript

// !!! Замініть на адресу СВОГО проєкту MockAPI
const API_URL = "https://YOUR_PROJECT.mockapi.io/api/v1/sensors";

interface Sensor {
  id: string;
  name: string;
  district: string;
  noiseLevel: number;
  status: "active" | "inactive";
}

const statusEl = document.querySelector<HTMLParagraphElement>("#sensors-status");

function showStatus(text: string, isError = false): void {
  if (!statusEl) {
    return;
  }
  statusEl.textContent = text;
  statusEl.classList.toggle("sensor-status--error", isError);
}

function renderSensors(sensors: Sensor[]): void {
  const container = document.querySelector<HTMLDivElement>("#sensors");

  if (!container) {
    return;
  }

  container.replaceChildren();

  sensors.forEach((sensor) => {
    const card = document.createElement("article");
    card.className = `sensor-card sensor-card--${sensor.status}`;

    const header = document.createElement("div");
    header.className = "sensor-card__header";

    const title = document.createElement("h3");
    title.className = "sensor-card__id";
    title.textContent = sensor.name;

    const badge = document.createElement("span");
    badge.className = "sensor-card__badge";
    badge.textContent = sensor.status;
    header.append(title, badge);

    const district = document.createElement("p");
    district.className = "sensor-card__line sensor-card__line--district";
    district.textContent = `${sensor.district} район`;

    const level = document.createElement("p");
    level.className = "sensor-card__level";
    level.append("Рівень шуму:");
    const value = document.createElement("strong");
    value.className = "sensor-card__value";
    value.textContent = `${sensor.noiseLevel} дБ`;
    level.append(value);

    card.append(header, district, level);
    container.appendChild(card);
  });
}

async function loadSensors(): Promise<void> {
  if (API_URL.includes("YOUR_PROJECT")) {
    showStatus("Вкажіть у src/sensors.ts адресу свого MockAPI (API_URL) і виконайте npx tsc.", true);
    return;
  }

  showStatus("Завантаження...");

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Не вдалося завантажити сенсори");
    }

    const sensors: Sensor[] = await response.json();
    renderSensors(sensors);
    showStatus(sensors.length === 0 ? "Сенсорів поки немає." : "");
  } catch (error) {
    console.error("Помилка:", error);
    showStatus("Не вдалося завантажити дані.", true);
  }
}

loadSensors();
