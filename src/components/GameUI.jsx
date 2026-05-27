import React, { useEffect, useState } from 'react';
import VolumeSlider from './VolumeSlider.jsx';
import reviveImage from '../backgrand/kill.png';
import shieldImage from '../backgrand/shield.png';
import magnetImage from '../backgrand/magnet.png';
import timeImage from '../backgrand/time.png';

function renderStars(stars = 0) {
  return Array.from({ length: 3 }, (_, index) => (
    <span key={index} className={index < stars ? 'star filled' : 'star'}>★</span>
  ));
}

function ItemButton({ image, label, count, time, onClick, disabled }) {
  return (
    <button className="item-button" disabled={disabled} onClick={onClick}>
      <img src={image} alt="" />
      <span className="item-button-text">
        <strong>{label}</strong>
        <em>
          x{count}
          {time > 0 ? ` · ${time}s` : ''}
        </em>
      </span>
    </button>
  );
}

export default function GameUI({
  coins,
  failed,
  cleared,
  clearStars = 0,
  clearCoins = 0,
  clearTotalCoins = 0,
  clearBonusClaimed = false,
  reviveCount,
  reviveCountdown,
  itemCounts = {},
  onUseItem,
  magnetSeconds = 0,
  slowSeconds = 0,
  debug,
  setDebug,
  volume,
  onVolumeChange,
  onRetry,
  onRevive,
  onBackToMenu,
  hasNextStage,
  onNextStage,
  onDoubleCoins,
  isEndless = false,
  endlessDistance = 0,
  endlessBest = 0,
  endlessNewBest = false,
  debugInfo,
}) {
  const [clearStep, setClearStep] = useState('reward');
  const canRevive = failed && reviveCount > 0 && !reviveCountdown;
  const canAdRevive = failed && !reviveCountdown;
  const canDoubleCoins = cleared && clearCoins > 0 && !clearBonusClaimed;
  const shieldCount = itemCounts.shield ?? 0;
  const magnetCount = itemCounts.magnet ?? 0;
  const slowTimeCount = itemCounts['slow-time'] ?? 0;

  useEffect(() => {
    if (cleared) setClearStep('reward');
  }, [cleared]);

  const chooseSingleReward = () => {
    setClearStep('actions');
  };

  const chooseDoubleReward = async () => {
    const doubled = await onDoubleCoins?.();
    if (doubled) setClearStep('actions');
  };

  return (
    <div className="game-ui">
      <div className="coin-counter" aria-label="코인">
        <span />
        <strong>{coins}</strong>
      </div>

      {isEndless && (
        <div className="endless-counter" aria-label="무한 모드 기록">
          <span>RUN</span>
          <strong>{endlessDistance}m</strong>
          <small>BEST {endlessBest}m</small>
        </div>
      )}

      <div className="item-strip">
        <ItemButton image={shieldImage} label="보호막" count={shieldCount} onClick={() => onUseItem?.('shield')} disabled={shieldCount <= 0} />
        <ItemButton image={magnetImage} label="자석" count={magnetCount} time={magnetSeconds} onClick={() => onUseItem?.('magnet')} disabled={magnetCount <= 0} />
        <ItemButton image={timeImage} label="슬로우" count={slowTimeCount} time={slowSeconds} onClick={() => onUseItem?.('slow-time')} disabled={slowTimeCount <= 0} />
      </div>

      <div className="hud top-right">
        <VolumeSlider volume={volume} onChange={onVolumeChange} compact />
        <label className="debug-toggle">
          <input type="checkbox" checked={debug} onChange={(event) => setDebug(event.target.checked)} />
          디버그
        </label>
      </div>

      {debug && <pre className="debug-panel">{debugInfo}</pre>}

      {reviveCountdown && (
        <div className="countdown-overlay">
          <strong>{reviveCountdown}</strong>
        </div>
      )}

      {failed && (
        <div className="failure-overlay">
          <div className="result-modal revive-modal">
            <p className="game-kicker">{canRevive ? 'Revive' : 'Game Over'}</p>
            <h2>{canRevive ? '부활할까요?' : '실패'}</h2>
            {canRevive && (
              <div className="revive-offer">
                <img src={reviveImage} alt="" />
                <span>부활권 {reviveCount}개 보유</span>
              </div>
            )}
            {!canRevive && reviveCount > 0 && (
              <p className="result-note">부활권은 있지만 지금은 사용할 수 없습니다.</p>
            )}
            {isEndless && (
              <div className="endless-result">
                <span>{endlessNewBest ? 'NEW BEST' : 'DISTANCE'}</span>
                <strong>{endlessDistance}m</strong>
                <small>최고 기록 {endlessBest}m</small>
              </div>
            )}
            <div className="failure-actions">
              <button className="primary-button" onClick={() => onRevive?.()} disabled={!canRevive}>부활권 사용</button>
              <button onClick={() => onRevive?.({ useAd: true })} disabled={!canAdRevive}>광고 보고 부활</button>
              <button onClick={onRetry}>다시하기</button>
              <button onClick={onBackToMenu}>메뉴</button>
            </div>
          </div>
        </div>
      )}

      {cleared && (
        <div className="failure-overlay clear-overlay">
          <div className="result-modal">
            <p className="game-kicker">Stage Clear</p>
            <h2>클리어</h2>
            <div className="clear-stars" aria-label={`별 ${clearStars}개`}>
              {renderStars(clearStars)}
            </div>
            <p className="clear-summary">
              {clearTotalCoins > 0 ? `코인 ${clearCoins}/${clearTotalCoins}` : '코인 기록 없음'}
            </p>
            {clearStep === 'reward' ? (
              <div className="clear-reward-choice">
                <button onClick={chooseSingleReward}>
                  <strong>1배로 받기</strong>
                  <span>{clearCoins} 코인</span>
                </button>
                {canDoubleCoins ? (
                  <button className="primary-button" onClick={chooseDoubleReward}>
                    <strong>광고 보고 2배</strong>
                    <span>{clearCoins * 2} 코인</span>
                  </button>
                ) : (
                  <button className="primary-button" onClick={chooseSingleReward}>
                    <strong>보상 확인</strong>
                    <span>{clearCoins} 코인</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="failure-actions clear-next-actions">
                {hasNextStage && (
                  <button className="primary-button" onClick={onNextStage}>다음 스테이지</button>
                )}
                <button onClick={onRetry}>다시하기</button>
                <button onClick={onBackToMenu}>메인</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
