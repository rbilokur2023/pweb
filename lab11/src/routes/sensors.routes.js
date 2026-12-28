import { Router } from 'express';
import sensors from '../data/sensors.js';

const router = Router();
let nextId = Math.max(0, ...sensors.map((s) => s.id)) + 1;
const text = (v) => typeof v === 'string' && v.trim() !== '';
const valid = (d) => d && text(d.name) && text(d.district) && Number.isFinite(d.noiseLevel) &&
  d.noiseLevel >= 0 && d.noiseLevel <= 120 && ['active', 'inactive'].includes(d.status);
const fields = ({ name, district, noiseLevel, status }) =>
  ({ name: name.trim(), district: district.trim(), noiseLevel, status });

router.get('/', (req, res) => {
  const { status, district } = req.query;
  res.json(sensors.filter((s) => (!status || s.status === status) && (!district || s.district === district)));
});
router.get('/stats', (req, res) => {
  const total = sensors.length;
  const active = sensors.filter((s) => s.status === 'active').length;
  const sum = sensors.reduce((a, s) => a + s.noiseLevel, 0);
  res.json({ total, active, inactive: total - active, averageNoiseLevel: total ? sum / total : 0 });
});
router.param('id', (req, res, next, value) => {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ message: 'Invalid sensor ID' });
  req.index = sensors.findIndex((s) => s.id === id);
  if (req.index === -1) return res.status(404).json({ message: 'Sensor not found' });
  next();
});
router.get('/:id', (req, res) => res.json(sensors[req.index]));
router.post('/', (req, res) => {
  if (!valid(req.body)) return res.status(400).json({ message: 'Invalid sensor data' });
  const sensor = { id: nextId++, ...fields(req.body) };
  sensors.push(sensor);
  res.status(201).json(sensor);
});
router.put('/:id', (req, res) => {
  if (!valid(req.body)) return res.status(400).json({ message: 'Invalid sensor data' });
  res.json(Object.assign(sensors[req.index], fields(req.body)));
});
router.delete('/:id', (req, res) => {
  sensors.splice(req.index, 1);
  res.status(204).end();
});
export default router;
