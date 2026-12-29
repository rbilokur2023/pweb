// Лабораторна 6: відображення та фільтрація сенсорів у DOM

const sensors = [
  { id: "NS-01", district: "Галицький",      location: "просп. Свободи, 14",    noiseLevel: 52, status: "normal" },
  { id: "NS-02", district: "Франківський",   location: "вул. Наукова, 8",       noiseLevel: 68, status: "warning" },
  { id: "NS-03", district: "Шевченківський", location: "просп. Чорновола, 21",  noiseLevel: 83, status: "critical" },
  { id: "NS-04", district: "Сихівський",     location: "вул. Зелена, 102",      noiseLevel: 49, status: "normal" },
  { id: "NS-05", district: "Личаківський",   location: "вул. Пасічна, 30",      noiseLevel: 71, status: "warning" },
  { id: "NS-06", district: "Залізничний",    location: "вул. Городоцька, 155",  noiseLevel: 86, status: "critical" }
];

// 1. Пошук елементів
const sensorList = document.querySelector(".sensor-list");
const districtFilter = document.querySelector("#district-filter");
const criticalFilter = document.querySelector("#critical-filter");

// 2. Допоміжна функція: рядок картки з іконкою (іконку малює CSS)
function createLine(className, text) {
  const line = document.createElement("p");
  line.className = `sensor-card__line ${className}`;
  line.textContent = text;
  return line;
}

// 3. Створення картки сенсора (textContent, а не innerHTML — безпечно для даних)
function createSensorCard(sensor) {
  const card = document.createElement("article");
  card.classList.add("sensor-card");
  card.classList.add(`sensor-card--${sensor.status}`);

  const header = document.createElement("div");
  header.className = "sensor-card__header";

  const title = document.createElement("h3");
  title.className = "sensor-card__id";
  title.textContent = sensor.id;

  const badge = document.createElement("span");
  badge.className = "sensor-card__badge";
  badge.textContent = sensor.status;

  header.append(title, badge);

  const district = createLine("sensor-card__line--district", `${sensor.district} район`);
  const location = createLine("sensor-card__line--location", sensor.location);

  const level = document.createElement("p");
  level.className = "sensor-card__level";
  level.append("Рівень шуму:");

  const value = document.createElement("strong");
  value.className = "sensor-card__value";
  value.textContent = `${sensor.noiseLevel} дБ`;
  level.append(value);

  card.append(header, district, location, level);
  return card;
}

// 4. Відображення масиву сенсорів
function renderSensors(sensorArray) {
  sensorList.replaceChildren(); // очищуємо контейнер перед повторним показом

  sensorArray.forEach((sensor) => {
    sensorList.append(createSensorCard(sensor));
  });
}

// 5. Фільтрація: обидва фільтри працюють разом
function applyFilters() {
  const selectedDistrict = districtFilter.value;
  const criticalOnly = criticalFilter.checked;

  const filteredSensors = sensors.filter((sensor) => {
    const matchesDistrict =
      selectedDistrict === "all" || sensor.district === selectedDistrict;
    const matchesStatus = !criticalOnly || sensor.status === "critical";

    return matchesDistrict && matchesStatus;
  });

  renderSensors(filteredSensors);
}

// 6. Події та перший показ
districtFilter.addEventListener("change", applyFilters);
criticalFilter.addEventListener("change", applyFilters);

renderSensors(sensors);
