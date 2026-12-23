// (a first sketch: plain houses on their plots)
import { road, DIRT } from './natak-road.js';
import { ride } from './natak-ride.js';
import { ROAD } from './util.js';
const SHOPS = [
  { id: 'edward', side: 1, w: 7.4, a: 'Edward Picture Palace', c: 'THE LIVING PICTURES', wall: 0xe8b060, up: 1, roof: 'F', bal: 'A', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'natak', side: -1, w: 7.4, a: 'Victoria Natak Mandali', c: 'TONIGHT AT NINE', wall: 0xb8603c, up: 2, roof: 'T', bal: 'B', gap: 3, wares() { }, emblem() { }, back: 'planks' },
  { id: 'hoarding', side: 1, w: 7.4, a: 'Baburao Painter', c: 'FACES, ANY SIZE', wall: 0x7a9a70, up: 1, roof: 'H', bal: 'C', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'costume', side: -1, w: 7.4, a: 'Mehrun & Daughters', c: 'COSTUMES', wall: 0xf0dcb4, up: 2, roof: 'Z', bal: 'A', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'tache', side: 1, w: 7.4, a: 'Popatlal', c: 'MOUSTACHES', wall: 0x3f8074, up: 1, roof: 'B', bal: 'B', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'magic', side: -1, w: 7.4, a: 'Professor Alvares', c: 'ILLUSIONS', wall: 0xd98a6c, up: 2, roof: 'F', bal: 'C', gap: 3, wares() { }, emblem() { }, back: 'planks' },
  { id: 'rockets', side: 1, w: 7.4, a: 'Noor Fireworks', c: '', wall: 0x7c98b4, up: 1, roof: 'T', bal: 'A', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'drums', side: -1, w: 7.4, a: 'Ustad Bashir', c: 'DRUMS', wall: 0xc88a50, up: 2, roof: 'H', bal: 'B', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'circus', side: 1, w: 7.4, a: 'Great Damoo Circus', c: '', wall: 0xe8b060, up: 1, roof: 'Z', bal: 'C', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'akhara', side: -1, w: 7.4, a: 'Talim Khana', c: '', wall: 0xb8603c, up: 2, roof: 'B', bal: 'A', gap: 3, wares() { }, emblem() { }, back: 'planks' },
  { id: 'bakery', side: 1, w: 7.4, a: 'Yazdan Bakery', c: '', wall: 0x7a9a70, up: 1, roof: 'F', bal: 'B', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'harmonium', side: -1, w: 7.4, a: 'Pandit Harmoniums', c: '', wall: 0xf0dcb4, up: 2, roof: 'T', bal: 'C', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'teeth', side: 1, w: 7.4, a: 'Dr. Chen', c: 'TEETH', wall: 0x3f8074, up: 1, roof: 'H', bal: 'A', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'peep', side: -1, w: 7.4, a: 'Bioscope', c: '', wall: 0xd98a6c, up: 2, roof: 'Z', bal: 'B', gap: 3, wares() { }, emblem() { }, back: 'planks' },
];
export default { id: 'second', shops: SHOPS, box: [-196, -10, -4, -194], ground: { dirt: DIRT }, *build(k) { yield* road(k); }, life(ctx) { return ride(ctx); } };
