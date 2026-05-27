import React, { useState } from 'react';
import levelOneBackground from '../backgrand/Level 1.png';

const steps = [
  {
    title: '자동 이동',
    text: '캐릭터는 계속 앞으로 움직입니다. 화면을 보며 다음 길을 미리 읽는 게 중요합니다.',
    hint: '멈추지 않고 리듬에 맞춰 진행합니다.',
    scene: 'straight',
  },
  {
    title: '턴 타이밍',
    text: '코너에 도착할 때 입력하면 방향이 바뀝니다. 너무 이르거나 늦으면 그대로 지나갑니다.',
    hint: '턴 구간은 짧게 반응하는 게 좋습니다.',
    scene: 'turn',
  },
  {
    title: '좁은 길',
    text: '길이 좁아지는 구간에서는 중심을 잘 보고 이동해야 합니다. 시야가 좁을수록 더 빠르게 읽어야 합니다.',
    hint: '작은 오차도 크게 느껴집니다.',
    scene: 'wall',
  },
  {
    title: '낙하 구간',
    text: '길이 끊기면 그대로 떨어집니다. 부활권을 모아 두면 다시 이어서 진행할 수 있습니다.',
    hint: '끝까지 가려면 안전 지점 관리가 중요합니다.',
    scene: 'fall',
  },
];

export default function Tutorial({ onBack, onStart }) {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const isLast = index === steps.length - 1;

  const goNext = () => {
    if (isLast) onStart();
    else setIndex((current) => current + 1);
  };

  return (
    <main className="screen tutorial-screen">
      <div
        className="menu-backdrop"
        style={{ backgroundImage: `linear-gradient(rgba(8, 10, 20, 0.22), rgba(8, 10, 20, 0.7)), url("${levelOneBackground}")` }}
      />
      <div className="ambient-grid" />

      <section className="tutorial-panel app-panel">
        <div className="tutorial-header">
          <button className="icon-button" onClick={onBack}>뒤로</button>
          <span>{index + 1} / {steps.length}</span>
        </div>

        <div className={`tutorial-visual ${step.scene}`}>
          <div className="tutorial-track main-track" />
          <div className="tutorial-track turn-track" />
          <div className="tutorial-wall" />
          <div className="tutorial-ball" />
          <div className="tutorial-tap">TAP</div>
          <div className="tutorial-beats">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>

        <div className="tutorial-copy">
          <p className="game-kicker">How To Play</p>
          <h2>{step.title}</h2>
          <p>{step.text}</p>
          <strong>{step.hint}</strong>
        </div>

        <div className="tutorial-dots" aria-hidden="true">
          {steps.map((item, dotIndex) => (
            <span key={item.title} className={dotIndex === index ? 'active' : ''} />
          ))}
        </div>

        <div className="tutorial-actions">
          <button
            disabled={index === 0}
            onClick={() => setIndex((current) => Math.max(0, current - 1))}
          >
            이전
          </button>
          <button className="primary-button" onClick={goNext}>
            {isLast ? '게임 시작' : '다음'}
          </button>
        </div>
      </section>
    </main>
  );
}
