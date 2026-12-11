import { renderEnemy, renderObstacle, renderPlayer } from './renderer';
import { BIOMES } from './biomes';
import { CharacterState, EnemyKind, ObstacleKind } from './types';
import { WeaponId } from './weapons';
import { buildZipBlob, triggerBlobDownload, type ZipEntry } from './zipUtils';

function renderSpriteToPngBytes(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, half: number) => void
): Uint8Array {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  draw(ctx, size * 0.5);
  const dataUrl = canvas.toDataURL('image/png');
  const b64 = dataUrl.split(',')[1] || '';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function createSpriteObject(name: string, file: string) {
  return {
    name,
    type: 'Sprite',
    updateIfNotVisible: false,
    variables: [],
    effects: [],
    behaviors: [],
    animations: [
      {
        name: 'Idle',
        useMultipleDirections: false,
        directions: [
          {
            looping: true,
            timeBetweenFrames: 0.12,
            sprites: [
              {
                hasCustomCollisionMask: false,
                image: file,
                points: [],
                originPoint: { name: 'origine', x: 48, y: 48 },
                centerPoint: { automatic: true, name: 'centre', x: 48, y: 48 },
                customCollisionMask: [],
              },
            ],
          },
        ],
      },
    ],
  };
}

function buildGDevelopProjectJson() {
  const resources = [
    { kind: 'image', name: 'assets/player.png', file: 'assets/player.png', smoothed: true, userAdded: true },
    { kind: 'image', name: 'assets/enemy_goblin.png', file: 'assets/enemy_goblin.png', smoothed: true, userAdded: true },
    { kind: 'image', name: 'assets/enemy_brute.png', file: 'assets/enemy_brute.png', smoothed: true, userAdded: true },
    { kind: 'image', name: 'assets/bullet.png', file: 'assets/bullet.png', smoothed: true, userAdded: true },
    { kind: 'image', name: 'assets/rock.png', file: 'assets/rock.png', smoothed: true, userAdded: true },
    { kind: 'image', name: 'assets/tree.png', file: 'assets/tree.png', smoothed: true, userAdded: true },
    { kind: 'image', name: 'assets/pouch.png', file: 'assets/pouch.png', smoothed: true, userAdded: true },
    { kind: 'image', name: 'assets/chest.png', file: 'assets/chest.png', smoothed: true, userAdded: true },
  ];

  const objects = [
    createSpriteObject('Player', 'assets/player.png'),
    createSpriteObject('Enemy', 'assets/enemy_goblin.png'),
    createSpriteObject('Brute', 'assets/enemy_brute.png'),
    createSpriteObject('Bullet', 'assets/bullet.png'),
    createSpriteObject('Obstacle', 'assets/rock.png'),
    createSpriteObject('Tree', 'assets/tree.png'),
    createSpriteObject('Pouch', 'assets/pouch.png'),
    createSpriteObject('TreasureChest', 'assets/chest.png'),
    {
      name: 'ScoreText',
      type: 'TextObject::Text',
      variables: [],
      effects: [],
      behaviors: [],
      characterSize: 22,
      font: '',
      bold: true,
      italic: false,
      underlined: false,
      color: { b: 70, g: 191, r: 251 },
      string: 'Score: 0 | HP: 110',
    },
  ];

  return {
    firstLayout: 'Arena',
    gdVersion: { build: 99, major: 4, minor: 0, revision: 0 },
    properties: {
      adaptGameResolutionAtRuntime: true,
      folderProject: false,
      orientation: 'landscape',
      packageName: 'com.boundless.swordsman',
      pixelsRounding: false,
      projectUuid: 'boundless-gunner-gd5-v2',
      scaleMode: 'linear',
      sizeOnStartupMode: 'adaptWidth',
      useExternalSourceFiles: false,
      version: '1.0.0',
      name: 'Boundless Gunner',
      author: 'Boundless Studio',
      windowWidth: 1280,
      windowHeight: 720,
      maxFPS: 60,
      minFPS: 20,
      verticalSync: false,
      platformSpecificAssets: {},
      loadingScreen: { showGDevelopSplash: false, backgroundColor: 1185812 },
      watermark: { placement: 'bottom-left', showWatermark: false },
      authorIds: [],
      categories: ['action', 'shooter'],
      playableWithKeyboard: true,
      playableWithGamepad: false,
      playableWithMobile: true,
      extensionProperties: [],
      platforms: [{ name: 'GDevelop JS platform' }],
      currentPlatform: 'GDevelop JS platform',
    },
    resources: { resources, resourceFolders: [] },
    objects: [],
    objectsGroups: [],
    variables: [
      { name: 'BestScore', value: 0, type: 'number' },
      { name: 'SelectedStage', value: 1, type: 'number' },
    ],
    layouts: [
      {
        r: 27,
        g: 36,
        b: 30,
        v: 0,
        name: 'Arena',
        standardSortMethod: true,
        stopSoundsOnStartup: true,
        title: 'تفنگدار بی‌کران - GDevelop 5',
        variables: [
          { name: 'Score', value: 0, type: 'number' },
          { name: 'Wave', value: 1, type: 'number' },
          { name: 'PlayerHP', value: 110, type: 'number' },
          { name: 'Ammo', value: 22, type: 'number' },
          { name: 'Reloading', value: 0, type: 'number' },
          { name: 'SpawnTimer', value: 0, type: 'number' },
          { name: 'FireTimer', value: 0, type: 'number' },
        ],
        layers: [
          { name: '', visibility: true, cameras: [{ defaultSize: true, defaultViewport: true, height: 0, viewportBottom: 1, viewportLeft: 0, viewportRight: 1, viewportTop: 0, width: 0 }], effects: [] },
          { name: 'Background', visibility: true, cameras: [], effects: [] },
          { name: 'FloorDecor', visibility: true, cameras: [], effects: [] },
          { name: 'Obstacles', visibility: true, cameras: [], effects: [] },
          { name: 'Pickups', visibility: true, cameras: [], effects: [] },
          { name: 'Entities', visibility: true, cameras: [], effects: [] },
          { name: 'Projectiles', visibility: true, cameras: [], effects: [] },
          { name: 'UI', visibility: true, cameras: [], effects: [] },
        ],
        objects,
        objectsGroups: [
          { name: 'EnemiesGroup', objects: [{ name: 'Enemy' }, { name: 'Brute' }] },
        ],
        instances: [
          { angle: 0, customSize: false, height: 0, layer: 'Entities', locked: false, name: 'Player', persistentUuid: 'pl-1', width: 0, x: 640, y: 360, zOrder: 10, numberProperties: [], stringProperties: [], initialVariables: [] },
          { angle: 0, customSize: false, height: 0, layer: 'UI', locked: false, name: 'ScoreText', persistentUuid: 'ui-1', width: 0, x: 24, y: 20, zOrder: 50, numberProperties: [], stringProperties: [], initialVariables: [] },
        ],
        events: [
          {
            type: 'BuiltinCommonInstructions::Standard',
            conditions: [{ type: { inverted: false, value: 'KeyPressed' }, parameters: ['', 'w'] }],
            actions: [{ type: { inverted: false, value: 'AddForceXY' }, parameters: ['Player', '0', '-240', '0'] }],
          },
          {
            type: 'BuiltinCommonInstructions::Standard',
            conditions: [{ type: { inverted: false, value: 'KeyPressed' }, parameters: ['', 's'] }],
            actions: [{ type: { inverted: false, value: 'AddForceXY' }, parameters: ['Player', '0', '240', '0'] }],
          },
          {
            type: 'BuiltinCommonInstructions::Standard',
            conditions: [{ type: { inverted: false, value: 'KeyPressed' }, parameters: ['', 'a'] }],
            actions: [{ type: { inverted: false, value: 'AddForceXY' }, parameters: ['Player', '-240', '0', '0'] }],
          },
          {
            type: 'BuiltinCommonInstructions::Standard',
            conditions: [{ type: { inverted: false, value: 'KeyPressed' }, parameters: ['', 'd'] }],
            actions: [{ type: { inverted: false, value: 'AddForceXY' }, parameters: ['Player', '240', '0', '0'] }],
          },
        ],
        behaviorsSharedData: [],
      },
    ],
    externalEvents: [],
    externalLayouts: [],
    externalSourceFiles: [],
    eventsFunctionsExtensions: [],
  };
}

export function downloadGDevelop5Json(): void {
  const json = JSON.stringify(buildGDevelopProjectJson(), null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  triggerBlobDownload(blob, 'boundless-gunner-gdevelop5.json');
}

export function downloadGDevelop5Zip(): void {
  const biome = BIOMES[0];
  const entries: ZipEntry[] = [
    { name: 'game.json', data: JSON.stringify(buildGDevelopProjectJson(), null, 2) },
    {
      name: 'assets/player.png',
      data: renderSpriteToPngBytes(96, (ctx, h) => {
        ctx.translate(h, h);
        renderPlayer(
          ctx,
          {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            radius: 18,
            facingAngle: 0,
            hp: 110,
            maxHp: 110,
            state: CharacterState.IDLE,
            stateTime: 0,
            walkCycle: 0,
            fireCooldown: 0,
            shotAnimTimer: 0.08,
            ammoInMag: 22,
            magazineSize: 22,
            reloading: false,
            reloadTimer: 0,
            reloadDuration: 0.68,
            invulnerableTimer: 0,
            hitFlashTimer: 0,
            dashCooldown: 0,
            dashTimer: 0,
            dashDirX: 1,
            dashDirY: 0,
            slowTimer: 0,
            shieldCharges: 0,
            overdriveTimer: 0,
            lifestealRatio: 0,
            damageMult: 1,
            speedMult: 1,
            fireRateMult: 1,
            pickupRadiusBonus: 0,
            bunkerShieldRatio: 0,
          },
          WeaponId.RIFLE,
          0,
          0,
          0
        );
      }),
    },
    {
      name: 'assets/enemy_goblin.png',
      data: renderSpriteToPngBytes(96, (ctx, h) => {
        ctx.translate(h, h);
        renderEnemy(
          ctx,
          {
            id: 1,
            kind: EnemyKind.GOBLIN,
            behavior: 'MELEE',
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            radius: 16,
            facingAngle: 0,
            hp: 35,
            maxHp: 35,
            speed: 156,
            state: CharacterState.WALK,
            stateTime: 0,
            walkCycle: 0,
            attackTimer: 0,
            attackCooldown: 0,
            attackApplied: false,
            hitFlashTimer: 0,
            slowTimer: 0,
            elite: false,
            scoreValue: 15,
            deathTimer: 0.7,
            strafeSign: 1,
          },
          0
        );
      }),
    },
    {
      name: 'assets/enemy_brute.png',
      data: renderSpriteToPngBytes(96, (ctx, h) => {
        ctx.translate(h, h);
        renderEnemy(
          ctx,
          {
            id: 2,
            kind: EnemyKind.BRUTE,
            behavior: 'MELEE',
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            radius: 24,
            facingAngle: 0,
            hp: 142,
            maxHp: 142,
            speed: 80,
            state: CharacterState.WALK,
            stateTime: 0,
            walkCycle: 0,
            attackTimer: 0,
            attackCooldown: 0,
            attackApplied: false,
            hitFlashTimer: 0,
            slowTimer: 0,
            elite: true,
            scoreValue: 55,
            deathTimer: 1,
            strafeSign: 1,
          },
          0
        );
      }),
    },
    {
      name: 'assets/bullet.png',
      data: renderSpriteToPngBytes(48, (ctx, h) => {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.roundRect(8, h - 4, 32, 8, 4);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(36, h, 4, 0, Math.PI * 2);
        ctx.fill();
      }),
    },
    {
      name: 'assets/rock.png',
      data: renderSpriteToPngBytes(96, (ctx, h) => {
        renderObstacle(
          ctx,
          {
            id: 10,
            kind: ObstacleKind.ROCK,
            x: h,
            y: h,
            radius: 26,
            solid: true,
            rotation: 0.3,
            variant: 0,
            swayPhase: 0,
            rustle: 0,
          },
          0,
          biome
        );
      }),
    },
    {
      name: 'assets/tree.png',
      data: renderSpriteToPngBytes(128, (ctx, h) => {
        renderObstacle(
          ctx,
          {
            id: 11,
            kind: ObstacleKind.TREE,
            x: h,
            y: h,
            radius: 28,
            solid: true,
            rotation: 0.4,
            variant: 0,
            swayPhase: 0,
            rustle: 0,
          },
          0,
          biome
        );
      }),
    },
    {
      name: 'assets/pouch.png',
      data: renderSpriteToPngBytes(64, (ctx, h) => {
        ctx.fillStyle = '#065f46';
        ctx.beginPath();
        ctx.arc(h, h + 2, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(h - 6, h + 2);
        ctx.lineTo(h + 6, h + 2);
        ctx.moveTo(h, h - 4);
        ctx.lineTo(h, h + 8);
        ctx.stroke();
      }),
    },
    {
      name: 'assets/chest.png',
      data: renderSpriteToPngBytes(64, (ctx, h) => {
        ctx.fillStyle = '#78350f';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(h - 18, h - 14, 36, 28, 5);
        ctx.fill();
        ctx.stroke();
      }),
    },
    {
      name: 'README.txt',
      data: 'Boundless Gunner - GDevelop 5 Mobile Project\n1. Extract this ZIP archive.\n2. Open GDevelop 5 -> Open a project -> Select game.json.\n3. All assets are in assets/ folder.',
    },
  ];
  const blob = buildZipBlob(entries);
  triggerBlobDownload(blob, 'boundless-gunner-gdevelop5-project.zip');
}
