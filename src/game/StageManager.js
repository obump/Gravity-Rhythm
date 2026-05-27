import * as THREE from 'three';

export default class StageManager {
  constructor(stage, theme = null) {
    this.stage = stage;
    this.theme = theme;
    this.group = new THREE.Group();
    this.blocks = [];
    this.blockSurfaces = [];
    this.coins = [];
    this.jumpObstacles = [];
    this.turnMarkers = [];
    this.turnArrows = [];
    this.revealObjects = [];
    this.ghosts = [];
    this.markersVisible = false;
    this.buildPath();
    this.buildTurnPads();
    this.buildCoins();
    this.buildJumpObstacles();
    this.buildTurnMarkers();
    this.buildTurnArrows();
    this.buildGhosts();
  }

  getSurfaceBasis(surfaceNormal, travelDirection) {
    const normal = surfaceNormal.clone().normalize();
    const forward = travelDirection
      .clone()
      .addScaledVector(normal, -travelDirection.dot(normal))
      .normalize();
    const right = new THREE.Vector3().crossVectors(normal, forward).normalize();
    return {
      right,
      normal,
      forward,
      matrix: new THREE.Matrix4().makeBasis(right, normal, forward),
    };
  }

  addMeadowDetails(block, blockSize, seed, materials) {
    const grassGeometry = new THREE.ConeGeometry(0.025, 0.22, 4);
    const stemGeometry = new THREE.CylinderGeometry(0.01, 0.014, 0.18, 5);
    const flowerGeometry = new THREE.SphereGeometry(0.045, 8, 6);
    const edgeX = blockSize * 0.38;
    const usableLength = blockSize * 0.32;

    for (let i = 0; i < 5; i += 1) {
      const side = (seed + i) % 2 === 0 ? -1 : 1;
      const z = (((seed * 17 + i * 29) % 100) / 100 - 0.5) * usableLength * 2;
      const grass = new THREE.Mesh(grassGeometry, materials.grass);
      grass.position.set(side * edgeX, 0.31, z);
      grass.rotation.set(0.16 * side, ((seed + i) % 7) * 0.4, -0.12 * side);
      grass.scale.y = 0.72 + ((seed + i * 3) % 5) * 0.09;
      block.add(grass);
    }

    if (seed % 3 !== 0) return;

    const side = seed % 2 === 0 ? -1 : 1;
    const z = (((seed * 41) % 100) / 100 - 0.5) * usableLength * 1.8;
    const stem = new THREE.Mesh(stemGeometry, materials.stem);
    stem.position.set(side * blockSize * 0.34, 0.34, z);
    block.add(stem);

    const flower = new THREE.Mesh(flowerGeometry, materials.flowers[seed % materials.flowers.length]);
    flower.position.set(stem.position.x, 0.45, stem.position.z);
    flower.scale.set(1, 0.72, 1);
    block.add(flower);
  }

  addStreetLamp(block, blockSize, side, materials) {
    const lamp = new THREE.Group();
    lamp.position.set(side * blockSize * 0.46, 0.34, 0);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.72, 8), materials.pole);
    pole.position.y = 0.36;
    lamp.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.025), materials.pole);
    arm.position.set(-side * 0.075, 0.71, 0);
    lamp.add(arm);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), materials.bulb);
    bulb.position.set(-side * 0.18, 0.7, 0);
    lamp.add(bulb);

    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.11, 12, 1, true), materials.shade);
    shade.position.copy(bulb.position).add(new THREE.Vector3(0, 0.025, 0));
    shade.rotation.x = Math.PI;
    lamp.add(shade);

    const lightPool = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), materials.lightPool);
    lightPool.position.set(-side * 0.2, 0.205, 0);
    lightPool.rotation.x = -Math.PI / 2;
    lamp.add(lightPool);

    block.add(lamp);
  }

  registerRevealObject(object, targetPosition, surfaceNormal, order = 0) {
    if (!this.stage.mechanics?.reveal) return;
    const isHorrorStage = Boolean(this.stage.mechanics?.horror);
    const hiddenPosition = targetPosition
      .clone()
      .addScaledVector(surfaceNormal, isHorrorStage ? -2.4 : -2.2)
      .add(new THREE.Vector3(0, isHorrorStage ? -0.22 : -0.12, 0));
    object.userData.revealProgress = 0;
    object.userData.revealTarget = targetPosition.clone();
    object.userData.revealHidden = hiddenPosition;
    object.userData.revealOrder = order;
    object.position.copy(hiddenPosition);
    object.scale.setScalar(isHorrorStage ? 0.16 : 0.18);
    if (isHorrorStage) {
      object.traverse((child) => {
        if (!child.material) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material) => {
          material.transparent = true;
          material.userData.baseOpacity = material.opacity ?? 1;
          material.opacity = Math.max(0.12, material.userData.baseOpacity * 0.28);
        });
      });
    }
    this.revealObjects.push(object);
  }

  createGhost(seed) {
    const ghost = new THREE.Group();
    const bodyMaterial = new THREE.MeshBasicMaterial({
      color: 0x9eb8b2,
      transparent: true,
      opacity: 0.28,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x05070a });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), bodyMaterial);
    head.scale.set(0.86, 1, 0.78);
    head.position.y = 0.34;
    ghost.add(head);

    const body = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 18, 1, true), bodyMaterial);
    body.position.y = 0.08;
    body.rotation.x = Math.PI;
    ghost.add(body);

    for (let i = 0; i < 3; i += 1) {
      const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), bodyMaterial);
      wisp.position.set(-0.16 + i * 0.16, -0.19 - (i % 2) * 0.035, 0);
      wisp.scale.y = 1.35;
      ghost.add(wisp);
    }

    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), eyeMaterial);
    leftEye.position.set(-0.075, 0.39, -0.215);
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.075;
    ghost.add(leftEye, rightEye);

    ghost.userData.seed = seed;
    return ghost;
  }

  buildGhosts() {
    if (!this.stage.mechanics?.ghosts) return;
    const ghostCount = Math.min(18, Math.max(8, Math.floor(this.stage.pathSegments.length / 3)));
    for (let i = 0; i < ghostCount; i += 1) {
      const segment = this.stage.pathSegments[(i * 3 + 2) % this.stage.pathSegments.length];
      const start = new THREE.Vector3().fromArray(segment.start);
      const end = new THREE.Vector3().fromArray(segment.end);
      const normal = new THREE.Vector3().fromArray(segment.surfaceNormal).normalize();
      const direction = end.clone().sub(start).normalize();
      const right = new THREE.Vector3().crossVectors(normal, direction).normalize();
      const t = 0.22 + ((i * 37) % 56) / 100;
      const side = i % 2 === 0 ? -1 : 1;
      const anchor = start
        .clone()
        .lerp(end, t)
        .addScaledVector(right, side * (this.stage.blockSize * (1.3 + (i % 3) * 0.32)))
        .addScaledVector(normal, 0.78 + (i % 4) * 0.22);
      const ghost = this.createGhost(i);
      ghost.position.copy(anchor).addScaledVector(direction, 7 + (i % 4) * 2.4);
      ghost.scale.setScalar(0.2);
      ghost.visible = false;
      ghost.userData.anchor = anchor;
      ghost.userData.direction = direction.clone().multiplyScalar(-1);
      ghost.userData.phase = i * 0.74;
      ghost.userData.revealProgress = 0;
      this.group.add(ghost);
      this.ghosts.push(ghost);
    }
  }

  buildPath() {
    const blockSize = this.stage.blockSize;
    const isMeadowStage = this.stage.id === 'stage2';
    const isNightStage = this.stage.id === 'stage3';
    const isRevealStage = Boolean(this.stage.mechanics?.reveal) && !this.stage.mechanics?.horror;
    const isHorrorStage = Boolean(this.stage.mechanics?.horror);
    const isRoadStage = Boolean(this.stage.mechanics?.road);
    const tint = this.theme?.gameTint ?? {};
    const accentA = new THREE.Color(this.theme?.cssVars?.accent ?? 0x37bdff);
    const accentB = new THREE.Color(this.theme?.cssVars?.accent2 ?? 0x8eeeff);
    const topPalette = isMeadowStage
      ? [
        new THREE.Color(0x4f8f38),
        new THREE.Color(0x6cab42),
        new THREE.Color(0x3f7a34),
      ]
      : isNightStage
        ? [
          new THREE.Color(0x111827),
          new THREE.Color(0x172033),
          new THREE.Color(0x0c1221),
        ]
      : isRevealStage
        ? [
          new THREE.Color(0x102144),
          new THREE.Color(0x182f5f),
          new THREE.Color(0x0a1634),
        ]
      : isHorrorStage
        ? [
        new THREE.Color(0x24242c),
        new THREE.Color(0x2f2235),
        new THREE.Color(0x14141a),
      ]
      : isRoadStage
        ? [
          new THREE.Color(0x20242a),
          new THREE.Color(0x282d33),
          new THREE.Color(0x161a1f),
        ]
      : [
        accentA.clone().multiplyScalar(0.18),
        accentB.clone().multiplyScalar(0.16),
        new THREE.Color(0x20356e),
      ];
    const topEmissive = isMeadowStage
      ? [
        new THREE.Color(0x14350f),
        new THREE.Color(0x183d10),
        new THREE.Color(0x102a12),
      ]
      : isNightStage
        ? [
          new THREE.Color(0x020814),
          new THREE.Color(0x071329),
          new THREE.Color(0x01040b),
        ]
      : isRevealStage
        ? [
          new THREE.Color(0x0a4da8),
          new THREE.Color(0x123d7a),
          new THREE.Color(0x04173a),
        ]
      : isHorrorStage
        ? [
        new THREE.Color(0x5a2a75),
        new THREE.Color(0x1a766f),
        new THREE.Color(0x090a10),
      ]
      : isRoadStage
        ? [
          new THREE.Color(0x0f1419),
          new THREE.Color(0x131821),
          new THREE.Color(0x0a0d12),
        ]
      : [
        new THREE.Color(tint.key ?? 0x06184d),
        new THREE.Color(tint.warm ?? 0x160e55),
        new THREE.Color(tint.hemiSky ?? 0x052f4d),
      ];
    const topMaterials = topPalette.map((color, index) => new THREE.MeshStandardMaterial({
      color,
      emissive: topEmissive[index],
      emissiveIntensity: isMeadowStage ? 0.18 : isNightStage ? 0.35 : isRevealStage ? 1.05 : isHorrorStage ? 0.9 : isRoadStage ? 0.14 : 0.9,
      roughness: isMeadowStage ? 0.86 : isNightStage ? 0.64 : isRevealStage ? 0.28 : isHorrorStage ? 0.68 : isRoadStage ? 0.92 : 0.22,
      metalness: isMeadowStage ? 0.02 : isNightStage ? 0.08 : isRevealStage ? 0.22 : isHorrorStage ? 0.05 : isRoadStage ? 0.18 : 0.34,
    }));
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: isMeadowStage ? new THREE.Color(0x4a331f) : isNightStage ? new THREE.Color(0x070a12) : isRevealStage ? new THREE.Color(0x050b1b) : isHorrorStage ? new THREE.Color(0x12121a) : isRoadStage ? new THREE.Color(0x14181d) : new THREE.Color(tint.fog ?? 0x05091f).multiplyScalar(0.26),
      emissive: isMeadowStage ? new THREE.Color(0x120b05) : isNightStage ? new THREE.Color(0x01030a) : isRevealStage ? new THREE.Color(0x031b44) : isHorrorStage ? new THREE.Color(0x2b1240) : isRoadStage ? new THREE.Color(0x04070c) : new THREE.Color(tint.hemiGround ?? 0x02051a),
      emissiveIntensity: isMeadowStage ? 0.2 : isNightStage ? 0.16 : isRevealStage ? 0.62 : isHorrorStage ? 0.72 : isRoadStage ? 0.08 : 0.65,
      roughness: isMeadowStage ? 0.84 : isNightStage ? 0.7 : isRevealStage ? 0.42 : isHorrorStage ? 0.5 : isRoadStage ? 0.96 : 0.5,
      metalness: isMeadowStage ? 0.02 : isNightStage ? 0.1 : isRevealStage ? 0.24 : isHorrorStage ? 0.18 : isRoadStage ? 0.08 : 0.18,
    });
    const edgeMaterial = new THREE.MeshBasicMaterial({
      color: isMeadowStage ? new THREE.Color(0xb8f06f) : isNightStage ? new THREE.Color(0xffd36f) : isRevealStage ? new THREE.Color(0x78d9ff) : isHorrorStage ? new THREE.Color(0xa8fff2) : isRoadStage ? new THREE.Color(0x7f8895) : new THREE.Color(this.theme?.cssVars?.accent ?? 0x1b8cff),
      transparent: true,
      opacity: isMeadowStage ? 0.18 : isNightStage ? 0.34 : isRevealStage ? 0.58 : isHorrorStage ? 0.42 : isRoadStage ? 0.26 : 0.26,
      blending: THREE.AdditiveBlending,
    });
    const underGlowMaterial = new THREE.MeshBasicMaterial({
      color: isMeadowStage ? new THREE.Color(0x59b23e) : isNightStage ? new THREE.Color(0x1d4f91) : isRevealStage ? new THREE.Color(0x2bbcff) : isHorrorStage ? new THREE.Color(0xb8fff2) : isRoadStage ? new THREE.Color(0x5f6875) : new THREE.Color(this.theme?.cssVars?.accent2 ?? 0x00c8ff),
      transparent: true,
      opacity: isMeadowStage ? 0.12 : isNightStage ? 0.18 : isRevealStage ? 0.34 : isHorrorStage ? 0.3 : isRoadStage ? 0.1 : 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const topGeometry = new THREE.BoxGeometry(blockSize * 0.98, 0.16, blockSize * 0.98);
    const baseGeometry = new THREE.BoxGeometry(blockSize * 0.9, 0.34, blockSize * 0.9);
    const edgeGeometry = new THREE.BoxGeometry(blockSize * 1.01, 0.028, blockSize * 1.01);
    const glowGeometry = new THREE.BoxGeometry(blockSize * 1.26, 0.03, blockSize * 1.26);
    const railGeometry = new THREE.BoxGeometry(0.052, 0.07, blockSize * 0.92);
    const railMaterial = new THREE.MeshBasicMaterial({
      color: isMeadowStage ? new THREE.Color(0x7fd64a) : isNightStage ? new THREE.Color(0xffdf86) : isRevealStage ? new THREE.Color(0x91f4ff) : isHorrorStage ? new THREE.Color(0xd8fff9) : isRoadStage ? new THREE.Color(0x8c8a72) : new THREE.Color(this.theme?.cssVars?.accent2 ?? 0x22a8ff),
      transparent: true,
      opacity: isMeadowStage ? 0.32 : isNightStage ? 0.28 : isRevealStage ? 0.62 : isHorrorStage ? 0.48 : isRoadStage ? 0.3 : 0.44,
      blending: THREE.AdditiveBlending,
    });
    const coreGeometry = new THREE.BoxGeometry(blockSize * 0.18, 0.045, blockSize * 0.78);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: isMeadowStage ? new THREE.Color(0xd8c56b) : isNightStage ? new THREE.Color(0xc4d9ff) : isRevealStage ? new THREE.Color(0xd6dde8) : isHorrorStage ? new THREE.Color(0xd6dde8) : isRoadStage ? new THREE.Color(0xb17f1f) : new THREE.Color(this.theme?.cssVars?.accent ?? 0x15fff3),
      transparent: true,
      opacity: isMeadowStage ? 0.2 : isNightStage ? 0.16 : isRevealStage ? 0.46 : isHorrorStage ? 0.38 : isRoadStage ? 0.28 : 0.32,
      blending: THREE.AdditiveBlending,
    });
    const meadowMaterials = isMeadowStage ? {
      grass: new THREE.MeshStandardMaterial({ color: 0x65b94a, roughness: 0.95 }),
      stem: new THREE.MeshStandardMaterial({ color: 0x2e7b35, roughness: 0.9 }),
      flowers: [
        new THREE.MeshStandardMaterial({ color: 0xffe66d, roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0xff8db8, roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0xf0f2f4, roughness: 0.72 }),
      ],
    } : null;
    const nightMaterials = isNightStage ? {
      pole: new THREE.MeshStandardMaterial({ color: 0x252c36, emissive: 0x03070c, roughness: 0.48, metalness: 0.42 }),
      shade: new THREE.MeshStandardMaterial({ color: 0x111820, emissive: 0x03070a, roughness: 0.52, metalness: 0.28 }),
      bulb: new THREE.MeshBasicMaterial({ color: 0xffe6a3 }),
      lightPool: new THREE.MeshBasicMaterial({
        color: 0xffd37a,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      } : null;
    const roadLeftMaterial = isRoadStage
      ? new THREE.MeshBasicMaterial({
        color: 0x9aa3b0,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
      })
      : null;
    const roadRightMaterial = isRoadStage
      ? new THREE.MeshBasicMaterial({
        color: 0xc79c2b,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
      })
      : null;

    for (let i = 0; i < this.stage.pathSegments.length; i += 1) {
      const segment = this.stage.pathSegments[i];
      const start = new THREE.Vector3().fromArray(segment.start);
      const end = new THREE.Vector3().fromArray(segment.end);
      const surfaceNormal = new THREE.Vector3().fromArray(segment.surfaceNormal).normalize();
      const direction = end.clone().sub(start);
      const length = direction.length();
      direction.normalize();
      const basis = this.getSurfaceBasis(surfaceNormal, direction);
      const steps = Math.max(1, Math.round(length / blockSize));

      const previousSegment = i > 0 ? this.stage.pathSegments[i - 1] : null;
      const previousNormal = previousSegment
        ? new THREE.Vector3().fromArray(previousSegment.surfaceNormal).normalize()
        : null;
      const surfaceChanged = previousNormal ? previousNormal.distanceTo(surfaceNormal) > 0.1 : false;
      const startStep = i === 0 || surfaceChanged ? 0 : 1;
      for (let step = startStep; step <= steps; step += 1) {
        const position = start.clone().addScaledVector(direction, Math.min(step * blockSize, length));
        const block = new THREE.Group();
        const blockCenter = position
          .clone()
          .addScaledVector(surfaceNormal, -this.stage.ballRideHeight);
        block.position.copy(blockCenter);
        block.quaternion.setFromRotationMatrix(basis.matrix);
        block.userData.rideCenter = position.clone();
        block.userData.surfaceNormal = surfaceNormal.clone();

        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.y = -0.15;
        base.receiveShadow = true;
        base.castShadow = true;
        block.add(base);

        const top = new THREE.Mesh(topGeometry, topMaterials[(i + step) % topMaterials.length]);
        top.position.y = 0.08;
        top.receiveShadow = true;
        top.castShadow = true;
        block.add(top);

        const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
        edge.position.y = 0.185;
        block.add(edge);

        const underGlow = new THREE.Mesh(glowGeometry, underGlowMaterial);
        underGlow.position.y = -0.39;
        block.add(underGlow);

        const leftRail = new THREE.Mesh(railGeometry, isRoadStage ? roadLeftMaterial : railMaterial);
        leftRail.position.set(-blockSize * 0.45, 0.24, 0);
        block.add(leftRail);

        const rightRail = new THREE.Mesh(railGeometry, isRoadStage ? roadRightMaterial : railMaterial);
        rightRail.position.set(blockSize * 0.45, 0.24, 0);
        block.add(rightRail);

        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        core.position.y = -0.04;
        block.add(core);

        if (isRoadStage && surfaceNormal.y > 0.8 && (step + i) % 2 === 0) {
          const dash = new THREE.Mesh(
            new THREE.BoxGeometry(blockSize * 0.11, 0.03, blockSize * 0.34),
            new THREE.MeshBasicMaterial({
              color: 0xc7a140,
              transparent: true,
              opacity: 0.68,
              blending: THREE.AdditiveBlending,
            }),
          );
          dash.position.y = 0.2;
          block.add(dash);
        }

        if (isMeadowStage && surfaceNormal.y > 0.8 && (step + i) % 2 === 0) {
          this.addMeadowDetails(block, blockSize, i * 37 + step, meadowMaterials);
        }

        if (isNightStage && surfaceNormal.y > 0.8 && step > 0 && (step + i) % 5 === 0) {
          this.addStreetLamp(block, blockSize, (step + i) % 2 === 0 ? -1 : 1, nightMaterials);
        }

        this.registerRevealObject(block, blockCenter, surfaceNormal, i * 100 + step);
        this.group.add(block);
        this.blocks.push(block);

        this.blockSurfaces.push({
          rideCenter: position.clone(),
          right: basis.right.clone(),
          forward: basis.forward.clone(),
          surfaceNormal: basis.normal.clone(),
          halfWidth: blockSize / 2,
          halfLength: blockSize / 2,
          collisionPadding: 0.04,
        });
      }
    }
  }

  buildTurnPads() {
    const padSize = this.stage.blockSize * 0.98;
    const isMeadowStage = this.stage.id === 'stage2';
    const isNightStage = this.stage.id === 'stage3';
    const isRevealStage = Boolean(this.stage.mechanics?.reveal) && !this.stage.mechanics?.horror;
    const isHorrorStage = Boolean(this.stage.mechanics?.horror);
    const isRoadStage = Boolean(this.stage.mechanics?.road);
    const padGeometry = new THREE.BoxGeometry(padSize, 0.13, padSize);
    const tint = this.theme?.gameTint ?? {};
    const padMaterial = new THREE.MeshStandardMaterial({
      color: isMeadowStage ? new THREE.Color(0x5d9d3d) : isNightStage ? new THREE.Color(0x111827) : isRevealStage ? new THREE.Color(0x102144) : isHorrorStage ? new THREE.Color(0x101015) : isRoadStage ? new THREE.Color(0x14181d) : new THREE.Color(tint.fog ?? 0x10255d),
      emissive: isMeadowStage ? new THREE.Color(0x183a12) : isNightStage ? new THREE.Color(0x08101e) : isRevealStage ? new THREE.Color(0x0a4da8) : isHorrorStage ? new THREE.Color(0x26083c) : isRoadStage ? new THREE.Color(0x04070c) : new THREE.Color(tint.key ?? 0x092065),
      emissiveIntensity: isMeadowStage ? 0.22 : isNightStage ? 0.42 : isRevealStage ? 1.08 : isHorrorStage ? 0.72 : isRoadStage ? 0.08 : 0.92,
      roughness: isMeadowStage ? 0.88 : isNightStage ? 0.62 : isRevealStage ? 0.3 : isHorrorStage ? 0.84 : isRoadStage ? 0.98 : 0.24,
      metalness: isMeadowStage ? 0.02 : isNightStage ? 0.1 : isRevealStage ? 0.24 : isHorrorStage ? 0.04 : isRoadStage ? 0.08 : 0.3,
    });
    const rimMaterial = new THREE.MeshBasicMaterial({
      color: isMeadowStage ? new THREE.Color(0xf4df72) : isNightStage ? new THREE.Color(0xffd36f) : isRevealStage ? new THREE.Color(0x91f4ff) : isHorrorStage ? new THREE.Color(0xb8fff2) : isRoadStage ? new THREE.Color(0xb4a67b) : new THREE.Color(this.theme?.cssVars?.accent2 ?? 0x3affd6),
      transparent: true,
      opacity: isMeadowStage ? 0.42 : isNightStage ? 0.5 : isRevealStage ? 0.68 : isHorrorStage ? 0.46 : isRoadStage ? 0.3 : 0.58,
      blending: THREE.AdditiveBlending,
    });
    const rimGeometry = new THREE.BoxGeometry(padSize * 1.03, 0.028, padSize * 1.03);
    const pulseGeometry = new THREE.BoxGeometry(padSize * 0.7, 0.032, 0.05);

    for (const turn of this.stage.turnPoints) {
      const position = new THREE.Vector3().fromArray(turn.position);
      const surfaces = [
        {
          normal: new THREE.Vector3().fromArray(turn.incomingSurfaceNormal),
          direction: new THREE.Vector3().fromArray(turn.incomingDirection),
        },
        {
          normal: new THREE.Vector3().fromArray(turn.outgoingSurfaceNormal),
          direction: new THREE.Vector3().fromArray(turn.outgoingDirection),
        },
      ];

      const surfaceChangesAtTurn = surfaces[0].normal.clone().normalize().distanceTo(surfaces[1].normal.clone().normalize()) > 0.1;
      surfaces.forEach((surface, surfaceIndex) => {
        const basis = this.getSurfaceBasis(surface.normal, surface.direction);
        if (surfaceIndex === 0 || surfaceChangesAtTurn) {
          const pad = new THREE.Group();
          const padCenter = position.clone().addScaledVector(basis.normal, -this.stage.ballRideHeight);
          pad.position.copy(padCenter);
          pad.quaternion.setFromRotationMatrix(basis.matrix);

          const body = new THREE.Mesh(padGeometry, padMaterial);
          body.position.y = 0.07;
          body.receiveShadow = true;
          body.castShadow = true;
          pad.add(body);

          const rim = new THREE.Mesh(rimGeometry, rimMaterial);
          rim.position.y = 0.155;
          pad.add(rim);

          const pulse = new THREE.Mesh(pulseGeometry, rimMaterial);
          pulse.position.y = 0.19;
          pad.add(pulse);

          this.registerRevealObject(pad, padCenter, basis.normal, turn.beatIndex * 10 + surfaceIndex);
          this.group.add(pad);
        }

        this.blockSurfaces.push({
          rideCenter: position.clone(),
          right: basis.right.clone(),
          forward: basis.forward.clone(),
          surfaceNormal: basis.normal.clone(),
          halfWidth: Math.max(this.stage.turnRadius, padSize * 0.72),
          halfLength: Math.max(this.stage.turnRadius, padSize * 0.72),
          collisionPadding: this.stage.blockSize * 0.22,
        });
      });
    }
  }

  buildTurnMarkers() {
    const geometry = new THREE.TorusGeometry(0.5, 0.025, 8, 36);
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(this.theme?.cssVars?.accent2 ?? 0xd9bcff),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });

    for (const turn of this.stage.turnPoints) {
      const marker = new THREE.Mesh(geometry, material);
      const position = new THREE.Vector3().fromArray(turn.position);
      const surfaceNormal = new THREE.Vector3().fromArray(turn.incomingSurfaceNormal).normalize();
      marker.position.copy(position.clone().addScaledVector(surfaceNormal, -this.stage.ballRideHeight + 0.21));
      marker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), surfaceNormal);
      marker.visible = false;
      this.group.add(marker);
      this.turnMarkers.push(marker);
    }
  }

  buildTurnArrows() {
    const arrowColor = 0xff2020;
    const shaftLength = Math.max(0.26, this.stage.blockSize * 0.32);
    const shaftRadius = Math.max(0.035, this.stage.blockSize * 0.04);
    const headLength = Math.max(0.12, this.stage.blockSize * 0.15);
    const headRadius = Math.max(0.09, this.stage.blockSize * 0.1);
    const arrowMaterial = new THREE.MeshStandardMaterial({
      color: arrowColor,
      emissive: 0x7a0000,
      emissiveIntensity: 0.95,
      roughness: 0.36,
      metalness: 0.06,
      transparent: true,
      opacity: 0.94,
    });
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: arrowColor,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shaftGeometry = new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftLength, 6);
    const headGeometry = new THREE.ConeGeometry(headRadius, headLength, 6);
    const glowGeometry = new THREE.SphereGeometry(headRadius * 1.15, 6, 4);

    for (const turn of this.stage.turnPoints) {
      const position = new THREE.Vector3().fromArray(turn.position);
      const outgoing = new THREE.Vector3().fromArray(turn.outgoingDirection).normalize();
      const surfaceNormal = new THREE.Vector3().fromArray(turn.outgoingSurfaceNormal).normalize();
      const arrowOrigin = position
        .clone()
        .addScaledVector(surfaceNormal, -this.stage.ballRideHeight + 0.86)
        .addScaledVector(outgoing, this.stage.blockSize * 0.12);
      const arrow = new THREE.Group();
      arrow.position.copy(arrowOrigin);
      arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), outgoing);

      const shaft = new THREE.Mesh(shaftGeometry, arrowMaterial);
      shaft.position.y = shaftLength * 0.5;
      arrow.add(shaft);

      const head = new THREE.Mesh(headGeometry, arrowMaterial);
      head.position.y = shaftLength + headLength * 0.5;
      arrow.add(head);

      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      glow.position.y = shaftLength + headLength * 0.5;
      glow.scale.set(1, 1, 0.65);
      arrow.add(glow);

      arrow.userData.baseOrigin = arrowOrigin.clone();
      arrow.userData.surfaceNormal = surfaceNormal.clone();
      arrow.userData.phase = turn.beatIndex * 0.37;
      arrow.userData.head = head;
      arrow.userData.shaft = shaft;
      arrow.userData.glow = glow;

      this.group.add(arrow);
      this.turnArrows.push(arrow);
    }
  }

  buildCoins() {
    const coinBodyMaterial = new THREE.MeshStandardMaterial({
      color: 0xf0c64b,
      emissive: 0x6d4300,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.78,
    });
    const coinRimMaterial = new THREE.MeshStandardMaterial({
      color: 0xe2b63b,
      emissive: 0x7a4c00,
      emissiveIntensity: 0.2,
      roughness: 0.22,
      metalness: 0.92,
    });
    const coinInsetMaterial = new THREE.MeshStandardMaterial({
      color: 0xc98d12,
      emissive: 0x381c00,
      emissiveIntensity: 0.14,
      roughness: 0.56,
      metalness: 0.44,
    });
    const coinGeometry = new THREE.CylinderGeometry(0.29, 0.29, 0.08, 28, 1, false);
    const coinInsetGeometry = new THREE.CylinderGeometry(0.22, 0.22, 0.012, 24);
    const coinRingGeometry = new THREE.TorusGeometry(0.24, 0.022, 8, 28);
    const coinGlowGeometry = new THREE.SphereGeometry(0.32, 18, 18);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xd8a73a,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let i = 0; i < this.stage.pathSegments.length; i += 1) {
      const segment = this.stage.pathSegments[i];
      const start = new THREE.Vector3().fromArray(segment.start);
      const end = new THREE.Vector3().fromArray(segment.end);
      const surfaceNormal = new THREE.Vector3().fromArray(segment.surfaceNormal).normalize();
      const travel = end.clone().sub(start);
      const length = travel.length();
      if (length < this.stage.blockSize * 2.8) continue;

      const direction = travel.normalize();
      const basis = this.getSurfaceBasis(surfaceNormal, direction);
      const coinCount = Math.max(1, Math.floor(length / (this.stage.blockSize * 3.2)));

      for (let coinIndex = 1; coinIndex <= coinCount; coinIndex += 1) {
        const t = coinIndex / (coinCount + 1);
        if (t < 0.18 || t > 0.82) continue;

        const position = start.clone()
          .lerp(end, t)
          .addScaledVector(basis.normal, 0.42);
        const coin = new THREE.Group();
        coin.position.copy(position);
        coin.quaternion.setFromRotationMatrix(basis.matrix);

        const spin = new THREE.Group();
        spin.rotation.z = Math.PI / 2;
        coin.add(spin);

        const body = new THREE.Mesh(coinGeometry, coinBodyMaterial);
        body.castShadow = true;
        body.receiveShadow = true;
        spin.add(body);

        const frontInset = new THREE.Mesh(coinInsetGeometry, coinInsetMaterial);
        frontInset.position.y = 0.046;
        spin.add(frontInset);

        const backInset = new THREE.Mesh(coinInsetGeometry, coinInsetMaterial);
        backInset.position.y = -0.046;
        backInset.rotation.x = Math.PI;
        spin.add(backInset);

        const ring = new THREE.Mesh(coinRingGeometry, coinRimMaterial);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0;
        spin.add(ring);

        const glow = new THREE.Mesh(coinGlowGeometry, glowMaterial);
        glow.scale.set(1.2, 1.2, 0.28);
        spin.add(glow);

        this.group.add(coin);
        this.coins.push({
          group: coin,
          spin,
          center: position,
          normal: basis.normal.clone(),
          right: basis.right.clone(),
          forward: basis.forward.clone(),
          collected: false,
          spinOffset: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  buildJumpObstacles() {
    if (!this.stage.mechanics?.jumpObstacles) return;

    const coneMaterial = new THREE.MeshStandardMaterial({
      color: 0xff8a1f,
      emissive: 0x4f1f00,
      emissiveIntensity: 0.28,
      roughness: 0.66,
      metalness: 0.08,
    });
    const stripeMaterial = new THREE.MeshStandardMaterial({
      color: 0xffe1a3,
      emissive: 0x6d3d00,
      emissiveIntensity: 0.18,
      roughness: 0.42,
      metalness: 0.05,
    });
    const shadowMaterial = new THREE.MeshBasicMaterial({
      color: 0x251f1a,
      transparent: true,
      opacity: 0.22,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    const coneGeometry = new THREE.ConeGeometry(0.2, 0.42, 5, 1);
    const stripeGeometry = new THREE.CylinderGeometry(0.13, 0.15, 0.055, 5, 1, false);
    const shadowGeometry = new THREE.CylinderGeometry(0.28, 0.3, 0.012, 18);

    const flatSegments = this.stage.pathSegments.filter((segment) => {
      const normal = new THREE.Vector3().fromArray(segment.surfaceNormal).normalize();
      const travel = new THREE.Vector3().fromArray(segment.end).sub(new THREE.Vector3().fromArray(segment.start));
      return normal.y > 0.8 && travel.length() > this.stage.blockSize * 3.6;
    });

    if (!flatSegments.length) return;

    const obstacleSlots = Math.min(8, Math.max(6, Math.floor(flatSegments.length / 3)));
    for (let slot = 0; slot < obstacleSlots; slot += 1) {
      const segment = flatSegments[Math.min(flatSegments.length - 1, Math.floor((slot + 0.5) * flatSegments.length / obstacleSlots))];
      const start = new THREE.Vector3().fromArray(segment.start);
      const end = new THREE.Vector3().fromArray(segment.end);
      const surfaceNormal = new THREE.Vector3().fromArray(segment.surfaceNormal).normalize();
      const travel = end.clone().sub(start);
      const direction = travel.normalize();
      const basis = this.getSurfaceBasis(surfaceNormal, direction);
      const t = 0.5;
      const center = start.clone()
        .lerp(end, t)
        .addScaledVector(basis.normal, 0.11);
      const obstacle = new THREE.Group();
      obstacle.position.copy(center);
      obstacle.quaternion.setFromRotationMatrix(basis.matrix);

      const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
      shadow.rotation.x = Math.PI / 2;
      shadow.position.y = -0.18;
      obstacle.add(shadow);

      const cone = new THREE.Mesh(coneGeometry, coneMaterial);
      cone.castShadow = true;
      cone.receiveShadow = true;
      cone.position.y = 0;
      cone.renderOrder = 10;
      obstacle.add(cone);

      const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
      stripe.position.y = 0.045;
      stripe.renderOrder = 11;
      obstacle.add(stripe);

      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 12, 10),
        new THREE.MeshBasicMaterial({
          color: 0xffbc5c,
          transparent: true,
          opacity: 0.14,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      glow.position.y = 0.01;
      glow.scale.set(1.1, 1.1, 0.48);
      glow.renderOrder = 9;
      obstacle.add(glow);

      const hitRadius = 0.24;
      obstacle.userData = { center: center.clone(), hitRadius, active: true };

      this.group.add(obstacle);
      this.jumpObstacles.push({
        group: obstacle,
        center: center.clone(),
        hitRadius,
        active: true,
        index: slot,
      });
    }
  }

  updateCoins(deltaTime) {
    for (const coin of this.coins) {
      if (coin.collected) continue;
      if (coin.spin) {
        coin.spin.rotation.y += deltaTime * 3.2;
      } else {
        coin.group.rotateY(deltaTime * 3.2);
      }
      coin.group.position.copy(coin.center).addScaledVector(coin.normal, Math.sin(performance.now() * 0.004 + coin.spinOffset) * 0.055);
    }
  }

  updateVisibility(playerPosition) {
    const isRevealStage = Boolean(this.stage.mechanics?.reveal);
    const floorBlockRange = this.stage.mechanics?.endless ? 18 : 20;
    const wallBlockRange = this.stage.mechanics?.endless ? 12 : 14;
    const coinRange = this.stage.mechanics?.horror ? 10.5 : 13;
    const arrowRange = 15;

    if (!isRevealStage) {
      for (const block of this.blocks) {
        const center = block.userData.rideCenter ?? block.position;
        const normal = block.userData.surfaceNormal;
        const isWallBlock = normal && Math.abs(normal.y) < 0.5;
        const range = isWallBlock ? wallBlockRange : floorBlockRange;
        block.visible = playerPosition.distanceTo(center) <= range;
      }
    }

    for (const coin of this.coins) {
      if (coin.collected) continue;
      coin.group.visible = playerPosition.distanceTo(coin.center) <= coinRange;
    }

    for (const arrow of this.turnArrows) {
      const origin = arrow.userData.baseOrigin ?? arrow.position;
      arrow.visible = playerPosition.distanceTo(origin) <= arrowRange;
    }
  }

  updateReveal(playerPosition, deltaTime) {
    if (!this.stage.mechanics?.reveal) return;
    const isHorrorStage = Boolean(this.stage.mechanics?.horror);

    for (const object of this.revealObjects) {
      const target = object.userData.revealTarget;
      const hidden = object.userData.revealHidden;
      const distance = playerPosition.distanceTo(target);
      const shouldReveal = distance < (isHorrorStage ? 11.8 : 8.4);
      const speed = isHorrorStage
        ? (shouldReveal ? 10.5 : 2.8)
        : (shouldReveal ? 6.5 : 1.4);
      const goal = shouldReveal ? 1 : 0;
      const current = object.userData.revealProgress ?? 0;
      const next = THREE.MathUtils.damp(current, goal, speed, deltaTime);
      object.userData.revealProgress = next;

      const eased = 1 - ((1 - next) ** 3);
      object.position.lerpVectors(hidden, target, eased);
      const flicker = isHorrorStage ? 0.08 * Math.sin(performance.now() * 0.016 + object.userData.revealOrder) : 0;
      const squash = Math.sin(eased * Math.PI) * (isHorrorStage ? 0.16 : 0.08);
      const base = isHorrorStage ? 0.16 : 0.18;
      const size = base + eased * (1 - base) + squash + flicker;
      object.scale.set(size, Math.max(0.05, size - squash * 0.7), size);
      object.visible = true;
      if (isHorrorStage) {
        const pulse = 0.78 + Math.sin(performance.now() * 0.009 + object.userData.revealOrder) * 0.18;
        object.traverse((child) => {
          if (!child.material) return;
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((material) => {
            const baseOpacity = material.userData.baseOpacity ?? 1;
            const farOpacity = Math.max(0.12, baseOpacity * 0.26);
            const nearOpacity = Math.max(0.55, baseOpacity);
            material.opacity = THREE.MathUtils.lerp(farOpacity, nearOpacity, next * pulse);
          });
        });
      }
    }

    for (const coin of this.coins) {
      if (coin.collected) continue;
      coin.group.visible = playerPosition.distanceTo(coin.center) < (isHorrorStage ? 10.5 : 9.2);
    }

    if (!this.stage.mechanics?.ghosts) return;

    for (const ghost of this.ghosts) {
      const anchor = ghost.userData.anchor;
      const distance = playerPosition.distanceTo(anchor);
      const close = distance < 15;
      const current = ghost.userData.revealProgress ?? 0;
      const next = THREE.MathUtils.damp(current, close ? 1 : 0, close ? 5.5 : 2.6, deltaTime);
      ghost.userData.revealProgress = next;
      ghost.visible = next > 0.04;

      const time = performance.now() * 0.001 + ghost.userData.phase;
      const rush = Math.sin(Math.min(1, next) * Math.PI) * 1.8;
      ghost.position.copy(anchor)
        .addScaledVector(ghost.userData.direction, rush)
        .add(new THREE.Vector3(0, Math.sin(time * 3.2) * 0.22, 0));
      ghost.rotation.y = time * 0.9;
      ghost.scale.setScalar(0.2 + next * 0.9 + Math.sin(time * 7) * 0.04);
      ghost.children.forEach((child) => {
        if (child.material?.opacity !== undefined) {
          child.material.opacity = child.material.color?.getHex() === 0x05070a ? Math.min(0.8, next) : 0.18 + next * 0.44;
        }
      });
    }
  }

  updateJumpObstacles(playerPosition) {
    if (!this.stage.mechanics?.jumpObstacles) return;

    for (const obstacle of this.jumpObstacles) {
      const distance = playerPosition.distanceTo(obstacle.center);
      obstacle.group.visible = distance < 13;
    }
  }

  updateTurnArrows(deltaTime) {
    const now = performance.now() * 0.001;
    for (const arrow of this.turnArrows) {
      const pulse = Math.sin(now * 4.6 + arrow.userData.phase) * 0.08;
      arrow.position.copy(arrow.userData.baseOrigin).addScaledVector(arrow.userData.surfaceNormal, pulse);
      const scale = 1 + Math.max(0, pulse) * 0.45;
      arrow.userData.head.scale.setScalar(scale);
      arrow.userData.glow.scale.set(1 + scale * 0.08, 1 + scale * 0.08, 0.65);
      arrow.userData.shaft.material.opacity = 0.78 + Math.max(0, pulse) * 1.6;
      arrow.userData.head.material.opacity = 0.86 + Math.max(0, pulse) * 1.1;
      arrow.userData.glow.material.opacity = 0.12 + Math.max(0, pulse) * 0.7;
    }
  }

  collectCoins(playerPosition, options = {}) {
    let collectedCount = 0;
    const magnetRange = options.magnetRange ?? 0;

    for (const coin of this.coins) {
      if (coin.collected) continue;
      const relative = playerPosition.clone().sub(coin.center);
      const centerOffset = Math.abs(relative.dot(coin.right));
      const forwardOffset = Math.abs(relative.dot(coin.forward));
      const normalOffset = Math.abs(relative.dot(coin.normal));
      const onCenterLine = centerOffset <= 0.32;
      const closeAlongTrack = forwardOffset <= 0.46;
      const closeToSurface = normalOffset <= 0.72;
      const magnetCollect = magnetRange > 0 && playerPosition.distanceTo(coin.center) <= magnetRange;

      if (magnetCollect || (onCenterLine && closeAlongTrack && closeToSurface)) {
        coin.collected = true;
        coin.group.visible = false;
        collectedCount += 1;
        console.log('[Coin] collected', {
          centerOffset: centerOffset.toFixed(2),
          forwardOffset: forwardOffset.toFixed(2),
          normalOffset: normalOffset.toFixed(2),
        });
      }
    }

    return collectedCount;
  }

  hitJumpObstacle(playerPosition) {
    if (!this.stage.mechanics?.jumpObstacles) return null;

    for (const obstacle of this.jumpObstacles) {
      if (!obstacle.active) continue;
      const distance = playerPosition.distanceTo(obstacle.center);
      if (distance <= obstacle.hitRadius) {
        return obstacle;
      }
    }

    return null;
  }

  getJumpObstacleAhead(playerPosition, playerDirection) {
    if (!this.stage.mechanics?.jumpObstacles) return null;
    if (!playerDirection || playerDirection.lengthSq() <= 0.001) return null;

    const direction = playerDirection.clone().normalize();
    let bestObstacle = null;
    let bestForwardDistance = Infinity;

    for (const obstacle of this.jumpObstacles) {
      if (!obstacle.active) continue;
      const relative = obstacle.center.clone().sub(playerPosition);
      const forwardDistance = relative.dot(direction);
      if (forwardDistance < -0.24 || forwardDistance > 1.55) continue;

      const lateralDistance = relative.clone().addScaledVector(direction, -forwardDistance).length();
      if (lateralDistance > 0.7) continue;

      if (forwardDistance < bestForwardDistance) {
        bestObstacle = obstacle;
        bestForwardDistance = forwardDistance;
      }
    }

    return bestObstacle;
  }

  setTurnMarkersVisible(visible) {
    if (this.markersVisible === visible) return;
    this.markersVisible = visible;
    this.turnMarkers.forEach((marker) => {
      marker.visible = visible;
    });
  }

  hasBlockUnder(position, preferredNormal = null) {
    return Boolean(this.getSurfaceUnder(position, preferredNormal));
  }

  getSurfaceUnder(position, preferredNormal = null) {
    let bestSurface = null;
    let bestNormalDistance = Infinity;
    let bestPreferredDistance = Infinity;
    const preferred = preferredNormal?.clone?.().normalize?.() ?? null;

    for (const surface of this.blockSurfaces) {
      const relative = position.clone().sub(surface.rideCenter);
      const rightDistance = Math.abs(relative.dot(surface.right));
      const forwardDistance = Math.abs(relative.dot(surface.forward));
      const normalDistance = Math.abs(relative.dot(surface.surfaceNormal));

      const containsPoint = (
        rightDistance <= surface.halfWidth + (surface.collisionPadding ?? 0) &&
        forwardDistance <= surface.halfLength + (surface.collisionPadding ?? 0) &&
        normalDistance <= 0.62
      );

      if (!containsPoint) continue;

      const preferredDistance = preferred
        ? preferred.distanceTo(surface.surfaceNormal)
        : 0;
      const closerToSurface = normalDistance < bestNormalDistance - 0.001;
      const sameSurfaceDistance = Math.abs(normalDistance - bestNormalDistance) <= 0.001;
      const closerToPreferred = preferredDistance < bestPreferredDistance;

      if (closerToSurface || (sameSurfaceDistance && closerToPreferred)) {
        bestNormalDistance = normalDistance;
        bestPreferredDistance = preferredDistance;
        bestSurface = surface;
      }
    }

    return bestSurface;
  }
}
