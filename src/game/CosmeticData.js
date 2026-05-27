import skinOneImage from '../skin/skin 1.png';
import skinTwoImage from '../skin/skin 2.png';
import skinThreeImage from '../skin/skin 3.png';
import reviveImage from '../backgrand/kill.png';
import shieldImage from '../backgrand/shield.png';
import magnetImage from '../backgrand/magnet.png';
import timeImage from '../backgrand/time.png';

const SHOP_COST = {
  item: 70,
  skin: 110,
};

const COSMETIC_CATALOG = {
  theme: [
    {
      id: 'midnight',
      name: 'Midnight',
      rarity: '기본',
      cssVars: {
        bg1: '#070616',
        bg2: '#101548',
        bg3: '#150d34',
        accent: '#37bdff',
        accent2: '#8eeeff',
        panel: 'rgba(8, 11, 34, 0.72)',
        panelStrong: 'rgba(18, 20, 58, 0.86)',
      },
      backdrop: 'linear-gradient(145deg, rgba(7, 6, 22, 0.32), rgba(16, 21, 72, 0.72))',
      gameTint: {
        fog: 0x0a0830,
        hemiSky: 0x828dff,
        hemiGround: 0x140026,
        key: 0x9aa8ff,
        warm: 0x39caff,
      },
    },
    {
      id: 'aurora',
      name: 'Aurora',
      rarity: '레어',
      cssVars: {
        bg1: '#061827',
        bg2: '#082d45',
        bg3: '#071433',
        accent: '#7cf4ff',
        accent2: '#b28cff',
        panel: 'rgba(6, 18, 34, 0.74)',
        panelStrong: 'rgba(10, 27, 52, 0.88)',
      },
      backdrop: 'linear-gradient(145deg, rgba(6, 24, 39, 0.34), rgba(8, 45, 69, 0.76))',
      gameTint: {
        fog: 0x052238,
        hemiSky: 0x7cf4ff,
        hemiGround: 0x08141f,
        key: 0xb28cff,
        warm: 0x5ae5ff,
      },
    },
    {
      id: 'sunflare',
      name: 'Sunflare',
      rarity: '에픽',
      cssVars: {
        bg1: '#1e1021',
        bg2: '#45202a',
        bg3: '#2c1648',
        accent: '#ffcc74',
        accent2: '#ff8e5f',
        panel: 'rgba(34, 15, 36, 0.76)',
        panelStrong: 'rgba(58, 26, 53, 0.88)',
      },
      backdrop: 'linear-gradient(145deg, rgba(30, 16, 33, 0.38), rgba(69, 32, 42, 0.8))',
      gameTint: {
        fog: 0x2b1636,
        hemiSky: 0xffcc74,
        hemiGround: 0x14090f,
        key: 0xffd38d,
        warm: 0xffa55f,
      },
    },
  ],
  item: [
    {
      id: 'revive-ticket',
      name: '부활권',
      rarity: '레어',
      kind: 'revive',
      image: reviveImage,
    },
    {
      id: 'shield',
      name: '보호막',
      rarity: '레어',
      kind: 'powerup',
      previewColor: '#8ae8ff',
    },
    {
      id: 'magnet',
      name: '코인 자석',
      rarity: '기본',
      kind: 'powerup',
      previewColor: '#ffd36f',
    },
    {
      id: 'slow-time',
      name: '슬로우 타임',
      rarity: '에픽',
      kind: 'powerup',
      previewColor: '#c08dff',
    },
  ],
  ball: [
    {
      id: 'ember-orb',
      name: '기본 공',
      rarity: '기본',
      ballColor: '#ffb22e',
      emissiveColor: '#ff7a00',
      glowColor: '#ff8c24',
      trailColor: '#ffc45f',
    },
  ],
  skin: [
    {
      id: 'orb-runner',
      name: '기본 공',
      rarity: '기본',
      kind: 'ball',
      ballColor: '#ffb22e',
      emissiveColor: '#ff7a00',
      glowColor: '#ff8c24',
      trailColor: '#ffc45f',
      previewColor: '#ffb22e',
    },
    {
      id: 'glacier-orb',
      name: '얼음 공',
      rarity: '레어',
      kind: 'ball',
      ballColor: '#8defff',
      emissiveColor: '#30c8ff',
      glowColor: '#8be8ff',
      trailColor: '#d4fbff',
      previewColor: '#8defff',
    },
    {
      id: 'violet-orb',
      name: '보라 공',
      rarity: '에픽',
      kind: 'ball',
      ballColor: '#d79cff',
      emissiveColor: '#aa67ff',
      glowColor: '#d8b3ff',
      trailColor: '#efddff',
      previewColor: '#d79cff',
    },
    {
      id: 'pumpkin-orb',
      name: '펌킨 공',
      rarity: '에픽',
      kind: 'pumpkin',
      ballColor: '#f08a16',
      emissiveColor: '#ff6a00',
      glowColor: '#ff9a2d',
      trailColor: '#ffb04a',
      previewColor: '#f08a16',
    },
    {
      id: 'cloud-slime',
      name: '구름 슬라임',
      rarity: '레어',
      kind: 'slime',
      ballColor: '#91f7d7',
      emissiveColor: '#20d7a2',
      glowColor: '#9cffea',
      trailColor: '#c9fff4',
      previewColor: '#91f7d7',
    },
    {
      id: 'nice-cube',
      name: '말랑 큐브',
      rarity: '에픽',
      kind: 'cube',
      ballColor: '#8ee8ff',
      emissiveColor: '#39bfff',
      glowColor: '#b9f6ff',
      trailColor: '#dcfbff',
      previewColor: '#8ee8ff',
    },
    {
      id: 'glitter-dumpling',
      name: '반짝 만두',
      rarity: '레어',
      kind: 'dumpling',
      ballColor: '#ffd8ef',
      emissiveColor: '#ff7bc5',
      glowColor: '#ffd1ee',
      trailColor: '#ffe8f6',
      previewColor: '#ffd8ef',
    },
    {
      id: 'wappu-ball',
      name: '왁뿌볼',
      rarity: '에픽',
      kind: 'wappu',
      ballColor: '#c8ff4d',
      emissiveColor: '#81d914',
      glowColor: '#dfff77',
      trailColor: '#f0ffb8',
      previewColor: '#c8ff4d',
    },
    {
      id: 'goldfish-squish',
      name: '금붕어 말랑이',
      rarity: '레어',
      kind: 'fish',
      ballColor: '#ff8a2a',
      emissiveColor: '#ff4f1f',
      glowColor: '#ffb56b',
      trailColor: '#ffd19a',
      previewColor: '#ff8a2a',
    },
    {
      id: 'zombie-goo',
      name: '좀비 구슬',
      rarity: '에픽',
      kind: 'zombie',
      ballColor: '#80d66f',
      emissiveColor: '#315d25',
      glowColor: '#9cff90',
      trailColor: '#c5ffb8',
      previewColor: '#80d66f',
    },
    {
      id: 'snowman-mochi',
      name: '눈사람 모찌',
      rarity: '레어',
      kind: 'snowman',
      ballColor: '#f4fbff',
      emissiveColor: '#8cc9ff',
      glowColor: '#d9f4ff',
      trailColor: '#ffffff',
      previewColor: '#f4fbff',
    },
    {
      id: 'axolotl-pop',
      name: '아홀로틀 팝',
      rarity: '에픽',
      kind: 'axolotl',
      ballColor: '#ff9ed4',
      emissiveColor: '#ff5ab3',
      glowColor: '#ffc3e6',
      trailColor: '#ffe0f1',
      previewColor: '#ff9ed4',
    },
    {
      id: 'frog-jelly',
      name: '개구리 젤리',
      rarity: '레어',
      kind: 'frog',
      ballColor: '#73e86a',
      emissiveColor: '#27a925',
      glowColor: '#a8ff9a',
      trailColor: '#d4ffca',
      previewColor: '#73e86a',
    },
    {
      id: 'blindbox-monster',
      name: '블라인드 몬스터',
      rarity: '에픽',
      kind: 'monster',
      ballColor: '#9d7cff',
      emissiveColor: '#6640df',
      glowColor: '#c3adff',
      trailColor: '#ded3ff',
      previewColor: '#9d7cff',
    },
    {
      id: 'car-1',
      name: '차',
      rarity: '에픽',
      kind: 'car',
      previewColor: '#e53a3a',
      bodyColor: '#ef4444',
      bodyDarkColor: '#8f1212',
      windowColor: '#bfeeff',
      wheelColor: '#151515',
      rimColor: '#f3f4f6',
      headlightColor: '#fff0b3',
    },
    {
      id: 'skin-runner-1',
      name: '마인크래프트',
      rarity: '레어',
      kind: 'walker',
      image: skinOneImage,
      previewColor: '#8ad86b',
    },
    {
      id: 'skin-crewmate-1',
      name: '어몽어스',
      rarity: '에픽',
      kind: 'crewmate',
      image: skinTwoImage,
      previewColor: '#e2222a',
    },
    {
      id: 'skin-roblox-1',
      name: '로블록스',
      rarity: '에픽',
      kind: 'roblox',
      image: skinThreeImage,
      previewColor: '#f2c230',
    },
  ],
};

const DEFAULT_COSMETICS = {
  equipped: {
    theme: 'midnight',
    item: 'revive-ticket',
    ball: 'ember-orb',
    skin: 'orb-runner',
  },
  owned: {
    theme: { midnight: 1 },
    item: {},
    ball: { 'ember-orb': 1 },
    skin: { 'orb-runner': 1 },
  },
};

function cloneDefaultCosmetics() {
  return {
    equipped: { ...DEFAULT_COSMETICS.equipped },
    owned: {
      theme: { ...DEFAULT_COSMETICS.owned.theme },
      item: { ...DEFAULT_COSMETICS.owned.item },
      ball: { ...DEFAULT_COSMETICS.owned.ball },
      skin: { ...DEFAULT_COSMETICS.owned.skin },
    },
  };
}

function normalizeInventoryMap(source = {}) {
  return Object.fromEntries(
    Object.entries(source).filter(([, value]) => Number.isFinite(value) && value > 0),
  );
}

export function normalizeCosmetics(raw) {
  const fallback = cloneDefaultCosmetics();
  if (!raw || typeof raw !== 'object') return fallback;

  const equipped = raw.equipped ?? {};
  const owned = raw.owned ?? {};
  const ownedSkin = {
    ...normalizeInventoryMap(owned.skin ?? fallback.owned.skin),
    ...Object.fromEntries(
      ['glacier-orb', 'violet-orb']
        .filter((id) => Number.isFinite(owned.ball?.[id]) && owned.ball[id] > 0)
        .map((id) => [id, owned.ball[id]]),
    ),
  };

  return {
    equipped: {
      theme: typeof equipped.theme === 'string' ? equipped.theme : fallback.equipped.theme,
      item: typeof equipped.item === 'string' ? equipped.item : fallback.equipped.item,
      ball: 'ember-orb',
      skin: typeof equipped.skin === 'string'
        ? equipped.skin
        : (['glacier-orb', 'violet-orb'].includes(equipped.ball) ? equipped.ball : fallback.equipped.skin),
    },
    owned: {
      theme: normalizeInventoryMap(owned.theme ?? fallback.owned.theme),
      item: normalizeInventoryMap(owned.item ?? fallback.owned.item),
      ball: { 'ember-orb': 1 },
      skin: ownedSkin,
    },
  };
}

export function getCategoryItems(category) {
  return COSMETIC_CATALOG[category] ?? [];
}

export function getItemById(category, itemId) {
  return getCategoryItems(category).find((item) => item.id === itemId) ?? null;
}

export function getThemeById(themeId) {
  return getItemById('theme', themeId) ?? COSMETIC_CATALOG.theme[0];
}

export function buildCosmeticPalette(cosmetics) {
  const theme = getThemeById(cosmetics?.equipped?.theme);
  const baseBall = getItemById('ball', cosmetics?.equipped?.ball) ?? COSMETIC_CATALOG.ball[0];
  const skin = getItemById('skin', cosmetics?.equipped?.skin) ?? COSMETIC_CATALOG.skin[0];
  const activeBall = skin.kind === 'ball' || skin.kind === 'pumpkin' ? skin : baseBall;

  return {
    theme,
    ball: {
      ballColor: activeBall.ballColor,
      emissiveColor: activeBall.emissiveColor,
      glowColor: activeBall.glowColor,
      trailColor: activeBall.trailColor ?? baseBall.trailColor,
      contactColor: activeBall.glowColor,
    },
    item: {
      trailColor: activeBall.trailColor ?? '#ffc45f',
      glowColor: activeBall.glowColor ?? '#ff8c24',
    },
    skin: {
      kind: skin.kind,
      image: skin.image,
      bodyColor: skin.bodyColor,
      bodyDarkColor: skin.bodyDarkColor,
      windowColor: skin.windowColor,
      wheelColor: skin.wheelColor,
      rimColor: skin.rimColor,
      headlightColor: skin.headlightColor,
    },
  };
}

export function drawReward(category, options = {}) {
  const rarityGroup = options.rarityGroup ?? null;
  const owned = options.owned ?? {};
  const pools = getCategoryItems(category);
  const rarityPool = rarityGroup === 'epic'
    ? pools.filter((item) => item.rarity === '에픽')
    : rarityGroup === 'standard'
      ? pools.filter((item) => item.rarity !== '에픽')
      : pools;
  const pool = category === 'skin' || category === 'theme'
    ? rarityPool.filter((item) => (owned[item.id] ?? 0) <= 0)
    : rarityPool;
  if (!pool.length) return null;
  const reward = pool[Math.floor(Math.random() * pool.length)];
  return {
    ...reward,
    category,
  };
}

export function incrementOwned(owned, category, rewardId) {
  const categoryMap = { ...(owned?.[category] ?? {}) };
  categoryMap[rewardId] = (categoryMap[rewardId] ?? 0) + 1;
  return {
    ...(owned ?? {}),
    [category]: categoryMap,
  };
}

export { SHOP_COST, COSMETIC_CATALOG, DEFAULT_COSMETICS };




