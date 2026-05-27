import * as THREE from 'three';

const directions = {
  north: new THREE.Vector3(0, 0, -1),
  east: new THREE.Vector3(1, 0, 0),
  south: new THREE.Vector3(0, 0, 1),
  west: new THREE.Vector3(-1, 0, 0),
  up: new THREE.Vector3(0, 1, 0),
  down: new THREE.Vector3(0, -1, 0),
};

const surfaceNormals = {
  floor: new THREE.Vector3(0, 1, 0),
  leftWall: new THREE.Vector3(1, 0, 0),
  rightWall: new THREE.Vector3(-1, 0, 0),
};

const oppositeDirections = {
  north: 'south',
  south: 'north',
  east: 'west',
  west: 'east',
  up: 'down',
  down: 'up',
};

function safeDirection(requested, incoming, fallback = 'north') {
  if (oppositeDirections[incoming] !== requested) return requested;
  if (fallback !== incoming && oppositeDirections[incoming] !== fallback) return fallback;
  return incoming === 'north' || incoming === 'south' ? 'east' : 'north';
}

const stageOneTurns = [
  { beat: 4, out: 'east' },
  { beat: 8, out: 'north' },
  { beat: 12, out: 'east' },
  { beat: 16, out: 'north' },
  { beat: 20, out: 'west' },
  { beat: 24, out: 'north' },
  { beat: 28, out: 'up', surface: 'leftWall' },
  { beat: 32, out: 'north', surface: 'leftWall' },
  { beat: 36, out: 'down', surface: 'leftWall' },
  { beat: 40, out: 'east' },
  { beat: 44, out: 'north' },
  { beat: 48, out: 'east' },
  { beat: 52, out: 'north' },
  { beat: 56, out: 'up', surface: 'rightWall' },
  { beat: 60, out: 'north', surface: 'rightWall' },
  { beat: 64, out: 'down', surface: 'rightWall' },
  { beat: 68, out: 'west' },
  { beat: 72, out: 'north' },
  { beat: 76, out: 'east' },
  { beat: 80, out: 'north' },
  { beat: 84, out: 'west' },
  { beat: 88, out: 'north' },
  { beat: 92, out: 'east' },
  { beat: 96, out: 'north' },
  { beat: 100, out: 'west' },
  { beat: 104, out: 'north' },
];

const stageTwoTurns = [
  { beat: 3, out: 'east' },
  { beat: 6, out: 'north' },
  { beat: 9, out: 'west' },
  { beat: 12, out: 'north' },
  { beat: 16, out: 'east' },
  { beat: 19, out: 'south' },
  { beat: 22, out: 'east' },
  { beat: 26, out: 'north' },
  { beat: 30, out: 'up', surface: 'leftWall' },
  { beat: 34, out: 'north', surface: 'leftWall' },
  { beat: 37, out: 'down', surface: 'leftWall' },
  { beat: 41, out: 'east' },
  { beat: 44, out: 'north' },
  { beat: 47, out: 'west' },
  { beat: 51, out: 'north' },
  { beat: 55, out: 'up', surface: 'rightWall' },
  { beat: 58, out: 'north', surface: 'rightWall' },
  { beat: 62, out: 'down', surface: 'rightWall' },
  { beat: 65, out: 'west' },
  { beat: 68, out: 'north' },
  { beat: 71, out: 'east' },
  { beat: 74, out: 'north' },
  { beat: 78, out: 'west' },
  { beat: 81, out: 'south' },
  { beat: 84, out: 'west' },
  { beat: 88, out: 'north' },
  { beat: 92, out: 'east' },
  { beat: 96, out: 'north' },
  { beat: 100, out: 'west' },
  { beat: 104, out: 'north' },
  { beat: 108, out: 'east' },
  { beat: 112, out: 'north' },
];

const stageThreeTurns = [
  { beat: 3, out: 'east' },
  { beat: 5, out: 'north' },
  { beat: 8, out: 'west' },
  { beat: 10, out: 'north' },
  { beat: 13, out: 'east' },
  { beat: 16, out: 'south' },
  { beat: 18, out: 'east' },
  { beat: 21, out: 'north' },
  { beat: 24, out: 'west' },
  { beat: 27, out: 'north' },
  { beat: 30, out: 'up', surface: 'leftWall' },
  { beat: 33, out: 'north', surface: 'leftWall' },
  { beat: 36, out: 'down', surface: 'leftWall' },
  { beat: 39, out: 'east' },
  { beat: 42, out: 'north' },
  { beat: 45, out: 'east' },
  { beat: 48, out: 'south' },
  { beat: 51, out: 'east' },
  { beat: 54, out: 'up', surface: 'rightWall' },
  { beat: 57, out: 'north', surface: 'rightWall' },
  { beat: 60, out: 'down', surface: 'rightWall' },
  { beat: 63, out: 'north' },
  { beat: 66, out: 'west' },
  { beat: 69, out: 'north' },
  { beat: 72, out: 'east' },
  { beat: 75, out: 'north' },
  { beat: 78, out: 'west' },
  { beat: 81, out: 'south' },
  { beat: 84, out: 'west' },
  { beat: 87, out: 'north' },
  { beat: 90, out: 'east' },
  { beat: 93, out: 'north' },
  { beat: 96, out: 'west' },
  { beat: 99, out: 'north' },
  { beat: 102, out: 'east' },
  { beat: 105, out: 'north' },
  { beat: 108, out: 'west' },
  { beat: 111, out: 'north' },
  { beat: 114, out: 'east' },
  { beat: 117, out: 'north' },
];

const stageFourTurns = [
  { beat: 3, out: 'east' },
  { beat: 6, out: 'north' },
  { beat: 9, out: 'west' },
  { beat: 12, out: 'north' },
  { beat: 15, out: 'east' },
  { beat: 18, out: 'north' },
  { beat: 21, out: 'east' },
  { beat: 24, out: 'south' },
  { beat: 27, out: 'east' },
  { beat: 30, out: 'north' },
  { beat: 33, out: 'up', surface: 'leftWall' },
  { beat: 36, out: 'north', surface: 'leftWall' },
  { beat: 39, out: 'down', surface: 'leftWall' },
  { beat: 42, out: 'west' },
  { beat: 45, out: 'north' },
  { beat: 48, out: 'east' },
  { beat: 51, out: 'north' },
  { beat: 54, out: 'west' },
  { beat: 57, out: 'south' },
  { beat: 60, out: 'west' },
  { beat: 63, out: 'north' },
  { beat: 66, out: 'up', surface: 'rightWall' },
  { beat: 69, out: 'north', surface: 'rightWall' },
  { beat: 72, out: 'down', surface: 'rightWall' },
  { beat: 75, out: 'east' },
  { beat: 78, out: 'north' },
  { beat: 81, out: 'west' },
  { beat: 84, out: 'north' },
  { beat: 87, out: 'east' },
  { beat: 90, out: 'north' },
  { beat: 93, out: 'west' },
  { beat: 96, out: 'north' },
  { beat: 99, out: 'east' },
  { beat: 102, out: 'south' },
  { beat: 105, out: 'east' },
  { beat: 108, out: 'north' },
  { beat: 111, out: 'west' },
  { beat: 114, out: 'north' },
  { beat: 117, out: 'east' },
  { beat: 120, out: 'north' },
  { beat: 123, out: 'west' },
  { beat: 126, out: 'south' },
  { beat: 129, out: 'west' },
  { beat: 132, out: 'north' },
  { beat: 135, out: 'east' },
  { beat: 138, out: 'north' },
];

const stageFiveTurns = [
  { beat: 3, out: 'east' },
  { beat: 6, out: 'north' },
  { beat: 9, out: 'west' },
  { beat: 12, out: 'north' },
  { beat: 15, out: 'east' },
  { beat: 18, out: 'south' },
  { beat: 21, out: 'east' },
  { beat: 24, out: 'north' },
  { beat: 27, out: 'up', surface: 'leftWall' },
  { beat: 30, out: 'north', surface: 'leftWall' },
  { beat: 33, out: 'down', surface: 'leftWall' },
  { beat: 36, out: 'west' },
  { beat: 39, out: 'north' },
  { beat: 42, out: 'east' },
  { beat: 45, out: 'north' },
  { beat: 48, out: 'west' },
  { beat: 51, out: 'south' },
  { beat: 54, out: 'west' },
  { beat: 57, out: 'north' },
  { beat: 60, out: 'up', surface: 'rightWall' },
  { beat: 63, out: 'north', surface: 'rightWall' },
  { beat: 66, out: 'down', surface: 'rightWall' },
  { beat: 69, out: 'east' },
  { beat: 72, out: 'north' },
  { beat: 75, out: 'west' },
  { beat: 78, out: 'north' },
  { beat: 81, out: 'east' },
  { beat: 84, out: 'south' },
  { beat: 87, out: 'east' },
  { beat: 90, out: 'north' },
  { beat: 93, out: 'west' },
  { beat: 96, out: 'north' },
  { beat: 99, out: 'east' },
  { beat: 102, out: 'north' },
  { beat: 105, out: 'west' },
  { beat: 108, out: 'south' },
  { beat: 111, out: 'west' },
  { beat: 114, out: 'north' },
  { beat: 117, out: 'east' },
  { beat: 120, out: 'north' },
  { beat: 123, out: 'west' },
  { beat: 126, out: 'north' },
  { beat: 129, out: 'east' },
  { beat: 132, out: 'south' },
  { beat: 135, out: 'east' },
  { beat: 138, out: 'north' },
  { beat: 141, out: 'west' },
  { beat: 144, out: 'north' },
];

const stageSixTurns = [
  { beat: 3, out: 'east' },
  { beat: 6, out: 'north' },
  { beat: 9, out: 'west' },
  { beat: 12, out: 'north' },
  { beat: 15, out: 'east' },
  { beat: 18, out: 'south' },
  { beat: 21, out: 'east' },
  { beat: 24, out: 'north' },
  { beat: 27, out: 'west' },
  { beat: 30, out: 'north' },
  { beat: 33, out: 'up', surface: 'leftWall' },
  { beat: 36, out: 'north', surface: 'leftWall' },
  { beat: 39, out: 'down', surface: 'leftWall' },
  { beat: 42, out: 'east' },
  { beat: 45, out: 'north' },
  { beat: 48, out: 'west' },
  { beat: 51, out: 'north' },
  { beat: 54, out: 'east' },
  { beat: 57, out: 'south' },
  { beat: 60, out: 'east' },
  { beat: 63, out: 'north' },
  { beat: 66, out: 'up', surface: 'rightWall' },
  { beat: 69, out: 'north', surface: 'rightWall' },
  { beat: 72, out: 'down', surface: 'rightWall' },
  { beat: 75, out: 'west' },
  { beat: 78, out: 'north' },
  { beat: 81, out: 'east' },
  { beat: 84, out: 'north' },
  { beat: 87, out: 'west' },
  { beat: 90, out: 'south' },
  { beat: 93, out: 'west' },
  { beat: 96, out: 'north' },
  { beat: 99, out: 'east' },
  { beat: 102, out: 'north' },
  { beat: 105, out: 'west' },
  { beat: 108, out: 'north' },
  { beat: 111, out: 'east' },
  { beat: 114, out: 'south' },
  { beat: 117, out: 'east' },
  { beat: 120, out: 'north' },
  { beat: 123, out: 'west' },
  { beat: 126, out: 'north' },
  { beat: 129, out: 'east' },
  { beat: 132, out: 'north' },
  { beat: 135, out: 'west' },
  { beat: 138, out: 'north' },
  { beat: 141, out: 'east' },
  { beat: 144, out: 'north' },
  { beat: 147, out: 'west' },
  { beat: 150, out: 'north' },
];

function patternedTurns({
  startBeat = 3,
  repeats,
  pattern,
  beatSteps,
  wallEvery = 0,
  wallSide = 'leftWall',
}) {
  const turns = [];
  let beat = 0;
  let patternIndex = 0;
  let incoming = 'north';

  for (let i = 0; i < repeats; i += 1) {
    const step = beatSteps[i % beatSteps.length];
    beat += i === 0 ? startBeat : step;

    if (wallEvery > 0 && i > 0 && i % wallEvery === 0) {
      const surface = (i / wallEvery) % 2 === 0 ? 'rightWall' : wallSide;
      turns.push({ beat, out: 'up', surface });
      incoming = 'up';
      beat += step;
      const wallOut = safeDirection(pattern[patternIndex % pattern.length], incoming, 'north');
      turns.push({ beat, out: wallOut, surface });
      incoming = wallOut;
      beat += step;
      turns.push({ beat, out: 'down', surface });
      incoming = 'down';
      patternIndex += 1;
      continue;
    }

    const out = safeDirection(pattern[patternIndex % pattern.length], incoming, 'north');
    turns.push({ beat, out });
    incoming = out;
    patternIndex += 1;
  }

  return turns;
}

const endlessTurns = patternedTurns({
  repeats: 360,
  pattern: ['east', 'north', 'west', 'north', 'east', 'south', 'east', 'north', 'west', 'north', 'west', 'south'],
  beatSteps: [2, 3, 2, 2, 3, 4],
  wallEvery: 0,
  startBeat: 3,
});

function buildStage({
  id,
  title,
  bpm,
  speed,
  blockSize,
  turnRadius,
  finishRadius,
  finalLength,
  turns,
  mechanics = {},
  themeNote = '',
}) {
  const beatDuration = 60 / bpm;
  const ballRideHeight = 0.5;
  const turnPoints = [];
  const pathPoints = [new THREE.Vector3(0, ballRideHeight, 0)];
  const pathSegments = [];
  let position = new THREE.Vector3(0, ballRideHeight, 0);
  let incoming = directions.north.clone();
  let surfaceNormal = surfaceNormals.floor.clone();
  let previousBeat = 0;

  for (const plan of turns) {
    const segmentBeats = plan.beat - previousBeat;
    const segmentLength = segmentBeats * beatDuration * speed;
    const turnPosition = position.clone().add(incoming.clone().multiplyScalar(segmentLength));
    const outgoing = directions[plan.out].clone().normalize();
    const outgoingSurfaceNormal = surfaceNormals[plan.surface ?? 'floor'].clone();
    pathSegments.push({
      start: position.toArray(),
      end: turnPosition.toArray(),
      surfaceNormal: surfaceNormal.toArray(),
    });
    turnPoints.push({
      position: turnPosition.toArray(),
      incomingDirection: incoming.toArray(),
      outgoingDirection: outgoing.toArray(),
      incomingSurfaceNormal: surfaceNormal.toArray(),
      outgoingSurfaceNormal: outgoingSurfaceNormal.toArray(),
      songTime: plan.beat * beatDuration,
      beatIndex: plan.beat,
    });
    pathPoints.push(turnPosition.clone());
    position = turnPosition;
    incoming = outgoing;
    surfaceNormal = outgoingSurfaceNormal;
    previousBeat = plan.beat;
  }

  const endPosition = position.clone().add(incoming.clone().multiplyScalar(finalLength));
  pathSegments.push({
    start: position.toArray(),
    end: endPosition.toArray(),
    surfaceNormal: surfaceNormal.toArray(),
  });
  pathPoints.push(endPosition);

  return {
    id,
    title,
    bpm,
    speed,
    blockSize,
    ballRideHeight,
    startPosition: pathPoints[0].toArray(),
    startDirection: directions.north.toArray(),
    startSurfaceNormal: surfaceNormals.floor.toArray(),
    turnRadius,
    perfectWindow: 0.1,
    goodWindow: 0.24,
    finishPosition: endPosition.toArray(),
    finishRadius,
    turnPoints,
    pathPoints: pathPoints.map((point) => point.toArray()),
    pathSegments,
    mechanics,
    themeNote,
  };
}

export const stages = {
  stage1: buildStage({
    id: 'stage1',
    title: '스테이지 1',
    bpm: 110,
    speed: 3.05,
    blockSize: 1.35,
    turnRadius: 1.08,
    finishRadius: 1.25,
    finalLength: 7,
    turns: stageOneTurns,
  }),
  stage2: buildStage({
    id: 'stage2',
    title: '스테이지 2',
    bpm: 124,
    speed: 3.55,
    blockSize: 1.26,
    turnRadius: 0.98,
    finishRadius: 1.16,
    finalLength: 8,
    turns: stageTwoTurns,
  }),
  stage3: buildStage({
    id: 'stage3',
    title: '스테이지 3',
    bpm: 138,
    speed: 4.15,
    blockSize: 1.04,
    turnRadius: 0.82,
    finishRadius: 1.02,
    finalLength: 8,
    turns: stageThreeTurns,
  }),
  stage4: buildStage({
    id: 'stage4',
    title: '스테이지 4',
    bpm: 146,
    speed: 4.85,
    blockSize: 0.96,
    turnRadius: 0.78,
    finishRadius: 0.94,
    finalLength: 11,
    turns: stageFourTurns,
    mechanics: { reveal: true },
    themeNote: '길이 가까이 갈수록 서서히 드러나는 블루프린트 테마',
  }),
  stage5: buildStage({
    id: 'stage5',
    title: '스테이지 5',
    bpm: 154,
    speed: 5.1,
    blockSize: 0.96,
    turnRadius: 0.76,
    finishRadius: 0.92,
    finalLength: 12,
    turns: stageFiveTurns,
    mechanics: { reveal: true, horror: true, ghosts: true },
    themeNote: '짧은 길과 튀어나오는 장애물이 압박하는 공포 테마',
  }),
  stage6: buildStage({
    id: 'stage6',
    title: '스테이지 6',
    bpm: 162,
    speed: 3.05,
    blockSize: 0.94,
    turnRadius: 0.74,
    finishRadius: 0.9,
    finalLength: 13,
    turns: stageSixTurns,
    mechanics: { rain: true, road: true, jumpObstacles: true },
    themeNote: '빗속 도로에서 콘을 점프로 피하는 질주 테마',
  }),
  stage7: buildStage({
    id: 'stage7',
    title: '지그재그 골목',
    bpm: 168,
    speed: 3.35,
    blockSize: 0.9,
    turnRadius: 0.72,
    finishRadius: 0.88,
    finalLength: 12,
    turns: patternedTurns({ repeats: 54, pattern: ['east', 'north', 'west', 'north', 'east', 'north'], beatSteps: [2, 3, 2, 3], wallEvery: 14 }),
    themeNote: '좌우로 꺾이는 지그재그 초반 고속 리듬',
  }),
  stage8: buildStage({
    id: 'stage8',
    title: '나선 계단',
    bpm: 172,
    speed: 3.55,
    blockSize: 0.88,
    turnRadius: 0.7,
    finishRadius: 0.86,
    finalLength: 12,
    turns: patternedTurns({ repeats: 56, pattern: ['east', 'north', 'west', 'north', 'west', 'north', 'east', 'north'], beatSteps: [3, 2, 3, 2], wallEvery: 11 }),
    themeNote: '벽타기가 자주 섞이는 위로 감기는 나선형 코스',
  }),
  stage9: buildStage({
    id: 'stage9',
    title: '자석 미로',
    bpm: 176,
    speed: 3.55,
    blockSize: 0.86,
    turnRadius: 0.68,
    finishRadius: 0.84,
    finalLength: 13,
    turns: patternedTurns({ repeats: 46, pattern: ['east', 'north', 'east', 'south', 'east', 'north', 'west', 'north'], beatSteps: [3, 2, 3, 4], wallEvery: 13 }),
    themeNote: '짧은 꺾임으로 방향 감각을 흔드는 미로',
  }),
  stage10: buildStage({
    id: 'stage10',
    title: '거울 계단',
    bpm: 180,
    speed: 3.9,
    blockSize: 0.84,
    turnRadius: 0.66,
    finishRadius: 0.82,
    finalLength: 13,
    turns: patternedTurns({ repeats: 58, pattern: ['east', 'north', 'east', 'north', 'west', 'north', 'west', 'north'], beatSteps: [2, 3, 2, 3], wallEvery: 12 }),
    themeNote: '같은 모양이 좌우 반전되어 나오는 기억형 코스',
  }),
  stage11: buildStage({
    id: 'stage11',
    title: '유성 슬라럼',
    bpm: 184,
    speed: 3.85,
    blockSize: 0.82,
    turnRadius: 0.64,
    finishRadius: 0.8,
    finalLength: 14,
    turns: patternedTurns({ repeats: 50, pattern: ['east', 'north', 'west', 'north', 'east', 'south', 'east', 'north', 'west', 'north'], beatSteps: [2, 2, 3, 4], wallEvery: 15 }),
    themeNote: '짧은 턴이 연속으로 이어지는 유성 꼬리형 코스',
  }),
  stage12: buildStage({
    id: 'stage12',
    title: '리버스 점프대',
    bpm: 188,
    speed: 4.0,
    blockSize: 0.82,
    turnRadius: 0.64,
    finishRadius: 0.8,
    finalLength: 14,
    turns: patternedTurns({ repeats: 52, pattern: ['north', 'east', 'north', 'west', 'north', 'east', 'south', 'east'], beatSteps: [3, 2, 2, 3], wallEvery: 13 }),
    mechanics: { jumpObstacles: true },
    themeNote: '벽 이동과 점프 장애물이 함께 나오는 수직 템포 테마',
  }),
  stage13: buildStage({
    id: 'stage13',
    title: '급커브 스위치백',
    bpm: 192,
    speed: 4.15,
    blockSize: 0.8,
    turnRadius: 0.62,
    finishRadius: 0.78,
    finalLength: 15,
    turns: patternedTurns({ repeats: 54, pattern: ['east', 'north', 'west', 'south', 'west', 'north', 'east', 'north'], beatSteps: [4, 2, 3, 2], wallEvery: 14 }),
    themeNote: '긴 직선 뒤 급격한 꺾임이 이어지는 스위치백',
  }),
  stage14: buildStage({
    id: 'stage14',
    title: '시계태엽 턴',
    bpm: 196,
    speed: 4.25,
    blockSize: 0.78,
    turnRadius: 0.6,
    finishRadius: 0.76,
    finalLength: 15,
    turns: patternedTurns({ repeats: 56, pattern: ['east', 'north', 'east', 'south', 'west', 'north', 'west', 'north'], beatSteps: [2, 4, 2, 4], wallEvery: 14 }),
    themeNote: '2비트와 4비트가 톱니처럼 맞물리는 박자 질주',
  }),
  stage15: buildStage({
    id: 'stage15',
    title: '네온 운하',
    bpm: 200,
    speed: 4.4,
    blockSize: 0.76,
    turnRadius: 0.58,
    finishRadius: 0.74,
    finalLength: 16,
    turns: patternedTurns({ repeats: 58, pattern: ['north', 'east', 'south', 'east', 'north', 'west', 'north', 'west'], beatSteps: [3, 2, 2, 3, 4], wallEvery: 16 }),
    themeNote: '물길처럼 앞뒤로 흔들리며 코인을 먹는 네온 코스',
  }),
  stage16: buildStage({
    id: 'stage16',
    title: '질주 번개',
    bpm: 204,
    speed: 4.55,
    blockSize: 0.74,
    turnRadius: 0.56,
    finishRadius: 0.72,
    finalLength: 16,
    turns: patternedTurns({ repeats: 60, pattern: ['east', 'south', 'west', 'north', 'east', 'north', 'west', 'north'], beatSteps: [2, 2, 3, 2, 4], wallEvery: 15 }),
    mechanics: { rain: true, jumpObstacles: true },
    themeNote: '빗길과 점프 타이밍이 함께 들어오는 번개 질주',
  }),
  stage17: buildStage({
    id: 'stage17',
    title: '미로 정원',
    bpm: 208,
    speed: 4.7,
    blockSize: 0.72,
    turnRadius: 0.55,
    finishRadius: 0.7,
    finalLength: 17,
    turns: patternedTurns({ repeats: 62, pattern: ['east', 'north', 'west', 'north', 'east', 'south', 'west', 'north', 'east', 'north'], beatSteps: [3, 2, 3, 2], wallEvery: 17 }),
    themeNote: '정원처럼 같은 중심을 감싸며 도는 후반 미로',
  }),
  stage18: buildStage({
    id: 'stage18',
    title: '무중력 게이트',
    bpm: 212,
    speed: 4.85,
    blockSize: 0.7,
    turnRadius: 0.54,
    finishRadius: 0.68,
    finalLength: 18,
    turns: patternedTurns({ repeats: 64, pattern: ['north', 'east', 'north', 'west', 'south', 'west', 'north', 'east'], beatSteps: [2, 3, 2, 3], wallEvery: 12 }),
    themeNote: '바닥과 벽을 계속 바꾸며 굴러가는 무중력 게이트 코스',
  }),
  stage19: buildStage({
    id: 'stage19',
    title: '블랙아웃 릴레이',
    bpm: 216,
    speed: 4.95,
    blockSize: 0.68,
    turnRadius: 0.52,
    finishRadius: 0.66,
    finalLength: 18,
    turns: patternedTurns({ repeats: 66, pattern: ['east', 'north', 'west', 'south', 'east', 'north', 'west', 'north'], beatSteps: [2, 2, 3, 4], wallEvery: 14 }),
    mechanics: { reveal: true },
    themeNote: '가까이 가기 전까지 길이 어둠 속에 숨어 있는 릴레이',
  }),
  stage20: buildStage({
    id: 'stage20',
    title: '파이널 중력 코어',
    bpm: 220,
    speed: 5.05,
    blockSize: 0.66,
    turnRadius: 0.5,
    finishRadius: 0.64,
    finalLength: 20,
    turns: patternedTurns({ repeats: 70, pattern: ['east', 'north', 'west', 'south', 'east', 'north', 'east', 'south', 'west', 'north', 'west', 'north'], beatSteps: [2, 2, 3, 2, 4], wallEvery: 12 }),
    mechanics: { reveal: true, horror: true, ghosts: true, rain: true, road: true, jumpObstacles: true },
    themeNote: '짧은 길, 벽타기, 비, 점프 장애물이 한 번에 나오는 최종 코어',
  }),
  endless: buildStage({
    id: 'endless',
    title: '무한 모드',
    bpm: 176,
    speed: 3.9,
    blockSize: 0.82,
    turnRadius: 0.68,
    finishRadius: 0.7,
    finalLength: 999,
    turns: endlessTurns,
    mechanics: { endless: true, rain: true, road: true, jumpObstacles: true },
    themeNote: '끝없이 이어지는 길에서 최고 거리를 갱신하는 무한 질주',
  }),
};
export function getStage(stageId) {
  return stages[stageId] ?? stages.stage1;
}

