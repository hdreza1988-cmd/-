import { buildGodotSpriteAssets } from './godotAssets';
import { GODOT_ARENA_GD, GODOT_ARENA_TSCN } from './godotScriptsArena';
import {
  GODOT_BULLET_GD,
  GODOT_ENEMY_GD,
  GODOT_GAME_STATE_GD,
  GODOT_PLAYER_GD,
  GODOT_PROJECT_FILE,
} from './godotScriptsCore';
import { GODOT_MAIN_MENU_GD, GODOT_MAIN_MENU_TSCN } from './godotScriptsMenu';
import { buildGodotAudioAssets } from './godotWavSynth';
import { buildZipBlob, triggerBlobDownload, type ZipEntry } from './zipUtils';

export async function downloadGodot4Zip(): Promise<void> {
  const sprites = buildGodotSpriteAssets();
  const audio = buildGodotAudioAssets();

  const entries: ZipEntry[] = [
    { name: 'project.godot', data: GODOT_PROJECT_FILE },
    { name: 'scripts/GameState.gd', data: GODOT_GAME_STATE_GD },
    { name: 'scripts/Player.gd', data: GODOT_PLAYER_GD },
    { name: 'scripts/Enemy.gd', data: GODOT_ENEMY_GD },
    { name: 'scripts/Bullet.gd', data: GODOT_BULLET_GD },
    { name: 'scripts/Arena.gd', data: GODOT_ARENA_GD },
    { name: 'scripts/MainMenu.gd', data: GODOT_MAIN_MENU_GD },
    { name: 'scenes/MainMenu.tscn', data: GODOT_MAIN_MENU_TSCN },
    { name: 'scenes/Arena.tscn', data: GODOT_ARENA_TSCN },
    {
      name: 'README.md',
      data: `# Boundless Gunner — Godot 4.7.2 Project

## Quick Start
1. Extract this archive into a new folder.
2. Open Godot Engine 4.7.2 -> Import -> Select \`project.godot\`.
3. Press F5 to run \`scenes/MainMenu.tscn\`.

## Included High-Detail Assets
- Player sprites for all 5 gun silhouettes (\`assets/sprites/player_*.png\`)
- All 13 enemy classes rendered identically to the web/mobile game (\`assets/sprites/enemy_*.png\`)
- 5 procedural biome ground tiles (\`assets/backgrounds/biome_*.png\`)
- Procedural obstacles, pouches, chest, orbit blades, and WAV sound effects (\`assets/audio/*.wav\`)
`,
    },
  ];

  for (const [path, bytes] of Object.entries(sprites)) {
    entries.push({ name: path, data: bytes });
  }
  for (const [path, bytes] of Object.entries(audio)) {
    entries.push({ name: path, data: bytes });
  }

  const zipBlob = buildZipBlob(entries);
  triggerBlobDownload(zipBlob, 'boundless-gunner-godot-4.7.2-project.zip');
}
