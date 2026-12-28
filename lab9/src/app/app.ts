import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Sensor } from './sensor';

@Component({ selector: 'app-root', imports: [FormsModule], templateUrl: './app.html', styleUrl: './app.css' })
export class App {
  sensors = signal<Sensor[]>([
    { id: 1, name: 'Сенсор Центр', district: 'Галицький', noiseLevel: 72, status: 'active' },
    { id: 2, name: 'Сенсор Сихів', district: 'Сихівський', noiseLevel: 58, status: 'active' },
    { id: 3, name: 'Сенсор Левандівка', district: 'Залізничний', noiseLevel: 45, status: 'inactive' }
  ]);
  newName = '';
  newDistrict = '';
  newNoiseLevel: number | null = null;

  addSensor() {
    const name = this.newName.trim();
    const district = this.newDistrict.trim();
    const noiseLevel = this.newNoiseLevel;
    if (!name || !district || noiseLevel === null) return;
    this.sensors.update(list => [...list,
      { id: Math.max(0, ...list.map(s => s.id)) + 1, name, district, noiseLevel, status: 'active' }]);
    this.newName = this.newDistrict = '';
    this.newNoiseLevel = null;
  }
  deleteSensor(id: number) {
    this.sensors.update(list => list.filter(s => s.id !== id));
  }
  toggleStatus(id: number) {
    this.sensors.update(list => list.map(s =>
      s.id === id ? { ...s, status: s.status === 'active' ? 'inactive' : 'active' } : s));
  }
}
