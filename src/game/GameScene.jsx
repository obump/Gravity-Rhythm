import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import GameUI from '../components/GameUI.jsx';
import CameraController from './CameraController.js';
import InputManager from './InputManager.js';
import Player from './Player.js';
import RhythmJudge from './RhythmJudge.js';
import StageManager from './StageManager.js';
import { getStage } from './StageData.js';
import { buildCosmeticPalette } from './CosmeticData.js';
import levelOneBgm from '../bgm/Level 1.mp3';
import levelTwoBgm from '../bgm/Level 2.mp3';
import levelThreeBgm from '../bgm/Level 3.mp3';
import levelFourBgm from '../bgm/Level 4.mp3';
import levelFiveBgm from '../bgm/Level 5.mp3';
import levelSixBgm from '../bgm/Level 6.mp3';
import coinSfx from '../bgm/coin.mp3';
import gameOverSfx from '../bgm/game over.mp3';
import levelOneBackground from '../backgrand/Level 1.png';
import levelTwoBackground from '../backgrand/Level 2.png';
import levelThreeBackground from '../backgrand/Level 3.png';
import levelFourBackground from '../backgrand/Level 4.png';
import levelFiveBackground from '../backgrand/Level 5.png';
import levelSixBackground from '../backgrand/Level6.png';

const stageMusic = {
  stage1: levelOneBgm,
  stage2: levelTwoBgm,
  stage3: levelThreeBgm,
  stage4: levelFourBgm,
  stage5: levelFiveBgm,
  stage6: levelSixBgm,
};

const stageBackgrounds = {
  stage1: levelOneBackground,
  stage2: levelTwoBackground,
  stage3: levelThreeBackground,
  stage4: levelFourBackground,
  stage5: levelFiveBackground,
  stage6: levelSixBackground,
};

function createMusic(stage, volume) {
  const musicUrl = stageMusic[stage.id];
  if (musicUrl) {
    const audio = new Audio(musicUrl);
    audio.volume = volume;
    audio.preload = 'auto';
    audio.play().catch((error) => {
      console.log('[Music] Audio play failed:', error);
    });
    return {
      getSongTime: () => audio.currentTime,
      setVolume: (nextVolume) => { audio.volume = nextVolume; },
      pause: () => {
        audio.pause();
      },
      play: () => {
        audio.play().catch((error) => {
          console.log('[Music] Audio resume failed:', error);
        });
      },
      stop: () => {
        audio.pause();
        audio.currentTime = 0;
      },
    };
  }

  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const gain = audioContext.createGain();
  gain.gain.value = volume;
  gain.connect(audioContext.destination);
  const startTime = audioContext.currentTime + 0.08;
  const beatDuration = 60 / stage.bpm;
  const oscillators = [];
  let stopped = false;

  const fallbackBeatCount = Math.max(76, (stage.turnPoints.at(-1)?.beatIndex ?? 64) + 16);
  for (let beat = 0; beat < fallbackBeatCount; beat += 1) {
    const time = startTime + beat * beatDuration;
    const osc = audioContext.createOscillator();
    const env = audioContext.createGain();
    osc.type = beat % 4 === 0 ? 'triangle' : 'sine';
    osc.frequency.value = beat % 4 === 0 ? 246.94 : 493.88;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(beat % 4 === 0 ? 0.42 : 0.22, time + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
    osc.connect(env).connect(gain);
    osc.start(time);
    osc.stop(time + 0.14);
    oscillators.push(osc);

    if (beat % 8 === 4) {
      const pad = audioContext.createOscillator();
      const padGain = audioContext.createGain();
      pad.type = 'sine';
      pad.frequency.value = 185;
      padGain.gain.setValueAtTime(0.0001, time);
      padGain.gain.exponentialRampToValueAtTime(0.08, time + 0.04);
      padGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.5);
      pad.connect(padGain).connect(gain);
      pad.start(time);
      pad.stop(time + 0.55);
      oscillators.push(pad);
    }
  }

  return {
    audioContext,
    gain,
    startTime,
    getSongTime: () => Math.max(0, audioContext.currentTime - startTime),
    setVolume: (nextVolume) => { gain.gain.value = nextVolume; },
    pause: () => {},
    play: () => {},
    stop: () => {
      if (stopped) return;
      stopped = true;
      oscillators.forEach((osc) => {
        try { osc.stop(); } catch {
          // Oscillator may already be stopped by the scheduled envelope.
        }
      });
      if (audioContext.state !== 'closed') {
        audioContext.close();
      }
    },
  };
}

function addAtmosphere(scene, stage, theme) {
  const isHorrorStage = Boolean(stage.mechanics?.horror);
  const isRainStage = Boolean(stage.mechanics?.rain);
  scene.fog = new THREE.FogExp2(
    isHorrorStage
      ? 0x05050a
      : isRainStage
        ? 0x121a27
        : (stage.id === 'stage3' ? 0x020713 : (theme?.gameTint?.fog ?? 0x0a0830)),
    isHorrorStage ? 0.026 : isRainStage ? 0.041 : (stage.id === 'stage3' ? 0.052 : 0.035),
  );
  const textureLoader = new THREE.TextureLoader();
  const backgroundUrl = stageBackgrounds[stage.id];
  if (backgroundUrl) {
    const backgroundTexture = textureLoader.load(backgroundUrl);
    backgroundTexture.colorSpace = THREE.SRGBColorSpace;
    scene.background = backgroundTexture;
  }

  const starGeometry = new THREE.BufferGeometry();
  const starCount = 520;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 70;
    positions[i * 3 + 1] = Math.random() * 22 + 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    color: isHorrorStage ? 0xa8fff2 : isRainStage ? 0xcfe7ff : (stage.id === 'stage3' ? 0xffdf9a : (theme?.cssVars?.accent ?? 0xbcc8ff)),
    size: isHorrorStage ? 0.09 : isRainStage ? 0.045 : (stage.id === 'stage3' ? 0.075 : 0.055),
    transparent: true,
    opacity: isHorrorStage ? 0.8 : isRainStage ? 0.34 : (stage.id === 'stage3' ? 0.9 : 0.82),
  }));
  scene.add(stars);

  const floating = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: 0x5b45d9,
    emissive: 0x2f1b8a,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.62,
  });
  for (let i = 0; i < 44; i += 1) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), material);
    cube.position.set((Math.random() - 0.5) * 40, Math.random() * 7 + 1, (Math.random() - 0.5) * 60);
    cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    floating.add(cube);
  }
  scene.add(floating);

  const rain = new THREE.Group();
  if (isRainStage) {
    const rainGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.48, 0),
    ]);
    const rainMaterial = new THREE.LineBasicMaterial({
      color: 0xd7e7ff,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
    });
    for (let i = 0; i < 220; i += 1) {
      const drop = new THREE.Line(rainGeometry, rainMaterial);
      drop.position.set((Math.random() - 0.5) * 36, Math.random() * 18 + 2, (Math.random() - 0.5) * 50);
      drop.rotation.z = -0.16;
      drop.userData = {
        speed: 8 + Math.random() * 14,
        driftX: -0.6 - Math.random() * 0.5,
        driftZ: 0.18 + Math.random() * 0.3,
      };
      rain.add(drop);
    }
    scene.add(rain);
  }

  return {
    stars,
    floating,
    rain,
    update: (deltaTime, focusPosition) => {
      if (!isRainStage || !focusPosition) return;
      const drops = rain.children;
      for (const drop of drops) {
        drop.position.x += drop.userData.driftX * deltaTime;
        drop.position.y -= drop.userData.speed * deltaTime;
        drop.position.z += drop.userData.driftZ * deltaTime;
        if (drop.position.y < focusPosition.y - 4.5) {
          drop.position.x = focusPosition.x + (Math.random() - 0.5) * 36;
          drop.position.y = focusPosition.y + 10 + Math.random() * 9;
          drop.position.z = focusPosition.z + (Math.random() - 0.5) * 50;
        }
      }
    },
  };
}

export default function GameScene({
  stageId,
  volume,
  onVolumeChange,
  onBackToMenu,
  nextStageId,
  onNextStage,
  cosmetics,
  reviveCount = 0,
  onUseRevive = () => false,
  onShowRewardAd = async () => false,
  onShowInterstitialAd = async () => false,
  onUseItem = () => false,
  onCoinsEarned = () => {},
  onStageCleared = () => {},
  endlessBest = 0,
  onEndlessScore = () => {},
}) {
  const cosmeticPalette = buildCosmeticPalette(cosmetics);
  const cosmeticThemeId = cosmetics?.equipped?.theme ?? 'midnight';
  const cosmeticBallId = cosmetics?.equipped?.ball ?? 'ember-orb';
  const cosmeticItemId = cosmetics?.equipped?.item ?? 'revive-ticket';
  const cosmeticSkinId = cosmetics?.equipped?.skin ?? 'orb-runner';
  const itemCounts = cosmetics?.owned?.item ?? {};
  const mountRef = useRef(null);
  const stateRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [coins, setCoins] = useState(0);
  const [debug, setDebug] = useState(false);
  const [debugInfo, setDebugInfo] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [reviveCountdown, setReviveCountdown] = useState(null);
  const [clearStars, setClearStars] = useState(0);
  const [clearTotalCoins, setClearTotalCoins] = useState(0);
  const [clearCoins, setClearCoins] = useState(0);
  const [clearBonusClaimed, setClearBonusClaimed] = useState(false);
  const [endlessDistance, setEndlessDistance] = useState(0);
  const [endlessRunBest, setEndlessRunBest] = useState(endlessBest);
  const [endlessNewBest, setEndlessNewBest] = useState(false);
  const [magnetSeconds, setMagnetSeconds] = useState(0);
  const [slowSeconds, setSlowSeconds] = useState(0);
  const debugRef = useRef(false);
  const volumeRef = useRef(volume);

  const activatePowerup = useCallback((itemId) => {
    const gameState = stateRef.current;
    if (!gameState || gameState.failed || gameState.cleared) return false;
    const now = gameState.time ?? 0;

    if (itemId === 'shield') {
      gameState.shieldCharges = (gameState.shieldCharges ?? 0) + 1;
      return true;
    }
    if (itemId === 'magnet') {
      gameState.magnetUntil = Math.max(gameState.magnetUntil ?? 0, now + 8);
      return true;
    }
    if (itemId === 'slow-time') {
      gameState.slowUntil = Math.max(gameState.slowUntil ?? 0, now + 6);
      return true;
    }
    return false;
  }, []);

  const handleUseItem = useCallback((itemId) => {
    if (!onUseItem(itemId)) return false;
    return activatePowerup(itemId);
  }, [activatePowerup, onUseItem]);

  useEffect(() => {
    debugRef.current = debug;
  }, [debug]);

  const handleRetry = useCallback(async () => {
    const gameState = stateRef.current;
    const failCount = Number.parseInt(localStorage.getItem('gravity-between-fail-count') ?? '0', 10) + 1;
    localStorage.setItem('gravity-between-fail-count', String(failCount));
    if (failCount % 3 === 0) {
      await onShowInterstitialAd('retry-after-fail');
    }
    if (gameState?.countdownTimer) {
      window.clearTimeout(gameState.countdownTimer);
      gameState.countdownTimer = null;
    }
    if (gameState) {
      gameState.reviving = false;
      gameState.failed = false;
    }
    setFailed(false);
    setCleared(false);
    setCoins(0);
    setReviveCountdown(null);
    setClearStars(0);
    setClearTotalCoins(0);
    setClearCoins(0);
    setClearBonusClaimed(false);
    setEndlessDistance(0);
    setEndlessRunBest(endlessBest);
    setEndlessNewBest(false);
    setRetryKey((key) => key + 1);
  }, [endlessBest, onShowInterstitialAd]);

  const handleDoubleCoins = useCallback(async () => {
    if (clearBonusClaimed || clearCoins <= 0) return false;
    const watched = await onShowRewardAd('clear-double-coins');
    if (!watched) return false;
    onCoinsEarned(clearCoins);
    setClearCoins((current) => current + clearCoins);
    setClearBonusClaimed(true);
    return true;
  }, [clearBonusClaimed, clearCoins, onCoinsEarned, onShowRewardAd]);

  const handleRevive = useCallback(async (options = {}) => {
    const gameState = stateRef.current;
    if (!gameState?.failed || gameState.reviving || !gameState.lastCheckpoint) return;
    const useAd = Boolean(options.useAd);
    if (useAd) {
      const watched = await onShowRewardAd('revive');
      if (!watched) return;
    } else if (!onUseRevive()) {
      return;
    }

    gameState.reviving = true;
    window.clearTimeout(gameState.overlayTimer);
    gameState.gameOverAudio.pause();
    gameState.gameOverAudio.currentTime = 0;
    const stageBlockSize = gameState.stageManager?.stage?.blockSize ?? 1;
    const stepDirection = gameState.lastCheckpoint.direction.clone().multiplyScalar(-1).normalize();
    const candidate = gameState.lastCheckpoint.position.clone();
    const stepSize = Math.max(0.42, stageBlockSize * 0.42);
    let revivedCheckpoint = null;
    for (let i = 0; i < 6; i += 1) {
      if (gameState.stageManager?.getSurfaceUnder(candidate)) {
        revivedCheckpoint = {
          ...gameState.lastCheckpoint,
          position: candidate.clone(),
        };
        break;
      }
      candidate.addScaledVector(stepDirection, stepSize);
    }
    if (!revivedCheckpoint) {
      revivedCheckpoint = gameState.lastCheckpoint;
    }
    gameState.player.restore(revivedCheckpoint);
    gameState.judge.nextTurnIndex = revivedCheckpoint?.nextTurnIndex ?? gameState.lastCheckpoint.nextTurnIndex;
    gameState.failed = false;
    gameState.paused = true;
    setFailed(false);

    let count = 3;
    setReviveCountdown(count);
    const tick = () => {
      count -= 1;
      if (count > 0) {
        setReviveCountdown(count);
        gameState.countdownTimer = window.setTimeout(tick, 1000);
        return;
      }

      setReviveCountdown(null);
      gameState.paused = false;
      gameState.reviving = false;
      if (revivedCheckpoint) {
        gameState.lastCheckpoint = revivedCheckpoint;
      }
      gameState.music.play();
      gameState.clock.getDelta();
    };
    gameState.countdownTimer = window.setTimeout(tick, 1000);
  }, [onShowRewardAd, onUseRevive]);

  useEffect(() => {
    volumeRef.current = volume;
    if (stateRef.current?.music) {
      stateRef.current.music.setVolume(volume);
    }
    if (stateRef.current?.gameOverAudio) {
      stateRef.current.gameOverAudio.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    const mount = mountRef.current;
    const stage = getStage(stageId);
    const isEndless = Boolean(stage.mechanics?.endless);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(cosmeticPalette.theme.gameTint.fog ?? 0x07061d);
    const camera = new THREE.PerspectiveCamera(58, mount.clientWidth / mount.clientHeight, 0.1, 160);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);

    const isNightStage = stage.id === 'stage3';
    const isHorrorStage = Boolean(stage.mechanics?.horror);
    const isRainStage = Boolean(stage.mechanics?.rain);
    const hemiLight = new THREE.HemisphereLight(
      isHorrorStage ? 0x92fff0 : isRainStage ? 0xb9d8ff : cosmeticPalette.theme.gameTint.hemiSky,
      isHorrorStage ? 0x050008 : isRainStage ? 0x0a111d : cosmeticPalette.theme.gameTint.hemiGround,
      isHorrorStage ? 0.44 : isRainStage ? 1.1 : (isNightStage ? 0.82 : 1.6),
    );
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(
      isHorrorStage ? 0xb8fff2 : isRainStage ? 0xa7c8ff : (isNightStage ? 0x8fb4ff : cosmeticPalette.theme.gameTint.key),
      isHorrorStage ? 0.62 : isRainStage ? 1.05 : (isNightStage ? 1.1 : 2),
    );
    keyLight.position.set(6, 11, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);
    const warmLight = new THREE.PointLight(
      isHorrorStage ? 0x7d3cff : isRainStage ? 0x86a8ff : (isNightStage ? 0xffd68a : cosmeticPalette.theme.gameTint.warm),
      isHorrorStage ? 5.4 : isRainStage ? 2.4 : (isNightStage ? 4.1 : 3.2),
      isHorrorStage ? 8 : isRainStage ? 10 : (isNightStage ? 7 : 9),
    );
    scene.add(warmLight);

    const atmosphere = addAtmosphere(scene, stage, cosmeticPalette.theme);
    const stageManager = new StageManager(stage, cosmeticPalette.theme);
    scene.add(stageManager.group);
    const player = new Player(stage, cosmeticPalette);
    scene.add(player.group);
    scene.add(player.trail);
    const judge = new RhythmJudge(stage);
    const cameraController = new CameraController(camera);
    const clock = new THREE.Clock();
    const music = createMusic(stage, volume);
    const gameOverAudio = new Audio(gameOverSfx);
    gameOverAudio.preload = 'auto';
    gameOverAudio.volume = volumeRef.current;
    const coinAudioPool = Array.from({ length: 5 }, () => {
      const audio = new Audio(coinSfx);
      audio.preload = 'auto';
      audio.volume = Math.min(1, volumeRef.current * 0.9);
      return audio;
    });
    let coinAudioIndex = 0;

    const gameState = {
      failed: false,
      cleared: false,
      paused: false,
      reviving: false,
      player,
      judge,
      stageManager,
      clock,
      music,
      gameOverAudio,
      coinAudioPool,
      lastDebugAt: 0,
      overlayTimer: null,
      countdownTimer: null,
      lastCheckpoint: null,
      coins: 0,
      distance: 0,
      pendingInput: null,
      time: 0,
      shieldCharges: 0,
      magnetUntil: 0,
      slowUntil: 0,
    };
    stateRef.current = gameState;

    const playCoinSound = (count) => {
      for (let i = 0; i < count; i += 1) {
        const audio = coinAudioPool[coinAudioIndex];
        coinAudioIndex = (coinAudioIndex + 1) % coinAudioPool.length;
        audio.pause();
        audio.currentTime = 0;
        audio.volume = Math.min(1, volumeRef.current * 0.9);
        audio.play().catch((error) => {
          console.log('[CoinSfx] play failed:', error);
        });
      }
    };

    const resolveReviveCheckpoint = (checkpoint) => {
      if (!checkpoint) return null;
      const stageBlockSize = stage.blockSize;
      const stepDirection = checkpoint.direction.clone().multiplyScalar(-1).normalize();
      const candidate = checkpoint.position.clone();
      const stepSize = Math.max(0.42, stageBlockSize * 0.42);

      for (let i = 0; i < 6; i += 1) {
        if (gameState.stageManager.getSurfaceUnder(candidate)) {
          return {
            ...checkpoint,
            position: candidate.clone(),
          };
        }
        candidate.addScaledVector(stepDirection, stepSize);
      }

      return checkpoint;
    };

    const failRun = (reason) => {
      if (gameState.failed || gameState.cleared) return;
      if ((gameState.shieldCharges ?? 0) > 0 && gameState.lastCheckpoint) {
        gameState.shieldCharges -= 1;
        const shieldCheckpoint = resolveReviveCheckpoint(gameState.lastCheckpoint) ?? gameState.lastCheckpoint;
        gameState.player.restore(shieldCheckpoint);
        gameState.judge.nextTurnIndex = shieldCheckpoint?.nextTurnIndex ?? gameState.lastCheckpoint.nextTurnIndex;
        gameState.lastCheckpoint = shieldCheckpoint;
        console.log('[Shield] absorbed fail:', reason);
        return;
      }
      gameState.failed = true;
      if (isEndless) {
        const score = Math.max(0, Math.floor(gameState.distance));
        const previousBest = Math.max(0, Number(endlessBest) || 0);
        setEndlessDistance(score);
        setEndlessRunBest(Math.max(previousBest, score));
        setEndlessNewBest(score > previousBest);
        onEndlessScore(score);
      }
      player.startFalling();
      console.log('[Fail]', reason);
      music.pause();
      gameOverAudio.currentTime = 0;
      gameOverAudio.volume = volumeRef.current;
      gameOverAudio.play().catch((error) => {
        console.log('[GameOverSfx] play failed:', error);
      });
      gameState.overlayTimer = window.setTimeout(() => setFailed(true), 650);
    };

    const clearRun = () => {
      if (gameState.failed || gameState.cleared) return;
      gameState.cleared = true;
      const totalCoins = Math.max(0, gameState.stageManager?.coins.length ?? 0);
      const collectedCoins = Math.max(0, gameState.coins ?? 0);
      const ratio = totalCoins > 0 ? collectedCoins / totalCoins : 1;
      const stars = ratio >= 1 ? 3 : (ratio > 0.5 ? 2 : 1);
      setClearStars(stars);
      setClearTotalCoins(totalCoins);
      setClearCoins(collectedCoins);
      setClearBonusClaimed(false);
      onStageCleared(stageId, stars);
      console.log('[Clear] Stage completed');
      music.stop();
      gameState.overlayTimer = window.setTimeout(() => setCleared(true), 650);
    };

    const applyTurnResult = (result) => {
      const outgoing = new THREE.Vector3().fromArray(result.turn.outgoingDirection);
      const outgoingSurfaceNormal = new THREE.Vector3().fromArray(result.turn.outgoingSurfaceNormal);
      player.applyTurn(result.turnPosition, outgoing, outgoingSurfaceNormal);
    };

    const applyWrongTurn = (result) => {
      const wrongDirection = result.turn
        ? new THREE.Vector3().fromArray(result.turn.outgoingDirection).normalize()
        : new THREE.Vector3(-player.currentDirection.z, 0, player.currentDirection.x).normalize();
      console.log('[Turn Failed] Wrong input rotated direction without correction.', result.reason);
      player.applyWrongTurn(wrongDirection);
    };

    const tryTurnNow = (source) => {
      if (gameState.failed || gameState.cleared || gameState.paused) return;
      const isPointerLike = source === 'pointer' || source === 'mouse' || source === 'touch' || source === 'pen';
      if (stage.mechanics?.jumpObstacles && isPointerLike) {
        const jumpTarget = stageManager.getJumpObstacleAhead(player.position, player.currentDirection);
        if (jumpTarget) {
          const jumped = player.startJump();
          if (jumped) {
            console.log('[Jump] obstacle-priority tap jump triggered', jumpTarget.index);
            return;
          }
        }
      }
      const songTime = music.getSongTime();
      console.log('[Input Detected]', source, 'songTime:', songTime.toFixed(3));
      const result = judge.judge(player.position, songTime);
      if (result.success) {
        applyTurnResult(result);
      } else {
        applyWrongTurn(result);
      }
    };

    const handleTurnInput = (source) => {
      tryTurnNow(source);
    };

    const handleDoubleInput = (source) => {
      if (gameState.failed || gameState.cleared || gameState.paused) return false;
      if (stage.mechanics?.jumpObstacles && (source === 'pointer' || source === 'mouse' || source === 'touch' || source === 'pen')) {
        const jumped = player.startJump();
        if (jumped) {
          console.log('[Jump] Stage 6 double input jump triggered');
          return true;
        }
      }
      return false;
    };

    const inputManager = new InputManager(handleTurnInput, handleDoubleInput);
    inputManager.start();

    const animate = () => {
      const deltaTime = Math.min(clock.getDelta(), 0.04);
      if (gameState.paused) {
        stageManager.updateReveal(player.position, deltaTime);
        stageManager.updateJumpObstacles(player.position);
        stageManager.updateVisibility(player.position);
      } else if (!gameState.failed && !gameState.cleared) {
        gameState.time += deltaTime;
        const slowed = gameState.slowUntil > gameState.time ? 0.65 : 1;
        const nextMagnetSeconds = Math.max(0, Math.ceil(gameState.magnetUntil - gameState.time));
        const nextSlowSeconds = Math.max(0, Math.ceil(gameState.slowUntil - gameState.time));
        setMagnetSeconds((current) => (current === nextMagnetSeconds ? current : nextMagnetSeconds));
        setSlowSeconds((current) => (current === nextSlowSeconds ? current : nextSlowSeconds));
        player.update(deltaTime * slowed);
        if (isEndless) {
          gameState.distance += stage.speed * deltaTime * slowed;
          const nextDistance = Math.floor(gameState.distance);
          setEndlessDistance((current) => (current === nextDistance ? current : nextDistance));
        }
        stageManager.updateReveal(player.position, deltaTime);
        stageManager.updateJumpObstacles(player.position);
        stageManager.updateVisibility(player.position);
        warmLight.position.copy(player.position).add(new THREE.Vector3(0, 1.2, 0));
        const missedTurn = judge.markMissedTurns(player.position);
        if (missedTurn) {
          console.log('[Turn Missed] No UI judgement shown. Player keeps moving straight.');
        }
        const surfaceUnderPlayer = stageManager.getSurfaceUnder(player.position, player.surfaceNormal);
        if (surfaceUnderPlayer) {
          player.syncSurfaceNormal(surfaceUnderPlayer.surfaceNormal);
          gameState.lastCheckpoint = {
            position: player.position.clone().addScaledVector(player.currentDirection, -stage.blockSize * 2.0),
            direction: player.currentDirection.clone(),
            surfaceNormal: player.surfaceNormal.clone(),
            nextTurnIndex: judge.nextTurnIndex,
          };
        }

        const collectedCoins = stageManager.collectCoins(player.position, {
          magnetRange: gameState.magnetUntil > gameState.time ? 1.45 : 0,
        });
        if (collectedCoins > 0) {
          gameState.coins += collectedCoins;
          setCoins(gameState.coins);
          onCoinsEarned(collectedCoins);
          playCoinSound(collectedCoins);
        }

        const obstacleHit = stageManager.hitJumpObstacle(player.position);
        if (obstacleHit && !player.isJumping) {
          failRun(`hit cone obstacle at x=${player.position.x.toFixed(2)}, z=${player.position.z.toFixed(2)}`);
        }

        const finishPosition = new THREE.Vector3().fromArray(stage.finishPosition);
        if (!isEndless && player.position.distanceTo(finishPosition) <= stage.finishRadius) {
          clearRun();
        } else if (!surfaceUnderPlayer) {
          failRun(`no block under player at x=${player.position.x.toFixed(2)}, z=${player.position.z.toFixed(2)}`);
        }
      } else if (gameState.failed) {
        player.updateFalling(deltaTime);
      }

      stageManager.setTurnMarkersVisible(debugRef.current);
      stageManager.updateCoins(deltaTime);
      stageManager.updateTurnArrows(deltaTime);
      stageManager.updateVisibility(player.position);
      atmosphere.update?.(deltaTime, player.position);
      atmosphere.floating.rotation.y += deltaTime * 0.025;
      cameraController.update(player.position, player.currentDirection, deltaTime, player.surfaceNormal);
      renderer.render(scene, camera);

      const now = performance.now();
      if (debugRef.current && now - gameState.lastDebugAt > 120) {
        gameState.lastDebugAt = now;
        const nextTurn = judge.findClosestNextTurn(player.position);
        setDebugInfo([
          `songTime: ${music.getSongTime().toFixed(3)}`,
          `coins: ${gameState.coins}`,
          `position: ${player.position.x.toFixed(2)}, ${player.position.y.toFixed(2)}, ${player.position.z.toFixed(2)}`,
          `direction: ${player.currentDirection.x.toFixed(0)}, ${player.currentDirection.z.toFixed(0)}`,
          `nextBeat: ${nextTurn?.turn.beatIndex ?? 'none'}`,
          `nextDistance: ${nextTurn?.distance.toFixed(2) ?? 'none'}`,
        ].join('\n'));
      }

      gameState.animationId = requestAnimationFrame(animate);
    };

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', onResize);
    animate();

    return () => {
      window.removeEventListener('resize', onResize);
      inputManager.stop();
      cancelAnimationFrame(gameState.animationId);
      window.clearTimeout(gameState.overlayTimer);
      window.clearTimeout(gameState.countdownTimer);
      music.stop();
      gameOverAudio.pause();
      gameOverAudio.src = '';
      coinAudioPool.forEach((audio) => {
        audio.pause();
        audio.src = '';
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
      stateRef.current = null;
    };
  }, [stageId, retryKey, cosmeticThemeId, cosmeticBallId, cosmeticItemId, cosmeticSkinId, endlessBest, onCoinsEarned, onEndlessScore, onStageCleared]);

  return (
    <main className="game-shell">
      <div className="game-canvas" ref={mountRef} />
      <GameUI
        coins={coins}
        failed={failed}
        cleared={cleared}
        reviveCount={reviveCount}
        reviveCountdown={reviveCountdown}
        debug={debug}
        setDebug={setDebug}
        volume={volume}
        onVolumeChange={onVolumeChange}
        onRetry={handleRetry}
        onRevive={handleRevive}
        onBackToMenu={onBackToMenu}
        hasNextStage={Boolean(nextStageId)}
        onNextStage={onNextStage}
        debugInfo={debugInfo}
        clearStars={clearStars}
        clearCoins={clearCoins}
        clearTotalCoins={clearTotalCoins}
        clearBonusClaimed={clearBonusClaimed}
        onDoubleCoins={handleDoubleCoins}
        isEndless={stageId === 'endless'}
        endlessDistance={endlessDistance}
        endlessBest={endlessRunBest}
        endlessNewBest={endlessNewBest}
        itemCounts={itemCounts}
        onUseItem={handleUseItem}
        magnetSeconds={magnetSeconds}
        slowSeconds={slowSeconds}
      />
    </main>
  );
}
