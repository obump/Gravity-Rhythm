import React from 'react';
import { stages } from '../game/StageData.js';

const STAGE_DESCRIPTIONS = {
  stage1: '기본 턴과 박자를 익히는 입문 코스',
  stage2: '속도와 리듬 전환이 늘어나는 코스',
  stage3: '길이 좁아지고 반응 속도가 빨라지는 코스',
  stage4: '어둠 속에서 길을 읽는 리빌 코스',
  stage5: '짧은 길과 공포 연출이 압박하는 코스',
  stage6: '빗속 도로에서 점프 장애물을 피하는 코스',
  stage7: '좌우 지그재그가 빠르게 이어지는 코스',
  stage8: '벽타기가 섞이는 나선형 코스',
  stage9: '짧은 꺾임으로 방향 감각을 흔드는 미로',
  stage10: '반전 패턴을 기억해야 하는 계단 코스',
  stage11: '짧은 턴이 연속으로 몰아치는 슬라럼',
  stage12: '벽 이동과 점프가 함께 나오는 템포 코스',
  stage13: '긴 직선 뒤 급커브가 이어지는 스위치백',
  stage14: '2비트와 4비트가 교차하는 박자 코스',
  stage15: '흔들리는 흐름을 따라가는 네온 코스',
  stage16: '비와 점프 타이밍이 겹치는 고속 코스',
  stage17: '후반 집중력이 필요한 미로형 코스',
  stage18: '바닥과 벽을 오가는 무중력 코스',
  stage19: '시야 제한 속에서 이어지는 릴레이',
  stage20: '모든 기믹이 섞이는 최종 코어',
};

function renderStars(stars = 0) {
  return Array.from({ length: 3 }, (_, index) => (
    <span key={index} className={index < stars ? 'star filled' : 'star'}>★</span>
  ));
}

export default function StageSelect({ onBack, onSelect, starsByStage = {} }) {
  const stageIds = Object.keys(stages).filter((stageId) => stageId !== 'endless');
  const clearedCount = stageIds.filter((stageId) => (starsByStage?.[stageId] ?? 0) > 0).length;

  return (
    <main className="screen stage-screen modern-shell refined-ui">
      <section className="stage-panel app-panel stage-select-hub refined-stage">
        <div className="panel-header stage-header">
          <button className="icon-button" onClick={onBack} aria-label="뒤로가기">←</button>
          <div>
            <p className="game-kicker">Stage Select</p>
            <h2>스테이지</h2>
          </div>
          <div className="progress-pill">
            <strong>{clearedCount}</strong>
            <span>/ {stageIds.length}</span>
          </div>
        </div>

        <div className="stage-summary">
          <strong>진행도</strong>
          <div className="stage-progress-track">
            <span style={{ width: `${(clearedCount / stageIds.length) * 100}%` }} />
          </div>
        </div>

        <div className="stage-list stage-card-grid">
          {stageIds.map((stageId, index) => {
            const stars = starsByStage?.[stageId] ?? 0;
            const stageNumber = Number(stageId.replace('stage', ''));
            const tier = stageNumber >= 16 ? 'Expert' : stageNumber >= 10 ? 'Hard' : stageNumber >= 5 ? 'Normal' : 'Easy';

            return (
              <button key={stageId} className={`stage-card tier-${tier.toLowerCase()}`} onClick={() => onSelect(stageId)}>
                <div className="stage-card-top">
                  <span className="stage-badge">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{stages[stageId].title}</strong>
                    <em>{tier}</em>
                  </div>
                </div>
                <p>{STAGE_DESCRIPTIONS[stageId]}</p>
                <div className="stage-meta">
                  <div className="stage-stars" aria-label={`별 ${stars}개`}>
                    {renderStars(stars)}
                  </div>
                  <small>{stars > 0 ? '클리어' : '도전 가능'}</small>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
