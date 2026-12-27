export type SceneId = 'showroom' | 'lakeside' | 'platform' | 'atelier' | 'sunset';

export const SCENES: { id: SceneId; label: string; usedOn: string; image: string }[] = [
  { id: 'showroom', label: 'Emerald showroom', usedOn: 'Home interior, Private Garage', image: '/scenes/emerald-showroom-depth.jpg' },
  { id: 'lakeside', label: 'Lakeside kit', usedOn: 'Home exterior opening, Services, Contact', image: '/scenes/home-emerald-lakeside-detailing-kit.jpg' },
  { id: 'platform', label: 'Garage platform', usedOn: 'Home indoor reveal, Services, FAQ, Booking', image: '/scenes/garage-premium-platform.jpg' },
  { id: 'atelier', label: 'Detailing atelier', usedOn: 'Service pages, Memberships, Booking', image: '/scenes/garage-premium-atelier.jpg' },
  { id: 'sunset', label: 'Sunset glow', usedOn: 'Home closing, Our Story, Contact', image: '/scenes/hero-car-sunset-glow.jpg' },
];

export const SCENE_IMAGE = Object.fromEntries(SCENES.map((s) => [s.id, s.image])) as Record<SceneId, string>;

export function isSceneId(value: unknown): value is SceneId {
  return SCENES.some((s) => s.id === value);
}
