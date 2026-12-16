export type World = { id: string; name: string; kind: string; description: string; color: string; land: string; atmosphere: string; seed: number; water: number; clouds: number; glow: number; speed: number; rings: boolean; light: number };
export const worlds: World[] = [
  { id: 'elysium', name: 'Elysium', kind: 'MUNDO OCEÂNICO', description: 'Um horizonte que ainda não existe. Oceanos profundos, arquipélagos silenciosos e uma nova perspectiva sobre o possível.', color: '#16536a', land: '#7d9c80', atmosphere: '#67bfdb', seed: 4.2, water: 58, clouds: 42, glow: 65, speed: 25, rings: false, light: 30 },
  { id: 'ember', name: 'Ember', kind: 'MUNDO VULCÂNICO', description: 'A beleza de um mundo em formação. Terras de cobre e mares de obsidiana sob a luz de uma estrela distante.', color: '#301d26', land: '#d27c4d', atmosphere: '#f59057', seed: 8.1, water: 25, clouds: 16, glow: 48, speed: 18, rings: false, light: 20 },
  { id: 'aurea', name: 'Áurea', kind: 'MUNDO DE ANÉIS', description: 'Esculpido pelo tempo e cercado por poeira dourada. Um pequeno universo de curvas, luz e silêncio.', color: '#5d4938', land: '#d7b583', atmosphere: '#f8d6a0', seed: 2.7, water: 20, clouds: 60, glow: 38, speed: 32, rings: true, light: 40 },
  { id: 'nivalis', name: 'Nivalis', kind: 'MUNDO GLACIAL', description: 'Na fronteira do azul, o gelo guarda paisagens intocadas. Uma pausa fria na imensidão do espaço.', color: '#345c77', land: '#c7e4df', atmosphere: '#92cbed', seed: 12.4, water: 35, clouds: 25, glow: 78, speed: 12, rings: false, light: 15 },
];
export const storageKey = 'orbita-worlds-v1';
export function validWorld(value: unknown): value is World {
  if (!value || typeof value !== 'object') return false;
  const w = value as Record<string, unknown>;
  return ['id','name','kind','description'].every(k => typeof w[k] === 'string' && (w[k] as string).length < 500) && ['color','land','atmosphere'].every(k => typeof w[k] === 'string' && /^#[a-f0-9]{6}$/i.test(w[k] as string)) && ['water','clouds','glow','speed','light'].every(k => typeof w[k] === 'number' && Number.isFinite(w[k]) && (w[k] as number) >= 0 && (w[k] as number) <= 100) && typeof w.seed === 'number' && Number.isFinite(w.seed) && w.seed >= 0 && w.seed <= 100 && typeof w.rings === 'boolean';
}
export function readCollection(): World[] {
  try { const data: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]'); return Array.isArray(data) ? data.filter(validWorld).slice(0, 24) : []; } catch { return []; }
}
