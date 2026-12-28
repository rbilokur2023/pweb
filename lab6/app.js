const sensors = [
  { id: "NS-01", district: "Галицький", location: "просп. Свободи, 1", noiseLevel: 52, status: "normal" },
  { id: "NS-02", district: "Франківський", location: "вул. Наукова, 10", noiseLevel: 68, status: "warning" },
  { id: "NS-03", district: "Шевченківський", location: "просп. Чорновола, 20", noiseLevel: 83, status: "critical" },
  { id: "NS-04", district: "Галицький", location: "вул. Городоцька, 15", noiseLevel: 79, status: "critical" }
];
const sensorList = document.querySelector(".sensor-list");
const districtFilter = document.querySelector("#district-filter");
const criticalFilter = document.querySelector("#critical-filter");

function createSensorCard(s) {
  const card = document.createElement("article");
  card.classList.add("sensor-card", `sensor-card--${s.status}`);
  const title = document.createElement("h3");
  title.textContent = s.id;
  card.append(title);
  for (const text of [`Район: ${s.district}`, `Локація: ${s.location}`, `Рівень шуму: ${s.noiseLevel} дБ`, `Статус: ${s.status}`]) {
    const p = document.createElement("p");
    p.textContent = text;
    card.append(p);
  }
  return card;
}
function renderSensors(list) {
  sensorList.replaceChildren(...list.map(createSensorCard));
}
function applyFilters() {
  renderSensors(sensors.filter((s) =>
    (districtFilter.value === "all" || s.district === districtFilter.value) &&
    (!criticalFilter.checked || s.status === "critical")));
}
districtFilter.addEventListener("change", applyFilters);
criticalFilter.addEventListener("change", applyFilters);
renderSensors(sensors);
