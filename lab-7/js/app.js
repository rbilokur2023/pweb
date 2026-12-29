// Лабораторна 7: завантаження даних з MockAPI через fetch()

// !!! Замініть на адресу СВОГО проєкту MockAPI (Project -> Resources -> sensors)
const API_URL = "https://YOUR_PROJECT.mockapi.io/api/v1/sensors";

const container = document.querySelector("#sensors-list");
const statusEl = document.querySelector("#sensors-status");

function showStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle("sensor-status--error", isError);
}

// Відповідає ТІЛЬКИ за отримання даних
async function loadSensors() {
  if (API_URL.includes("YOUR_PROJECT")) {
    showStatus("Вкажіть у js/app.js адресу свого MockAPI (API_URL).", true);
    return;
  }

  showStatus("Завантаження...");

  try {
    const response = await fetch(API_URL);          // 1-й await: чекаємо HTTP-відповідь

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const sensors = await response.json();          // 2-й await: читаємо й розбираємо JSON
    renderSensors(sensors);
    showStatus(sensors.length === 0 ? "Сенсорів поки немає." : "");
  } catch (error) {
    console.error("Не вдалося завантажити сенсори:", error);
    container.replaceChildren();
    showStatus("Не вдалося завантажити дані.", true);
  }
}

// Відповідає ТІЛЬКИ за відображення (fetch тут немає)
function renderSensors(sensors) {
  container.replaceChildren();

  sensors.forEach((sensor) => {
    const card = document.createElement("article");
    card.classList.add("sensor-card", `sensor-card--${sensor.status}`);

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
    container.append(card);
  });
}

loadSensors();
