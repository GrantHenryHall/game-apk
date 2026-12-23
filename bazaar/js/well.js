// (a first sketch: plain houses on their plots)
import { rails, posts } from './street.js';
import { ROAD } from './util.js';
const SHOPS = [
  { id: 'locks', side: 1, w: 7.4, a: 'Aligarh Locks', c: '', wall: 0xe8b060, up: 1, roof: 'F', bal: 'A', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'quilts', side: -1, w: 7.4, a: 'Rukmini Quilts', c: '', wall: 0xb8603c, up: 2, roof: 'T', bal: 'B', gap: 3, wares() { }, emblem() { }, back: 'planks' },
  { id: 'inlay', side: 1, w: 7.4, a: 'Surti Boxes', c: '', wall: 0x7a9a70, up: 1, roof: 'H', bal: 'C', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'gems', side: -1, w: 7.4, a: 'Panna Mistry', c: 'EMERALDS', wall: 0xf0dcb4, up: 2, roof: 'Z', bal: 'A', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'stars', side: 1, w: 7.4, a: 'Joshi', c: 'ASTROLOGER', wall: 0x3f8074, up: 1, roof: 'B', bal: 'B', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'letters', side: -1, w: 7.4, a: 'Letters Written', c: '', wall: 0xd98a6c, up: 2, roof: 'F', bal: 'C', gap: 3, wares() { }, emblem() { }, back: 'planks' },
  { id: 'school', side: 1, w: 7.4, a: "Girls' School", c: '', wall: 0x7c98b4, up: 1, roof: 'T', bal: 'A', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'things', side: -1, w: 7.4, a: 'Abdeali', c: 'OLD THINGS', wall: 0xc88a50, up: 2, roof: 'H', bal: 'B', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'clay', side: 1, w: 7.4, a: 'Soma', c: 'CLAY HORSES', wall: 0xe8b060, up: 1, roof: 'Z', bal: 'C', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'sweets', side: -1, w: 7.4, a: 'Motichur House', c: '', wall: 0xb8603c, up: 2, roof: 'B', bal: 'A', gap: 3, wares() { }, emblem() { }, back: 'planks' },
  { id: 'midwife', side: 1, w: 7.4, a: 'Moti-ma', c: 'MIDWIFE', wall: 0x7a9a70, up: 1, roof: 'F', bal: 'B', gap: 0, wares() { }, emblem() { }, back: 'planks' },
  { id: 'khadi', side: -1, w: 7.4, a: 'Swadeshi Cloth', c: '', wall: 0xf0dcb4, up: 2, roof: 'T', bal: 'C', gap: 0, wares() { }, emblem() { }, back: 'planks' },
];
export default { id: 'third', shops: SHOPS, box: [4, 88, -4, -196], *build(k) { rails(k, 28, ROAD.x1); posts(k, [8, 30, 46, 57, 67]); yield; } };
