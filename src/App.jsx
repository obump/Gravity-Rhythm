import React, { useCallback, useEffect, useRef, useState } from 'react';
import MainMenu from './components/MainMenu.jsx';
import StageSelect from './components/StageSelect.jsx';
import Tutorial from './components/Tutorial.jsx';
import Shop from './components/Shop.jsx';
import GameScene from './game/GameScene.jsx';
import { stages } from './game/StageData.js';
import mainBgm from './bgm/main.mp3';
import {
  SHOP_COST,
  drawReward,
  getThemeById,
  incrementOwned,
  normalizeCosmetics,
} from './game/CosmeticData.js';
import { initializeAds, showInterstitialAd, showRewardAd } from './services/AdService.js';

const OFFER_DURATION_MS = 120 * 60 * 1000;
const OFFER_COOLDOWN_MS = 6 * 60 * 60 * 1000;

function readJsonStorage(key, fallback) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null');
    return raw && typeof raw === 'object' ? raw : fallback;
  } catch {
    return fallback;
  }
}

const storedVolume = Number.parseFloat(localStorage.getItem('gravity-between-volume') ?? '0.72');
const storedWallet = Number.parseInt(localStorage.getItem('gravity-between-wallet') ?? '0', 10);
const storedEndlessBest = Number.parseInt(localStorage.getItem('gravity-between-endless-best') ?? '0', 10);
const storedStars = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem('gravity-between-stars') ?? 'null');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
})();
const storedCosmetics = normalizeCosmetics(
  (() => {
    try {
      return JSON.parse(localStorage.getItem('gravity-between-cosmetics') ?? 'null');
    } catch {
      return null;
    }
  })(),
);
const storedMonetization = {
  adFree: false,
  starterPack: false,
  specialDeal: false,
  deal: { expiresAt: null, nextAt: Date.now(), dismissed: false },
  ...readJsonStorage('gravity-between-monetization', {}),
};

function applyThemeVariables(theme) {
  const root = document.documentElement;
  const vars = theme.cssVars;
  root.style.setProperty('--theme-bg-1', vars.bg1);
  root.style.setProperty('--theme-bg-2', vars.bg2);
  root.style.setProperty('--theme-bg-3', vars.bg3);
  root.style.setProperty('--theme-accent', vars.accent);
  root.style.setProperty('--theme-accent-2', vars.accent2);
  root.style.setProperty('--theme-panel', vars.panel);
  root.style.setProperty('--theme-panel-strong', vars.panelStrong);
  root.dataset.theme = theme.id;
}

function formatOfferTime(ms) {
  const minutes = Math.max(0, Math.ceil(ms / 60000));
  if (minutes >= 60) return `${Math.floor(minutes / 60)}시간 ${minutes % 60}분 남음`;
  return `${minutes}분 남음`;
}

function OfferModal({ offer, onClose, onPurchase }) {
  if (!offer?.active) return null;

  return (
    <div className="deal-modal-overlay">
      <section className="deal-modal">
        <button className="deal-close" onClick={onClose} aria-label="닫기">×</button>
        <p className="game-kicker">Limited Offer</p>
        <h2>오늘의 특가</h2>
        <strong className="deal-timer">{offer.timeLabel}</strong>
        <div className="deal-reward-list">
          <span>1,500 코인</span>
          <span>부활권 2개</span>
          <span>보호막 2개</span>
          <span>에픽 상자 1회</span>
        </div>
        <button className="primary-button" onClick={() => onPurchase('special_deal')}>
          ₩2,200 특가 구매
        </button>
      </section>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState('menu');
  const [stageId, setStageId] = useState('stage1');
  const [volume, setVolume] = useState(Number.isFinite(storedVolume) ? storedVolume : 0.72);
  const [walletCoins, setWalletCoins] = useState(Number.isFinite(storedWallet) ? storedWallet : 0);
  const [endlessBest, setEndlessBest] = useState(Number.isFinite(storedEndlessBest) ? storedEndlessBest : 0);
  const [stageStars, setStageStars] = useState(storedStars);
  const [cosmetics, setCosmetics] = useState(storedCosmetics);
  const [monetization, setMonetization] = useState(storedMonetization);
  const [now, setNow] = useState(Date.now());
  const menuAudioRef = useRef(null);
  const viewRef = useRef(view);
  const activeTheme = getThemeById(cosmetics.equipped.theme);

  useEffect(() => {
    localStorage.setItem('gravity-between-volume', String(volume));
  }, [volume]);

  useEffect(() => {
    localStorage.setItem('gravity-between-wallet', String(walletCoins));
  }, [walletCoins]);

  useEffect(() => {
    localStorage.setItem('gravity-between-endless-best', String(endlessBest));
  }, [endlessBest]);

  useEffect(() => {
    localStorage.setItem('gravity-between-stars', JSON.stringify(stageStars));
  }, [stageStars]);

  useEffect(() => {
    localStorage.setItem('gravity-between-cosmetics', JSON.stringify(cosmetics));
  }, [cosmetics]);

  useEffect(() => {
    localStorage.setItem('gravity-between-monetization', JSON.stringify(monetization));
  }, [monetization]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (monetization.specialDeal) return;
    const deal = monetization.deal ?? {};
    if (deal.expiresAt && now >= deal.expiresAt) {
      setMonetization((current) => ({
        ...current,
        deal: { expiresAt: null, nextAt: now + OFFER_COOLDOWN_MS, dismissed: false },
      }));
      return;
    }
    if (!deal.expiresAt && now >= (deal.nextAt ?? 0)) {
      setMonetization((current) => ({
        ...current,
        deal: { expiresAt: now + OFFER_DURATION_MS, nextAt: null, dismissed: false },
      }));
    }
  }, [monetization.deal, monetization.specialDeal, now]);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  useEffect(() => {
    applyThemeVariables(activeTheme);
  }, [activeTheme.id]);

  useEffect(() => {
    initializeAds();
  }, []);

  useEffect(() => {
    const audio = new Audio(mainBgm);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = volume;
    menuAudioRef.current = audio;

    const playMenuMusic = () => {
      if (viewRef.current === 'game') return;
      audio.play().catch((error) => {
        console.log('[MenuMusic] play blocked:', error);
      });
    };

    window.addEventListener('pointerdown', playMenuMusic);
    window.addEventListener('keydown', playMenuMusic);

    return () => {
      window.removeEventListener('pointerdown', playMenuMusic);
      window.removeEventListener('keydown', playMenuMusic);
      audio.pause();
      audio.src = '';
      menuAudioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!menuAudioRef.current) return;
    menuAudioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = menuAudioRef.current;
    if (!audio) return;

    if (view === 'game') {
      audio.pause();
      audio.currentTime = 0;
      return;
    }

    audio.play().catch((error) => {
      console.log('[MenuMusic] waiting for user gesture:', error);
    });
  }, [view]);

  const handleCoinsEarned = useCallback((amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    setWalletCoins((current) => current + amount);
  }, []);

  const handleDrawReward = useCallback((category, options = {}) => {
    const cost = options.free ? 0 : (SHOP_COST[category] ?? 0);
    if (walletCoins < cost) {
      return { success: false, reason: 'not-enough-coins' };
    }

    const reward = drawReward(category, {
      ...options,
      owned: cosmetics.owned?.[category] ?? {},
    });
    if (!reward) {
      return { success: false, reason: 'no-reward' };
    }

    setWalletCoins((current) => current - cost);
    setCosmetics((current) => ({
      ...current,
      owned: incrementOwned(current.owned, category, reward.id),
    }));

    return {
      success: true,
      reward,
      cost,
    };
  }, [cosmetics.owned, walletCoins]);

  const handleRewardAd = useCallback(async (placement) => {
    return showRewardAd(placement);
  }, []);

  const handleInterstitialAd = useCallback(async (placement) => {
    if (monetization.adFree) return false;
    return showInterstitialAd(placement);
  }, [monetization.adFree]);

  const handleEquip = useCallback((category, itemId) => {
    setCosmetics((current) => ({
      ...current,
      equipped: {
        ...current.equipped,
        [category]: itemId,
      },
    }));
  }, []);

  const handleUseRevive = useCallback(() => {
    const count = cosmetics.owned?.item?.['revive-ticket'] ?? 0;
    if (count <= 0) return false;
    setCosmetics((current) => {
      return {
        ...current,
        owned: {
          ...current.owned,
          item: {
            ...(current.owned?.item ?? {}),
            'revive-ticket': Math.max(0, (current.owned?.item?.['revive-ticket'] ?? 0) - 1),
          },
        },
      };
    });
    return true;
  }, [cosmetics]);

  const handleUseItem = useCallback((itemId) => {
    if (!itemId) return false;
    const count = cosmetics.owned?.item?.[itemId] ?? 0;
    if (count <= 0) return false;
    setCosmetics((current) => ({
      ...current,
      owned: {
        ...current.owned,
        item: {
          ...(current.owned?.item ?? {}),
          [itemId]: Math.max(0, (current.owned?.item?.[itemId] ?? 0) - 1),
        },
      },
    }));
    return true;
  }, [cosmetics]);

  const handleGrantCoins = useCallback(() => {
    setWalletCoins((current) => current + 100);
  }, []);

  const handleAdGrantCoins = useCallback(async () => {
    const watched = await showRewardAd('shop-free-coins');
    if (!watched) return false;
    setWalletCoins((current) => current + 100);
    return true;
  }, []);

  const handlePurchaseCoins = useCallback(async (pack) => {
    if (!pack) return false;
    const amount = Math.max(0, Number(pack.coins ?? 0) + Number(pack.bonus ?? 0));
    if (amount <= 0) return false;
    setWalletCoins((current) => current + amount);
    return true;
  }, []);

  const grantPackageItems = useCallback((items) => {
    setCosmetics((current) => ({
      ...current,
      owned: {
        ...current.owned,
        item: Object.entries(items).reduce((nextItems, [itemId, amount]) => ({
          ...nextItems,
          [itemId]: (nextItems[itemId] ?? 0) + amount,
        }), { ...(current.owned?.item ?? {}) }),
      },
    }));
  }, []);

  const handlePurchaseProduct = useCallback(async (productId) => {
    if (productId === 'ad_remove') {
      if (monetization.adFree) return false;
      setMonetization((current) => ({ ...current, adFree: true }));
      return true;
    }

    if (productId === 'starter_pack') {
      if (monetization.starterPack) return false;
      setWalletCoins((current) => current + 1800);
      grantPackageItems({ 'revive-ticket': 3, shield: 3, magnet: 3, 'slow-time': 2 });
      setMonetization((current) => ({ ...current, starterPack: true }));
      return true;
    }

    if (productId === 'special_deal') {
      const active = monetization.deal?.expiresAt && now < monetization.deal.expiresAt;
      if (monetization.specialDeal || !active) return false;
      setWalletCoins((current) => current + 1500);
      grantPackageItems({ 'revive-ticket': 2, shield: 2, magnet: 2 });
      handleDrawReward('skin', { rarityGroup: 'epic', free: true });
      setMonetization((current) => ({
        ...current,
        specialDeal: true,
        deal: { expiresAt: null, nextAt: null, dismissed: true },
      }));
      return true;
    }

    return false;
  }, [grantPackageItems, handleDrawReward, monetization.adFree, monetization.deal, monetization.specialDeal, monetization.starterPack, now]);

  const handleStageCleared = useCallback((clearedStageId, stars) => {
    if (!clearedStageId || !Number.isFinite(stars)) return;
    setStageStars((current) => {
      const nextValue = Math.max(current[clearedStageId] ?? 0, stars);
      return {
        ...current,
        [clearedStageId]: nextValue,
      };
    });
  }, []);

  const handleEndlessScore = useCallback((distance) => {
    const score = Math.max(0, Math.floor(distance));
    setEndlessBest((current) => Math.max(current, score));
  }, []);

  const stageIds = Object.keys(stages);
  const currentStageIndex = stageIds.indexOf(stageId);
  const nextStageId = currentStageIndex >= 0 ? stageIds[currentStageIndex + 1] : null;
  const specialDealActive = Boolean(!monetization.specialDeal && monetization.deal?.expiresAt && now < monetization.deal.expiresAt);
  const specialOffer = specialDealActive
    ? {
        active: true,
        timeLabel: formatOfferTime(monetization.deal.expiresAt - now),
        dismissed: Boolean(monetization.deal?.dismissed),
      }
    : { active: false };
  const offerOverlay = view !== 'game' && specialOffer.active && !specialOffer.dismissed ? (
    <OfferModal
      offer={specialOffer}
      onClose={() => setMonetization((current) => ({ ...current, deal: { ...(current.deal ?? {}), dismissed: true } }))}
      onPurchase={handlePurchaseProduct}
    />
  ) : null;

  if (view === 'stage-select') {
    return (
      <StageSelect
        onBack={() => setView('menu')}
        starsByStage={stageStars}
        onSelect={(nextStageId) => {
          setStageId(nextStageId);
          setView('game');
        }}
      />
    );
  }

  if (view === 'game') {
    return (
      <GameScene
        key={stageId}
        stageId={stageId}
        volume={volume}
        onVolumeChange={setVolume}
        onBackToMenu={() => setView('menu')}
        nextStageId={nextStageId}
        onNextStage={() => {
          if (!nextStageId) return;
          setStageId(nextStageId);
        }}
        cosmetics={cosmetics}
        reviveCount={cosmetics.owned?.item?.['revive-ticket'] ?? 0}
        onUseRevive={handleUseRevive}
        onShowRewardAd={handleRewardAd}
        onShowInterstitialAd={handleInterstitialAd}
        onUseItem={handleUseItem}
        onCoinsEarned={handleCoinsEarned}
        onStageCleared={handleStageCleared}
        endlessBest={endlessBest}
        onEndlessScore={handleEndlessScore}
      />
    );
  }

  if (view === 'shop') {
    return (
      <>
        <Shop
          walletCoins={walletCoins}
          cosmetics={cosmetics}
          activeTheme={activeTheme}
          monetization={monetization}
          specialOffer={specialOffer}
          onBack={() => setView('menu')}
          onDraw={handleDrawReward}
          onShowRewardAd={handleRewardAd}
          onGrantCoins={handleGrantCoins}
          onAdGrantCoins={handleAdGrantCoins}
          onPurchaseCoins={handlePurchaseCoins}
          onPurchaseProduct={handlePurchaseProduct}
          onShowSpecialOffer={() => setMonetization((current) => ({ ...current, deal: { ...(current.deal ?? {}), dismissed: false } }))}
          onEquip={handleEquip}
          onUseItem={handleUseItem}
        />
        {offerOverlay}
      </>
    );
  }

  if (view === 'tutorial') {
    return (
      <Tutorial
        onBack={() => setView('menu')}
        onStart={() => {
          setStageId('stage1');
          setView('game');
        }}
      />
    );
  }

  return (
      <>
        <MainMenu
          walletCoins={walletCoins}
          endlessBest={endlessBest}
          activeTheme={activeTheme}
          onStart={() => setView('stage-select')}
          onEndless={() => {
            setStageId('endless');
            setView('game');
          }}
          onTutorial={() => setView('tutorial')}
          onThemeShop={() => setView('shop')}
        />
        {offerOverlay}
      </>
  );
}
