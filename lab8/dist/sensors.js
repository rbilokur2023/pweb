"use strict";
// Замініть на адресу свого проєкту MockAPI
const API_URL = "https://YOUR_PROJECT.mockapi.io/api/v1/sensors";
async function loadSensors() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok)
            throw new Error(`HTTP error: ${response.status}`);
        const sensors = await response.json();
        renderSensors(sensors);
    }
    catch (error) {
        console.error("Не вдалося завантажити сенсори:", error);
        document.querySelector("#sensors").textContent = "Не вдалося завантажити дані.";
    }
}
function renderSensors(sensors) {
    const container = document.querySelector("#sensors");
    if (!container)
        return;
    container.innerHTML = "";
    sensors.forEach((sensor) => {
        const card = document.createElement("article");
        card.classList.add("sensor-card");
        card.innerHTML = `<h3>${sensor.name}</h3><p>Район: ${sensor.district}</p><p>Рівень шуму: ${sensor.noiseLevel} дБ</p><p>Статус: ${sensor.status}</p>`;
        container.append(card);
    });
}
loadSensors();
