import React, { useMemo, useState } from 'react';
import levelOneBackground from '../backgrand/Level 1.png';
import boxImage from '../backgrand/box.png';
import efBoxImage from '../backgrand/ef-box.png';
import boxSfx from '../bgm/box.mp3';
import { COSMETIC_CATALOG, SHOP_COST } from '../game/CosmeticData.js';

const CATEGORY_LABELS = {
  skin: '스킨',
  item: '아이템',
};

const BOX_MODES = {
  standard: {
    label: '기본 상자',
    image: boxImage,
    rarityGroup: 'standard',
  },
  epic: {
    label: '에픽 상자',
    image: efBoxImage,
    rarityGroup: 'epic',
  },
};

const COIN_PACKS = [
  { id: 'coin_starter', label: '스타터 코인', coins: 500, bonus: 0, priceLabel: '₩1,100', badge: '입문' },
  { id: 'coin_value', label: '인기 코인', coins: 1200, bonus: 150, priceLabel: '₩3,300', badge: '인기' },
  { id: 'coin_premium', label: '프리미엄 코인', coins: 3000, bonus: 600, priceLabel: '₩7,700', badge: '보너스' },
];

const TOY_KINDS = new Set(['slime', 'cube', 'dumpling', 'wappu', 'fish', 'zombie', 'snowman', 'axolotl', 'frog', 'monster']);

function ToyPreview({ entry }) {
  return (
    <div
      className={`inventory-swatch toy-preview toy-${entry.kind}`}
      style={{
        '--toy-color': entry.previewColor ?? entry.ballColor ?? '#8ee8ff',
        '--toy-glow': entry.glowColor ?? entry.emissiveColor ?? entry.previewColor ?? '#8ee8ff',
      }}
      aria-hidden="true"
    >
      <span className="toy-shadow" />
      <span className="toy-tail" />
      <span className="toy-body">
        <i className="toy-eye left" />
        <i className="toy-eye right" />
        <i className="toy-mouth" />
        <i className="toy-nose" />
        <i className="toy-button one" />
        <i className="toy-button two" />
      </span>
      <span className="toy-head" />
      <span className="toy-hat brim" />
      <span className="toy-hat top" />
      <span className="toy-horn left" />
      <span className="toy-horn right" />
      <span className="toy-gill left a" />
      <span className="toy-gill left b" />
      <span className="toy-gill left c" />
      <span className="toy-gill right a" />
      <span className="toy-gill right b" />
      <span className="toy-gill right c" />
      <span className="toy-fin top" />
      <span className="toy-fin side" />
      <span className="toy-leg left" />
      <span className="toy-leg right" />
      <span className="toy-arm left" />
      <span className="toy-arm right" />
      <span className="toy-fold f1" />
      <span className="toy-fold f2" />
      <span className="toy-fold f3" />
      <span className="toy-drip d1" />
      <span className="toy-drip d2" />
      <span className="toy-drip d3" />
    </div>
  );
}

function InventoryPreview({ entry }) {
  if (TOY_KINDS.has(entry.kind)) {
    return <ToyPreview entry={entry} />;
  }

  if (entry.kind === 'car') {
    return (
      <div className="inventory-swatch car-preview" aria-hidden="true">
        <div className="car-preview-shadow" />
        <div className="car-preview-body" />
        <div className="car-preview-cabin" />
        <div className="car-preview-hood" />
        <div className="car-preview-hood-light left" />
        <div className="car-preview-hood-light right" />
        <div className="car-preview-wheel left front" />
        <div className="car-preview-wheel right front" />
        <div className="car-preview-wheel left rear" />
        <div className="car-preview-wheel right rear" />
      </div>
    );
  }

  if (entry.kind === 'crewmate') {
    return (
      <div className="inventory-swatch crewmate-preview" aria-hidden="true">
        <div className="crewmate-runner">
          <span className="crewmate-pack" />
          <span className="crewmate-body" />
          <span className="crewmate-visor"><i /></span>
          <span className="crewmate-leg left" />
          <span className="crewmate-leg right" />
        </div>
      </div>
    );
  }

  if (entry.kind === 'roblox') {
    return (
      <div className="inventory-swatch roblox-preview" aria-hidden="true">
        <div className="roblox-runner">
          <span className="roblox-head">
            <i className="roblox-hair" />
            <i className="roblox-eye left" />
            <i className="roblox-eye right" />
            <i className="roblox-smile" />
          </span>
          <span className="roblox-hood" />
          <span className="roblox-body"><i /></span>
          <span className="roblox-arm left" />
          <span className="roblox-arm right" />
          <span className="roblox-leg left" />
          <span className="roblox-leg right" />
        </div>
      </div>
    );
  }

  if (entry.image) {
    return (
      <div
        className="inventory-swatch image-swatch"
        style={{ backgroundImage: `url("${entry.image}")` }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`inventory-swatch orb-preview ${entry.kind === 'pumpkin' ? 'pumpkin-preview' : ''}`}
      style={{
        '--orb-color': entry.previewColor ?? entry.ballColor ?? '#ffb22e',
        '--orb-glow': entry.glowColor ?? entry.emissiveColor ?? entry.previewColor ?? '#ff8c24',
      }}
      aria-hidden="true"
    >
      <span className="orb-preview-shadow" />
      <span className="orb-preview-ball" />
    </div>
  );
}

export default function Shop({
  walletCoins,
  cosmetics,
  activeTheme,
  monetization = {},
  specialOffer = {},
  onBack,
  onDraw,
  onShowRewardAd,
  onGrantCoins,
  onAdGrantCoins,
  onPurchaseCoins,
  onPurchaseProduct,
  onShowSpecialOffer,
  onEquip,
  onUseItem,
}) {
  const [selectedCategory, setSelectedCategory] = useState('skin');
  const [skinBoxMode, setSkinBoxMode] = useState('standard');
  const [itemBoxMode, setItemBoxMode] = useState('standard');
  const [opening, setOpening] = useState(false);
  const [statusText, setStatusText] = useState('상자를 열어 보상을 획득하세요.');
  const [lastReward, setLastReward] = useState(null);
  const boxAudioRef = React.useRef(null);

  const ownedMap = cosmetics.owned[selectedCategory] ?? {};
  const selectedPool = useMemo(() => COSMETIC_CATALOG[selectedCategory] ?? [], [selectedCategory]);
  const drawCost = SHOP_COST[selectedCategory] ?? 0;
  const activeBoxMode = selectedCategory === 'item' ? itemBoxMode : skinBoxMode;
  const activeBoxConfig = BOX_MODES[activeBoxMode];
  const canDraw = walletCoins >= drawCost && !opening;

  const backdropStyle = {
    backgroundImage: `${activeTheme.backdrop}, url("${levelOneBackground}")`,
  };

  const playBoxSfx = () => {
    if (!boxAudioRef.current) {
      boxAudioRef.current = new Audio(boxSfx);
      boxAudioRef.current.preload = 'auto';
    }
    boxAudioRef.current.currentTime = 0;
    boxAudioRef.current.play().catch((error) => {
      console.log('[ShopBoxSfx] play failed:', error);
    });
  };

  const openBoxWithReward = (free = false) => {
    setOpening(true);
    setStatusText('상자를 여는 중...');
    playBoxSfx();

    window.setTimeout(() => {
      const result = onDraw(selectedCategory, {
        rarityGroup: activeBoxConfig.rarityGroup,
        free,
      });
      if (!result.success) {
        setStatusText(result.reason === 'not-enough-coins' ? '코인이 부족합니다.' : '이 상자의 새 보상을 모두 보유 중입니다.');
        setOpening(false);
        return;
      }

      setLastReward(result.reward);
      setStatusText(`${result.reward.name} 획득`);
      window.setTimeout(() => setOpening(false), 220);
    }, 760);
  };

  const handleDraw = () => {
    if (opening) return;
    openBoxWithReward(false);
  };

  const handleAdDraw = async () => {
    if (opening) return;
    setOpening(true);
    setStatusText('광고를 준비하는 중...');
    const watched = await onShowRewardAd?.('shop-box');
    if (!watched) {
      setStatusText('광고를 끝까지 시청해야 상자를 열 수 있습니다.');
      setOpening(false);
      return;
    }
    openBoxWithReward(true);
  };

  const handleAdCoins = async () => {
    if (opening) return;
    setStatusText('광고를 준비하는 중...');
    const granted = await onAdGrantCoins?.();
    setStatusText(granted ? '100 코인 획득' : '광고를 끝까지 시청해야 코인을 받을 수 있습니다.');
  };

  const handleCoinPurchase = async (pack) => {
    if (opening) return;
    setStatusText(`${pack.label} 구매 처리 중...`);
    const purchased = await onPurchaseCoins?.(pack);
    setStatusText(purchased ? `${pack.coins + pack.bonus} 코인 충전 완료` : '구매를 완료하지 못했습니다.');
  };

  const handleProductPurchase = async (productId, successText) => {
    if (opening) return;
    setStatusText('구매 처리 중...');
    const purchased = await onPurchaseProduct?.(productId);
    setStatusText(purchased ? successText : '이미 구매했거나 구매할 수 없습니다.');
  };

  return (
    <main className="screen shop-screen modern-shell refined-ui">
      <div className="menu-backdrop shop-backdrop" style={backdropStyle} />
      <div className="ambient-grid" />

      <section className="shop-panel app-panel shop-hub">
        <div className="shop-header">
          <button className="icon-button" onClick={onBack} aria-label="뒤로가기">←</button>
          <div>
            <p className="game-kicker">Shop</p>
            <h2>상점</h2>
          </div>
          <div className="shop-coin-pill">
            <span>COIN</span>
            <strong>{walletCoins}</strong>
          </div>
        </div>

        <div className="shop-tabs">
          {Object.keys(CATEGORY_LABELS).map((category) => (
            <button
              key={category}
              className={category === selectedCategory ? 'active' : ''}
              onClick={() => setSelectedCategory(category)}
            >
              {CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>

        <div className="shop-tabs shop-box-tabs">
          {Object.entries(BOX_MODES).map(([mode, config]) => (
            <button
              key={mode}
              className={mode === activeBoxMode ? 'active' : ''}
              onClick={() => (selectedCategory === 'item' ? setItemBoxMode(mode) : setSkinBoxMode(mode))}
            >
              {config.label}
            </button>
          ))}
        </div>

        <div className={`shop-stage ${opening ? 'opening' : ''}`}>
          <div className={`gacha-box ${opening ? 'opening' : ''}`}>
            <img src={activeBoxConfig.image} alt="" />
            <div className="gacha-box-glow" />
            <div className="gacha-box-spark" />
          </div>

          <div className="gacha-result">
            <span className="gacha-status">{statusText}</span>
            {lastReward && (
              <div className="reward-card">
                <strong>{lastReward.name}</strong>
                <span>{lastReward.rarity}</span>
              </div>
            )}
            <button className="primary-button draw-button" onClick={handleDraw} disabled={!canDraw}>
              {drawCost} 코인으로 열기
            </button>
            <button className="draw-button ad-draw-button" onClick={handleAdDraw} disabled={opening}>
              광고 보고 열기
            </button>
            <button className="shop-grant-button" onClick={handleAdCoins}>광고 보고 100 코인</button>
            {import.meta.env.DEV && (
              <button className="shop-grant-button" onClick={onGrantCoins}>개발용 100 코인</button>
            )}
          </div>
        </div>

        <div className="inventory-panel">
          <div className="inventory-title">
            <h3>보유 목록</h3>
            <span>{CATEGORY_LABELS[selectedCategory]} 컬렉션</span>
          </div>

          <div className="inventory-grid">
            {selectedPool.map((entry) => {
              const count = ownedMap[entry.id] ?? 0;
              const equipped = cosmetics.equipped[selectedCategory] === entry.id;
              const isConsumable = entry.kind === 'revive' || entry.kind === 'powerup';
              const canUse = count > 0 && entry.kind === 'powerup';

              return (
                <article key={entry.id} className={`inventory-item ${equipped ? 'equipped' : ''}`}>
                  <InventoryPreview entry={entry} />

                  <div className="inventory-copy">
                    <strong>{entry.name}</strong>
                    <span>{entry.rarity}</span>
                  </div>

                  <div className={`inventory-actions ${isConsumable ? '' : 'single-action'}`}>
                    {isConsumable && <small>{count > 0 ? `x${count}` : '0'}</small>}
                    <button
                      disabled={count === 0 || (isConsumable && !canUse)}
                      onClick={() => {
                        if (canUse) {
                          onUseItem?.(entry.id);
                          return;
                        }
                        onEquip(selectedCategory, entry.id);
                      }}
                    >
                      {canUse ? '사용' : (isConsumable ? '소모품' : (equipped ? '장착 중' : '장착'))}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <section className="coin-purchase-panel" aria-label="코인 구매">
          <div className="coin-purchase-title">
            <div>
              <p className="game-kicker">Coin Store</p>
              <h3>코인 충전</h3>
            </div>
            <span>Google Play 상품 준비용</span>
          </div>

          <div className="premium-pack-grid">
            <button
              className="premium-pack-card ad-free-card"
              type="button"
              onClick={() => handleProductPurchase('ad_remove', '광고 제거가 적용되었습니다.')}
              disabled={opening || monetization.adFree}
            >
              <span>광고 제거</span>
              <strong>{monetization.adFree ? '구매 완료' : '₩3,300'}</strong>
              <small>일반 전면광고 제거, 보상형 광고는 선택 유지</small>
            </button>

            {!monetization.starterPack && (
              <button
                className="premium-pack-card starter-pack-card"
                type="button"
                onClick={() => handleProductPurchase('starter_pack', '초보자 패키지 지급 완료')}
                disabled={opening}
              >
                <span>초보자 패키지</span>
                <strong>₩4,400</strong>
                <small>1,800 코인 + 부활권 3 + 보호막 3 + 자석 3</small>
              </button>
            )}

            {specialOffer.active && !monetization.specialDeal && (
              <button
                className="premium-pack-card special-mini-card"
                type="button"
                onClick={onShowSpecialOffer}
                disabled={opening}
              >
                <span>오늘의 특가</span>
                <strong>{specialOffer.timeLabel}</strong>
                <small>팝업 다시 보기</small>
              </button>
            )}
          </div>

          <div className="coin-pack-grid">
            {COIN_PACKS.map((pack) => (
              <button
                key={pack.id}
                className="coin-pack-card"
                type="button"
                onClick={() => handleCoinPurchase(pack)}
                disabled={opening}
              >
                <span className="coin-pack-badge">{pack.badge}</span>
                <strong>{pack.coins + pack.bonus} 코인</strong>
                <small>{pack.bonus > 0 ? `기본 ${pack.coins} + 보너스 ${pack.bonus}` : '기본 패키지'}</small>
                <em>{pack.priceLabel}</em>
              </button>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
