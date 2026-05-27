import React from 'react';
import levelOneBackground from '../backgrand/Level 1.png';

export default function MainMenu({
  walletCoins,
  endlessBest = 0,
  activeTheme,
  onStart,
  onEndless,
  onTutorial,
  onThemeShop,
}) {
  const backdropStyle = {
    backgroundImage: `${activeTheme.backdrop}, url("${levelOneBackground}")`,
  };

  return (
    <main className="screen menu-screen modern-shell refined-ui">
      <div className="menu-backdrop" style={backdropStyle} />
      <div className="ambient-grid" />
      <div className="menu-lane lane-one" />
      <div className="menu-lane lane-two" />

      <section className="menu-panel menu-panel-wide home-hub refined-home">
        <div className="menu-copy">
          <div className="menu-topbar">
            <div className="menu-wallet">
              <span>COIN</span>
              <strong>{walletCoins}</strong>
            </div>
            <div className="menu-season">SEASON 01</div>
          </div>

          <div className="menu-title-block">
            <p className="game-kicker">Gravity Rhythm</p>
            <h1>Gravity Rhythm</h1>
          </div>

          <div className="home-stats" aria-label="플레이 정보">
            <div>
              <span>20</span>
              <small>Stages</small>
            </div>
            <div>
              <span>3★</span>
              <small>Clear Rank</small>
            </div>
            <div>
              <span>{endlessBest}m</span>
              <small>Best Run</small>
            </div>
          </div>

          <div className="menu-actions">
            <div className="main-button-stack">
              <button className="primary-button start-button" onClick={onStart}>
                <span>플레이</span>
                <em>스테이지 선택</em>
              </button>
              <button className="endless-button" onClick={onEndless}>
                <span>무한 모드</span>
                <em>최고 기록 {endlessBest}m</em>
              </button>
              <button onClick={onThemeShop}>
                <span>상점</span>
                <em>스킨과 아이템</em>
              </button>
              <button onClick={onTutorial}>
                <span>튜토리얼</span>
                <em>조작 연습</em>
              </button>
            </div>
          </div>
        </div>

        <div className="mobile-showcase horizontal-showcase" aria-hidden="true">
          <div className="showcase-ring" />
          <div className="showcase-ball" />
          <div className="showcase-track" />
          <div className="showcase-block block-left" />
          <div className="showcase-block block-right" />
        </div>
      </section>
    </main>
  );
}
