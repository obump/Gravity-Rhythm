import * as THREE from 'three';

const BALL_RADIUS = 0.26;
const BALL_GLOW_RADIUS = 0.42;
const CONTACT_GLOW_RADIUS = 0.34;
const VISUAL_SURFACE_DROP = 0.08;
const CONTACT_SURFACE_OFFSET = 0.34;
const TOY_SKIN_KINDS = new Set([
  'slime',
  'cube',
  'dumpling',
  'wappu',
  'fish',
  'zombie',
  'snowman',
  'axolotl',
  'frog',
  'monster',
]);

function makeStandardMaterial(color, emissive = 0x000000) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: 0.12,
    roughness: 0.82,
    metalness: 0.02,
  });
}

export default class Player {
  constructor(stage, cosmetics = {}) {
    this.stage = stage;
    const ballColors = cosmetics.ball ?? {};
    const itemColors = cosmetics.item ?? {};
    const skin = cosmetics.skin ?? {};
    const ballColor = new THREE.Color(ballColors.ballColor ?? 0xffb22e);
    const emissiveColor = new THREE.Color(ballColors.emissiveColor ?? 0xff7a00);
    const glowColor = new THREE.Color(ballColors.glowColor ?? 0xff8c24);
    const trailColor = new THREE.Color(ballColors.trailColor ?? itemColors.trailColor ?? 0xffc45f);
    const contactColor = new THREE.Color(ballColors.contactColor ?? glowColor);

    this.position = new THREE.Vector3().fromArray(stage.startPosition);
    this.currentDirection = new THREE.Vector3().fromArray(stage.startDirection).normalize();
    this.surfaceNormal = new THREE.Vector3().fromArray(stage.startSurfaceNormal).normalize();
    this.group = new THREE.Group();
    this.trailPoints = [];
    this.maxTrailPoints = 42;
    this.fallVelocity = 0;
    this.isFalling = false;
    this.fallDirection = new THREE.Vector3(0, -1, 0);
    this.isJumping = false;
    this.jumpElapsed = 0;
    this.jumpDuration = 0.44;
    this.jumpHeight = 0.9;
    this.jumpVisualOffset = 0;
    this.walkPhase = 0;
    this.skinKind = skin.kind;
    this.isWalkerSkin = skin.kind === 'walker' || skin.kind === 'crewmate' || skin.kind === 'roblox';
    this.isCarSkin = skin.kind === 'car';
    this.isToySkin = TOY_SKIN_KINDS.has(skin.kind);

    const ballGeometry = new THREE.SphereGeometry(BALL_RADIUS, 32, 32);
    const ballMaterial = new THREE.MeshStandardMaterial({
      color: ballColor,
      emissive: emissiveColor,
      emissiveIntensity: 2.15,
      roughness: 0.62,
      metalness: 0,
    });
    this.ball = new THREE.Mesh(ballGeometry, ballMaterial);
    if (this.skinKind === 'pumpkin') {
      this.decoratePumpkinBall();
    } else if (!this.isToySkin) {
      this.decorateNoveltyBall(this.skinKind, ballColor, glowColor);
    }
    this.group.add(this.ball);

    this.walker = null;
    this.walkerParts = null;
    this.car = null;
    this.carParts = null;
    this.toy = null;
    this.toyParts = null;
    if (this.isCarSkin) {
      this.car = this.createCarModel(skin);
      this.group.add(this.car);
      this.ball.visible = false;
    } else if (this.isWalkerSkin) {
      if (this.skinKind === 'crewmate') {
        this.walker = this.createCrewmateModel();
      } else if (this.skinKind === 'roblox') {
        this.walker = this.createRobloxModel();
      } else {
        this.walker = this.createWalkerModel();
      }
      this.group.add(this.walker);
      this.ball.visible = false;
    } else if (this.isToySkin) {
      this.toy = this.createToyModel(skin);
      this.group.add(this.toy);
      this.ball.visible = false;
    }

    const glowGeometry = new THREE.SphereGeometry(BALL_GLOW_RADIUS, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: glowColor,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.glow = new THREE.Mesh(glowGeometry, glowMaterial);
    this.glow.visible = !this.isWalkerSkin && !this.isCarSkin && !this.isToySkin;
    this.group.add(this.glow);

    const contactGeometry = new THREE.CircleGeometry(CONTACT_GLOW_RADIUS, 32);
    const contactMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(contactColor).multiplyScalar(0.82),
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.contactGlow = new THREE.Mesh(contactGeometry, contactMaterial);
    this.group.add(this.contactGlow);

    this.trailGeometry = new THREE.BufferGeometry();
    this.trailMaterial = new THREE.LineBasicMaterial({
      color: trailColor,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    this.trail = new THREE.Line(this.trailGeometry, this.trailMaterial);
  }

  createCarModel(skin = {}) {
    const model = new THREE.Group();
    const bodyColor = new THREE.Color(skin.bodyColor ?? 0xef4444);
    const bodyDarkColor = new THREE.Color(skin.bodyDarkColor ?? 0x7f1d1d);
    const windowColor = new THREE.Color(skin.windowColor ?? 0xbfeeff);
    const wheelColor = new THREE.Color(skin.wheelColor ?? 0x151515);
    const rimColor = new THREE.Color(skin.rimColor ?? 0xf3f4f6);
    const headlightColor = new THREE.Color(skin.headlightColor ?? 0xfff0b3);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.24, 0.38),
      new THREE.MeshStandardMaterial({ color: bodyColor, emissive: bodyDarkColor, roughness: 0.48, metalness: 0.18 }),
    );
    body.position.set(0, 0.34, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    model.add(body);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.2, 0.28),
      new THREE.MeshStandardMaterial({ color: windowColor, emissive: 0x0b1a2a, transparent: true, opacity: 0.88, roughness: 0.18, metalness: 0.12 }),
    );
    cabin.position.set(-0.05, 0.52, 0);
    cabin.castShadow = true;
    model.add(cabin);

    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.13, 0.34),
      new THREE.MeshStandardMaterial({ color: bodyDarkColor, emissive: 0x160707, roughness: 0.62, metalness: 0.1 }),
    );
    hood.position.set(0.23, 0.3, 0);
    hood.castShadow = true;
    model.add(hood);

    const bumper = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.08, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.8, metalness: 0.04 }),
    );
    bumper.position.set(0.4, 0.27, 0);
    model.add(bumper);

    const headlightGeometry = new THREE.SphereGeometry(0.028, 10, 8);
    const headlightMaterial = new THREE.MeshBasicMaterial({ color: headlightColor });
    const headlightLeft = new THREE.Mesh(headlightGeometry, headlightMaterial);
    headlightLeft.position.set(0.41, 0.31, -0.11);
    const headlightRight = headlightLeft.clone();
    headlightRight.position.z = 0.11;
    model.add(headlightLeft, headlightRight);

    const wheelGeometry = new THREE.CylinderGeometry(0.09, 0.09, 0.06, 14);
    const wheelMaterial = new THREE.MeshStandardMaterial({ color: wheelColor, roughness: 0.88, metalness: 0.05 });
    const rimMaterial = new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.3, metalness: 0.6 });
    const wheelPositions = [
      [-0.24, 0.16, -0.18],
      [-0.24, 0.16, 0.18],
      [0.22, 0.16, -0.18],
      [0.22, 0.16, 0.18],
    ];
    this.carParts = { wheelPivots: [] };
    wheelPositions.forEach(([x, y, z], index) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, z);
      const tire = new THREE.Mesh(wheelGeometry, wheelMaterial);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      tire.receiveShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.065, 12), rimMaterial);
      rim.rotation.z = Math.PI / 2;
      pivot.add(tire, rim);
      model.add(pivot);
      this.carParts.wheelPivots[index] = pivot;
    });

    const roofLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.06, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xe0b24e, emissive: 0x8c5b12, emissiveIntensity: 0.28, roughness: 0.22, metalness: 0.05 }),
    );
    roofLight.position.set(-0.12, 0.63, 0);
    model.add(roofLight);

    model.scale.setScalar(0.9);
    model.userData = { car: true };
    return model;
  }

  decoratePumpkinBall() {
    const grooveMaterial = new THREE.MeshBasicMaterial({
      color: 0x7a3000,
      transparent: true,
      opacity: 0.42,
    });
    const faceMaterial = new THREE.MeshBasicMaterial({
      color: 0xfff06a,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stemMaterial = makeStandardMaterial(0x3f6f12, 0x112c04);

    for (let i = -2; i <= 2; i += 1) {
      const groove = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.006, 8, 42), grooveMaterial);
      groove.scale.x = 0.28 + Math.abs(i) * 0.14;
      groove.rotation.y = i * 0.26;
      groove.position.z = -0.002;
      this.ball.add(groove);
    }

    const makeTriangle = (name, x, y, scale, rotation = 0) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.055);
      shape.lineTo(-0.055, -0.045);
      shape.lineTo(0.055, -0.045);
      shape.lineTo(0, 0.055);
      const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), faceMaterial);
      mesh.name = name;
      mesh.position.set(x, y, -BALL_RADIUS - 0.006);
      mesh.rotation.z = rotation;
      mesh.scale.setScalar(scale);
      this.ball.add(mesh);
      return mesh;
    };

    makeTriangle('pumpkinEyeLeft', -0.085, 0.055, 0.78, -0.08);
    makeTriangle('pumpkinEyeRight', 0.085, 0.055, 0.78, 0.08);
    makeTriangle('pumpkinNose', 0, -0.01, 0.46, Math.PI);

    const mouth = new THREE.Group();
    mouth.position.set(0, -0.095, -BALL_RADIUS - 0.008);
    const toothGeometry = new THREE.BoxGeometry(0.045, 0.055, 0.01);
    for (let i = 0; i < 5; i += 1) {
      const tooth = new THREE.Mesh(toothGeometry, faceMaterial);
      tooth.position.set(-0.09 + i * 0.045, Math.sin(i * 1.2) * 0.018, 0);
      tooth.rotation.z = (i - 2) * 0.18;
      mouth.add(tooth);
    }
    this.ball.add(mouth);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.052, 0.12, 7), stemMaterial);
    stem.position.set(0.02, BALL_RADIUS + 0.045, 0.015);
    stem.rotation.z = -0.28;
    stem.castShadow = true;
    this.ball.add(stem);
  }

  decorateNoveltyBall(kind, baseColor, glowColor) {
    const faceMaterial = new THREE.MeshBasicMaterial({
      color: 0x111827,
      depthWrite: false,
    });
    const whiteMaterial = new THREE.MeshBasicMaterial({
      color: 0xf8fbff,
      depthWrite: false,
    });
    const pinkMaterial = new THREE.MeshStandardMaterial({
      color: 0xff8ecf,
      emissive: 0x5f123c,
      emissiveIntensity: 0.35,
      roughness: 0.58,
    });
    const accentMaterial = new THREE.MeshStandardMaterial({
      color: glowColor.clone().multiplyScalar(1.05),
      emissive: glowColor,
      emissiveIntensity: 0.55,
      roughness: 0.5,
    });

    const addEye = (x, y, scale = 1) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035 * scale, 10, 8), faceMaterial);
      eye.position.set(x, y, -BALL_RADIUS - 0.006);
      eye.scale.z = 0.34;
      this.ball.add(eye);
      return eye;
    };

    const addSmile = (y = -0.065, width = 0.11) => {
      const smile = new THREE.Mesh(new THREE.BoxGeometry(width, 0.014, 0.01), faceMaterial);
      smile.position.set(0, y, -BALL_RADIUS - 0.008);
      smile.rotation.z = -0.08;
      this.ball.add(smile);
    };

    if (kind === 'slime') {
      addEye(-0.075, 0.045);
      addEye(0.075, 0.045);
      addSmile(-0.055, 0.12);
      for (let i = 0; i < 5; i += 1) {
        const drip = new THREE.Mesh(new THREE.SphereGeometry(0.035 + i * 0.004, 10, 8), accentMaterial);
        drip.position.set(-0.14 + i * 0.07, -0.2 - (i % 2) * 0.025, -0.02);
        drip.scale.y = 1.35;
        this.ball.add(drip);
      }
      return;
    }

    if (kind === 'cube') {
      this.ball.scale.set(0.92, 0.92, 0.92);
      const cubeWire = new THREE.Mesh(
        new THREE.BoxGeometry(BALL_RADIUS * 1.55, BALL_RADIUS * 1.55, BALL_RADIUS * 1.55),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.18,
          wireframe: true,
        }),
      );
      this.ball.add(cubeWire);
      addEye(-0.07, 0.04);
      addEye(0.07, 0.04);
      addSmile(-0.06, 0.1);
      return;
    }

    if (kind === 'dumpling') {
      const foldGeometry = new THREE.TorusGeometry(0.18, 0.01, 6, 32, Math.PI);
      const fold = new THREE.Mesh(foldGeometry, accentMaterial);
      fold.position.set(0, 0.08, -0.11);
      fold.rotation.x = Math.PI * 0.18;
      this.ball.add(fold);
      addEye(-0.065, 0.01);
      addEye(0.065, 0.01);
      addSmile(-0.08, 0.09);
      return;
    }

    if (kind === 'wappu' || kind === 'monster') {
      const hornLeft = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 8), accentMaterial);
      hornLeft.position.set(-0.12, 0.21, -0.02);
      hornLeft.rotation.z = 0.45;
      const hornRight = hornLeft.clone();
      hornRight.position.x = 0.12;
      hornRight.rotation.z = -0.45;
      this.ball.add(hornLeft, hornRight);
      addEye(-0.07, 0.035, kind === 'monster' ? 1.25 : 1);
      addEye(0.07, 0.035, kind === 'monster' ? 1.25 : 1);
      addSmile(-0.065, kind === 'monster' ? 0.14 : 0.1);
      return;
    }

    if (kind === 'fish') {
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 3), accentMaterial);
      tail.position.set(0.28, 0, 0);
      tail.rotation.z = -Math.PI / 2;
      tail.scale.y = 1.2;
      const finTop = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 3), accentMaterial);
      finTop.position.set(0, 0.24, 0);
      finTop.rotation.z = Math.PI;
      const finSide = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 3), accentMaterial);
      finSide.position.set(-0.05, -0.02, -0.24);
      finSide.rotation.x = Math.PI / 2;
      addEye(-0.08, 0.055);
      this.ball.add(tail, finTop, finSide);
      return;
    }

    if (kind === 'zombie') {
      addEye(-0.075, 0.05);
      const eye = addEye(0.075, 0.05);
      eye.material = new THREE.MeshBasicMaterial({ color: 0xfff06a });
      const scar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.012, 0.012), faceMaterial);
      scar.position.set(-0.025, -0.055, -BALL_RADIUS - 0.008);
      scar.rotation.z = 0.45;
      this.ball.add(scar);
      return;
    }

    if (kind === 'snowman') {
      const buttonMaterial = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
      const carrotMaterial = new THREE.MeshBasicMaterial({ color: 0xff8a1f });
      addEye(-0.07, 0.075, 0.82);
      addEye(0.07, 0.075, 0.82);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 8), carrotMaterial);
      nose.position.set(0, 0.02, -BALL_RADIUS - 0.035);
      nose.rotation.x = -Math.PI / 2;
      this.ball.add(nose);
      [-0.08, -0.14].forEach((y) => {
        const button = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), buttonMaterial);
        button.position.set(0, y, -BALL_RADIUS - 0.006);
        this.ball.add(button);
      });
      return;
    }

    if (kind === 'axolotl') {
      for (const side of [-1, 1]) {
        const gill = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.13, 5), pinkMaterial);
        gill.position.set(side * 0.2, 0.06, -0.02);
        gill.rotation.z = side * -Math.PI / 2;
        this.ball.add(gill);
      }
      addEye(-0.07, 0.035);
      addEye(0.07, 0.035);
      addSmile(-0.06, 0.1);
      return;
    }

    if (kind === 'frog') {
      const eyeShellMaterial = new THREE.MeshStandardMaterial({
        color: baseColor.clone().offsetHSL(0, 0.05, 0.12),
        emissive: glowColor,
        emissiveIntensity: 0.18,
        roughness: 0.55,
      });
      [-0.09, 0.09].forEach((x) => {
        const shell = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), eyeShellMaterial);
        shell.position.set(x, 0.22, -0.05);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), faceMaterial);
        pupil.position.set(0, 0, -0.055);
        shell.add(pupil);
        this.ball.add(shell);
      });
      addSmile(-0.045, 0.13);
    }
  }

  createWalkerModel() {
    const model = new THREE.Group();
    const skinMaterial = makeStandardMaterial(0xb87950, 0x2a1008);
    const skinDarkMaterial = makeStandardMaterial(0x8f5c3e, 0x1a0a05);
    const hairMaterial = makeStandardMaterial(0x2f1b0c, 0x0b0301);
    const shirtMaterial = makeStandardMaterial(0x10a7ad, 0x063a42);
    const shirtDarkMaterial = makeStandardMaterial(0x087f8a, 0x03282c);
    const pantsMaterial = makeStandardMaterial(0x3127a7, 0x08052e);
    const pantsDarkMaterial = makeStandardMaterial(0x21186e, 0x05031b);
    const shoeMaterial = makeStandardMaterial(0x4a4a44, 0x080806);
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xececff });
    const pupilMaterial = new THREE.MeshBasicMaterial({ color: 0x2f35c8 });

    const makeBox = (name, size, position, material) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material);
      mesh.name = name;
      mesh.position.copy(position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    const torso = makeBox(
      'torso',
      new THREE.Vector3(0.36, 0.44, 0.2),
      new THREE.Vector3(0, 0.63, 0),
      shirtMaterial,
    );
    model.add(torso);

    const head = makeBox(
      'head',
      new THREE.Vector3(0.36, 0.36, 0.36),
      new THREE.Vector3(0, 1.05, 0),
      skinMaterial,
    );
    model.add(head);

    const hairTop = makeBox(
      'hairTop',
      new THREE.Vector3(0.38, 0.09, 0.38),
      new THREE.Vector3(0, 1.255, 0),
      hairMaterial,
    );
    model.add(hairTop);
    const hairBack = makeBox(
      'hairBack',
      new THREE.Vector3(0.38, 0.22, 0.08),
      new THREE.Vector3(0, 1.1, 0.18),
      hairMaterial,
    );
    model.add(hairBack);
    const hairBrow = makeBox(
      'hairBrow',
      new THREE.Vector3(0.32, 0.08, 0.07),
      new THREE.Vector3(0, 1.18, -0.19),
      hairMaterial,
    );
    model.add(hairBrow);

    const eyeLeft = makeBox('eyeLeft', new THREE.Vector3(0.08, 0.055, 0.012), new THREE.Vector3(-0.08, 1.07, -0.185), eyeMaterial);
    const eyeRight = makeBox('eyeRight', new THREE.Vector3(0.08, 0.055, 0.012), new THREE.Vector3(0.08, 1.07, -0.185), eyeMaterial);
    const pupilLeft = makeBox('pupilLeft', new THREE.Vector3(0.035, 0.052, 0.014), new THREE.Vector3(-0.055, 1.07, -0.193), pupilMaterial);
    const pupilRight = makeBox('pupilRight', new THREE.Vector3(0.035, 0.052, 0.014), new THREE.Vector3(0.055, 1.07, -0.193), pupilMaterial);
    model.add(eyeLeft, eyeRight, pupilLeft, pupilRight);

    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.27, 0.78, 0);
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.27, 0.78, 0);
    const leftArm = makeBox('leftArm', new THREE.Vector3(0.13, 0.42, 0.14), new THREE.Vector3(0, -0.19, 0), skinMaterial);
    const rightArm = makeBox('rightArm', new THREE.Vector3(0.13, 0.42, 0.14), new THREE.Vector3(0, -0.19, 0), skinMaterial);
    const leftSleeve = makeBox('leftSleeve', new THREE.Vector3(0.135, 0.15, 0.145), new THREE.Vector3(0, -0.01, 0), shirtDarkMaterial);
    const rightSleeve = makeBox('rightSleeve', new THREE.Vector3(0.135, 0.15, 0.145), new THREE.Vector3(0, -0.01, 0), shirtDarkMaterial);
    leftArmPivot.add(leftArm, leftSleeve);
    rightArmPivot.add(rightArm, rightSleeve);
    model.add(leftArmPivot, rightArmPivot);

    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.095, 0.41, 0);
    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.095, 0.41, 0);
    const leftLeg = makeBox('leftLeg', new THREE.Vector3(0.15, 0.43, 0.16), new THREE.Vector3(0, -0.2, 0), pantsMaterial);
    const rightLeg = makeBox('rightLeg', new THREE.Vector3(0.15, 0.43, 0.16), new THREE.Vector3(0, -0.2, 0), pantsDarkMaterial);
    const leftShoe = makeBox('leftShoe', new THREE.Vector3(0.16, 0.08, 0.19), new THREE.Vector3(0, -0.44, -0.025), shoeMaterial);
    const rightShoe = makeBox('rightShoe', new THREE.Vector3(0.16, 0.08, 0.19), new THREE.Vector3(0, -0.44, -0.025), shoeMaterial);
    leftLegPivot.add(leftLeg, leftShoe);
    rightLegPivot.add(rightLeg, rightShoe);
    model.add(leftLegPivot, rightLegPivot);

    const nose = makeBox('nose', new THREE.Vector3(0.045, 0.06, 0.018), new THREE.Vector3(0, 1.005, -0.195), skinDarkMaterial);
    model.add(nose);

    model.scale.setScalar(0.62);
    model.userData = {
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      head,
      torso,
    };
    return model;
  }

  createCrewmateModel() {
    const model = new THREE.Group();
    const redMaterial = makeStandardMaterial(0xe21f2c, 0x4a0508);
    const redDarkMaterial = makeStandardMaterial(0x9d1018, 0x2a0305);
    const outlineMaterial = makeStandardMaterial(0x171516, 0x000000);
    const visorMaterial = new THREE.MeshStandardMaterial({
      color: 0x9de8f3,
      emissive: 0x123f4a,
      emissiveIntensity: 0.35,
      roughness: 0.18,
      metalness: 0.08,
    });
    const visorShineMaterial = new THREE.MeshBasicMaterial({ color: 0xa9d5de });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.42, 8, 18), redMaterial);
    body.name = 'crewmateBody';
    body.position.set(0, 0.7, 0);
    body.scale.set(0.92, 1.08, 0.72);
    body.castShadow = true;
    body.receiveShadow = true;
    model.add(body);

    const bodyShade = new THREE.Mesh(new THREE.CapsuleGeometry(0.285, 0.42, 8, 18), redDarkMaterial);
    bodyShade.position.set(-0.045, 0.68, 0.035);
    bodyShade.scale.set(0.34, 1.02, 0.28);
    bodyShade.rotation.z = -0.06;
    model.add(bodyShade);

    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.18), redDarkMaterial);
    backpack.position.set(0.3, 0.69, 0.04);
    backpack.castShadow = true;
    backpack.receiveShadow = true;
    model.add(backpack);

    const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.05), outlineMaterial);
    visorFrame.position.set(-0.03, 0.89, -0.205);
    visorFrame.castShadow = true;
    model.add(visorFrame);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.115, 0.058), visorMaterial);
    visor.position.set(-0.035, 0.895, -0.235);
    visor.castShadow = true;
    model.add(visor);

    const shine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.061), visorShineMaterial);
    shine.position.set(-0.1, 0.93, -0.268);
    model.add(shine);

    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.11, 0.42, 0);
    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.11, 0.42, 0);
    const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.18, 5, 10), redMaterial);
    leftLeg.position.set(0, -0.13, 0);
    leftLeg.scale.set(0.85, 1, 0.72);
    const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.18, 5, 10), redDarkMaterial);
    rightLeg.position.set(0, -0.13, 0);
    rightLeg.scale.set(0.85, 1, 0.72);
    leftLegPivot.add(leftLeg);
    rightLegPivot.add(rightLeg);
    model.add(leftLegPivot, rightLegPivot);

    model.scale.setScalar(0.82);
    model.userData = {
      leftLegPivot,
      rightLegPivot,
      body,
      crewmate: true,
    };
    return model;
  }

  createRobloxModel() {
    const model = new THREE.Group();
    const faceMaterial = makeStandardMaterial(0xf2c230, 0x4a3300);
    const hairMaterial = makeStandardMaterial(0x4b2508, 0x120601);
    const hoodieMaterial = makeStandardMaterial(0x111316, 0x020203);
    const hoodieDarkMaterial = makeStandardMaterial(0x08090b, 0x000000);
    const shirtMaterial = makeStandardMaterial(0xf2f2ed, 0x202020);
    const pantsMaterial = makeStandardMaterial(0x101114, 0x000000);
    const shoeMaterial = makeStandardMaterial(0xe9e9e4, 0x303030);
    const lineMaterial = new THREE.MeshBasicMaterial({ color: 0x111111 });

    const makeBox = (name, size, position, material) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material);
      mesh.name = name;
      mesh.position.copy(position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    const torso = makeBox('torso', new THREE.Vector3(0.42, 0.42, 0.22), new THREE.Vector3(0, 0.66, 0), hoodieMaterial);
    model.add(torso);
    const shirt = makeBox('shirt', new THREE.Vector3(0.18, 0.4, 0.024), new THREE.Vector3(0, 0.66, -0.125), shirtMaterial);
    model.add(shirt);
    const zipper = makeBox('zipper', new THREE.Vector3(0.018, 0.34, 0.026), new THREE.Vector3(0, 0.66, -0.14), lineMaterial);
    model.add(zipper);

    const hood = makeBox('hood', new THREE.Vector3(0.46, 0.18, 0.25), new THREE.Vector3(0, 0.89, 0.055), hoodieDarkMaterial);
    model.add(hood);

    const head = makeBox('head', new THREE.Vector3(0.34, 0.31, 0.34), new THREE.Vector3(0, 1.06, -0.015), faceMaterial);
    model.add(head);

    const hairTop = makeBox('hairTop', new THREE.Vector3(0.38, 0.08, 0.38), new THREE.Vector3(0, 1.255, -0.02), hairMaterial);
    model.add(hairTop);
    for (let i = 0; i < 5; i += 1) {
      const tuft = makeBox(
        `hairTuft${i}`,
        new THREE.Vector3(0.09, 0.13, 0.08),
        new THREE.Vector3(-0.16 + i * 0.08, 1.2 + ((i % 2) * 0.025), -0.17),
        hairMaterial,
      );
      tuft.rotation.z = -0.5 + i * 0.22;
      model.add(tuft);
    }

    const eyeLeft = makeBox('eyeLeft', new THREE.Vector3(0.028, 0.055, 0.012), new THREE.Vector3(-0.07, 1.07, -0.19), lineMaterial);
    const eyeRight = makeBox('eyeRight', new THREE.Vector3(0.028, 0.055, 0.012), new THREE.Vector3(0.07, 1.07, -0.19), lineMaterial);
    const smile = makeBox('smile', new THREE.Vector3(0.13, 0.022, 0.012), new THREE.Vector3(0, 0.995, -0.195), lineMaterial);
    smile.rotation.z = -0.05;
    model.add(eyeLeft, eyeRight, smile);

    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.32, 0.82, 0);
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.32, 0.82, 0);
    const leftArm = makeBox('leftArm', new THREE.Vector3(0.16, 0.4, 0.17), new THREE.Vector3(0, -0.18, 0), hoodieMaterial);
    const rightArm = makeBox('rightArm', new THREE.Vector3(0.16, 0.4, 0.17), new THREE.Vector3(0, -0.18, 0), hoodieMaterial);
    const leftHand = makeBox('leftHand', new THREE.Vector3(0.16, 0.11, 0.17), new THREE.Vector3(0, -0.43, 0), faceMaterial);
    const rightHand = makeBox('rightHand', new THREE.Vector3(0.16, 0.11, 0.17), new THREE.Vector3(0, -0.43, 0), faceMaterial);
    leftArmPivot.add(leftArm, leftHand);
    rightArmPivot.add(rightArm, rightHand);
    model.add(leftArmPivot, rightArmPivot);

    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.105, 0.42, 0);
    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.105, 0.42, 0);
    const leftLeg = makeBox('leftLeg', new THREE.Vector3(0.17, 0.38, 0.17), new THREE.Vector3(0, -0.18, 0), pantsMaterial);
    const rightLeg = makeBox('rightLeg', new THREE.Vector3(0.17, 0.38, 0.17), new THREE.Vector3(0, -0.18, 0), pantsMaterial);
    const leftShoe = makeBox('leftShoe', new THREE.Vector3(0.19, 0.08, 0.22), new THREE.Vector3(0, -0.42, -0.035), shoeMaterial);
    const rightShoe = makeBox('rightShoe', new THREE.Vector3(0.19, 0.08, 0.22), new THREE.Vector3(0, -0.42, -0.035), shoeMaterial);
    leftLegPivot.add(leftLeg, leftShoe);
    rightLegPivot.add(rightLeg, rightShoe);
    model.add(leftLegPivot, rightLegPivot);

    model.scale.setScalar(0.66);
    model.userData = {
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      head,
      torso,
      roblox: true,
    };
    return model;
  }

  createToyModel(skin = {}) {
    const kind = skin.kind;
    const baseColor = new THREE.Color(skin.previewColor ?? skin.ballColor ?? 0x91f7d7);
    const glowColor = new THREE.Color(skin.glowColor ?? skin.emissiveColor ?? skin.previewColor ?? 0xffffff);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: baseColor,
      emissive: glowColor.clone().multiplyScalar(0.28),
      emissiveIntensity: 0.55,
      roughness: 0.62,
      metalness: 0.02,
    });
    const accentMaterial = new THREE.MeshStandardMaterial({
      color: glowColor,
      emissive: glowColor,
      emissiveIntensity: 0.5,
      roughness: 0.5,
      metalness: 0.03,
    });
    const darkMaterial = makeStandardMaterial(0x111827, 0x020306);
    const whiteMaterial = makeStandardMaterial(0xf8fbff, 0x303c4f);
    const orangeMaterial = makeStandardMaterial(0xff8a1f, 0x8a3100);
    const pinkMaterial = makeStandardMaterial(0xff91cb, 0x7a2454);
    const model = new THREE.Group();
    const parts = {};

    const add = (mesh) => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      model.add(mesh);
      return mesh;
    };
    const sphere = (radius, position, material = bodyMaterial, scale = new THREE.Vector3(1, 1, 1)) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 14), material);
      mesh.position.copy(position);
      mesh.scale.copy(scale);
      return add(mesh);
    };
    const box = (size, position, material = bodyMaterial) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material);
      mesh.position.copy(position);
      return add(mesh);
    };
    const cone = (radius, height, position, material = accentMaterial, radialSegments = 8) => {
      const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, height, radialSegments), material);
      mesh.position.copy(position);
      return add(mesh);
    };
    const eye = (x, y, z = -0.245, size = 0.038, material = darkMaterial) => sphere(size, new THREE.Vector3(x, y, z), material, new THREE.Vector3(1, 1, 0.45));
    const smile = (width = 0.13, y = 0.47, z = -0.255) => {
      const mesh = box(new THREE.Vector3(width, 0.018, 0.012), new THREE.Vector3(0, y, z), darkMaterial);
      mesh.rotation.z = -0.08;
      return mesh;
    };
    const leg = (x, z = -0.03) => sphere(0.075, new THREE.Vector3(x, 0.11, z), bodyMaterial, new THREE.Vector3(0.8, 0.55, 1));

    if (kind === 'slime') {
      parts.body = sphere(0.34, new THREE.Vector3(0, 0.45, 0), bodyMaterial, new THREE.Vector3(1.12, 0.82, 1));
      for (let i = 0; i < 6; i += 1) {
        const drip = sphere(0.045 + (i % 2) * 0.018, new THREE.Vector3(-0.22 + i * 0.088, 0.16 - (i % 3) * 0.025, -0.02), bodyMaterial, new THREE.Vector3(0.85, 1.35, 0.85));
        parts[`drip${i}`] = drip;
      }
      eye(-0.09, 0.49);
      eye(0.09, 0.49);
      smile(0.15, 0.39);
    } else if (kind === 'cube') {
      parts.body = box(new THREE.Vector3(0.58, 0.5, 0.58), new THREE.Vector3(0, 0.44, 0), bodyMaterial);
      const shine = box(new THREE.Vector3(0.38, 0.035, 0.035), new THREE.Vector3(-0.05, 0.66, -0.31), whiteMaterial);
      shine.rotation.z = -0.16;
      leg(-0.16);
      leg(0.16);
      eye(-0.09, 0.5, -0.305);
      eye(0.09, 0.5, -0.305);
      smile(0.12, 0.38, -0.31);
    } else if (kind === 'dumpling') {
      parts.body = sphere(0.34, new THREE.Vector3(0, 0.39, 0), bodyMaterial, new THREE.Vector3(1.2, 0.72, 0.85));
      for (let i = -2; i <= 2; i += 1) {
        const fold = box(new THREE.Vector3(0.026, 0.19, 0.035), new THREE.Vector3(i * 0.07, 0.58 - Math.abs(i) * 0.022, -0.23), accentMaterial);
        fold.rotation.z = i * 0.18;
      }
      eye(-0.08, 0.38);
      eye(0.08, 0.38);
      smile(0.11, 0.31);
    } else if (kind === 'wappu') {
      parts.body = sphere(0.3, new THREE.Vector3(0, 0.42, 0), bodyMaterial, new THREE.Vector3(0.95, 1.15, 0.88));
      const leftEar = cone(0.08, 0.18, new THREE.Vector3(-0.17, 0.73, -0.02), accentMaterial, 7);
      leftEar.rotation.z = 0.35;
      const rightEar = cone(0.08, 0.18, new THREE.Vector3(0.17, 0.73, -0.02), accentMaterial, 7);
      rightEar.rotation.z = -0.35;
      leg(-0.12);
      leg(0.12);
      eye(-0.075, 0.46);
      eye(0.075, 0.46);
      smile(0.13, 0.36);
    } else if (kind === 'fish') {
      parts.body = sphere(0.29, new THREE.Vector3(0, 0.43, 0), bodyMaterial, new THREE.Vector3(1.18, 0.78, 0.78));
      const tailTop = cone(0.12, 0.22, new THREE.Vector3(0.35, 0.49, 0), accentMaterial, 3);
      tailTop.rotation.z = -Math.PI / 2;
      tailTop.rotation.y = 0.55;
      const tailBottom = cone(0.12, 0.22, new THREE.Vector3(0.35, 0.35, 0), accentMaterial, 3);
      tailBottom.rotation.z = -Math.PI / 2;
      tailBottom.rotation.y = -0.55;
      const topFin = cone(0.065, 0.15, new THREE.Vector3(-0.02, 0.67, 0), accentMaterial, 3);
      topFin.rotation.z = Math.PI;
      const sideFin = cone(0.055, 0.13, new THREE.Vector3(-0.04, 0.38, -0.25), accentMaterial, 3);
      sideFin.rotation.x = Math.PI / 2;
      eye(-0.13, 0.5);
    } else if (kind === 'zombie') {
      parts.body = box(new THREE.Vector3(0.34, 0.38, 0.22), new THREE.Vector3(0, 0.32, 0), bodyMaterial);
      parts.head = box(new THREE.Vector3(0.42, 0.36, 0.36), new THREE.Vector3(0, 0.66, -0.02), bodyMaterial);
      const leftArm = box(new THREE.Vector3(0.11, 0.36, 0.12), new THREE.Vector3(-0.29, 0.38, 0), bodyMaterial);
      leftArm.rotation.z = 0.35;
      const rightArm = box(new THREE.Vector3(0.11, 0.36, 0.12), new THREE.Vector3(0.29, 0.38, 0), bodyMaterial);
      rightArm.rotation.z = -0.35;
      box(new THREE.Vector3(0.13, 0.2, 0.13), new THREE.Vector3(-0.09, 0.08, 0), darkMaterial);
      box(new THREE.Vector3(0.13, 0.2, 0.13), new THREE.Vector3(0.09, 0.08, 0), darkMaterial);
      eye(-0.09, 0.7, -0.22);
      eye(0.09, 0.7, -0.22, 0.035, orangeMaterial);
      const scar = box(new THREE.Vector3(0.16, 0.018, 0.016), new THREE.Vector3(-0.03, 0.59, -0.22), darkMaterial);
      scar.rotation.z = 0.5;
    } else if (kind === 'snowman') {
      sphere(0.25, new THREE.Vector3(0, 0.28, 0), bodyMaterial, new THREE.Vector3(1, 0.9, 1));
      parts.head = sphere(0.2, new THREE.Vector3(0, 0.6, -0.02), bodyMaterial);
      box(new THREE.Vector3(0.28, 0.045, 0.28), new THREE.Vector3(0, 0.8, -0.02), darkMaterial);
      box(new THREE.Vector3(0.2, 0.15, 0.2), new THREE.Vector3(0, 0.895, -0.02), darkMaterial);
      eye(-0.06, 0.63, -0.195, 0.026);
      eye(0.06, 0.63, -0.195, 0.026);
      const nose = cone(0.025, 0.13, new THREE.Vector3(0, 0.58, -0.24), orangeMaterial, 8);
      nose.rotation.x = -Math.PI / 2;
      [-0.01, -0.09].forEach((y) => sphere(0.018, new THREE.Vector3(0, 0.34 + y, -0.24), darkMaterial));
    } else if (kind === 'axolotl') {
      parts.body = sphere(0.24, new THREE.Vector3(0, 0.32, 0.08), bodyMaterial, new THREE.Vector3(0.92, 0.72, 1.32));
      parts.head = sphere(0.28, new THREE.Vector3(0, 0.55, -0.08), bodyMaterial, new THREE.Vector3(1.05, 0.86, 0.9));
      for (const side of [-1, 1]) {
        for (let i = -1; i <= 1; i += 1) {
          const gill = cone(0.035, 0.14, new THREE.Vector3(side * 0.27, 0.58 + i * 0.055, -0.08), pinkMaterial, 5);
          gill.rotation.z = side * -Math.PI / 2;
          gill.rotation.y = i * 0.25;
        }
      }
      const tail = cone(0.12, 0.26, new THREE.Vector3(0, 0.33, 0.42), pinkMaterial, 3);
      tail.rotation.x = Math.PI / 2;
      eye(-0.075, 0.58, -0.315, 0.028);
      eye(0.075, 0.58, -0.315, 0.028);
      smile(0.11, 0.5, -0.32);
    } else if (kind === 'frog') {
      parts.body = sphere(0.28, new THREE.Vector3(0, 0.36, 0), bodyMaterial, new THREE.Vector3(1.05, 0.82, 0.94));
      const eyeLeft = sphere(0.075, new THREE.Vector3(-0.11, 0.59, -0.06), bodyMaterial);
      const eyeRight = sphere(0.075, new THREE.Vector3(0.11, 0.59, -0.06), bodyMaterial);
      const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), darkMaterial);
      leftPupil.position.set(0, 0.012, -0.06);
      const rightPupil = leftPupil.clone();
      eyeLeft.add(leftPupil);
      eyeRight.add(rightPupil);
      leg(-0.18, 0.04);
      leg(0.18, 0.04);
      smile(0.14, 0.37);
    } else if (kind === 'monster') {
      parts.body = sphere(0.31, new THREE.Vector3(0, 0.42, 0), bodyMaterial, new THREE.Vector3(1, 1.12, 0.9));
      const hornLeft = cone(0.055, 0.16, new THREE.Vector3(-0.14, 0.73, -0.02), orangeMaterial, 7);
      hornLeft.rotation.z = 0.45;
      const hornRight = cone(0.055, 0.16, new THREE.Vector3(0.14, 0.73, -0.02), orangeMaterial, 7);
      hornRight.rotation.z = -0.45;
      eye(-0.085, 0.49, -0.265, 0.05, whiteMaterial);
      eye(0.085, 0.49, -0.265, 0.05, whiteMaterial);
      eye(-0.085, 0.49, -0.3, 0.022, darkMaterial);
      eye(0.085, 0.49, -0.3, 0.022, darkMaterial);
      const toothLeft = cone(0.026, 0.075, new THREE.Vector3(-0.045, 0.36, -0.27), whiteMaterial, 3);
      toothLeft.rotation.x = Math.PI;
      const toothRight = cone(0.026, 0.075, new THREE.Vector3(0.045, 0.36, -0.27), whiteMaterial, 3);
      toothRight.rotation.x = Math.PI;
      leg(-0.12);
      leg(0.12);
    }

    model.scale.setScalar(kind === 'zombie' ? 0.72 : 0.82);
    model.userData = { kind, parts, toy: true };
    this.toyParts = parts;
    return model;
  }

  reset() {
    this.position.fromArray(this.stage.startPosition);
    this.currentDirection.fromArray(this.stage.startDirection).normalize();
    this.surfaceNormal.fromArray(this.stage.startSurfaceNormal).normalize();
    this.trailPoints = [];
    this.fallVelocity = 0;
    this.isFalling = false;
    this.fallDirection.set(0, -1, 0);
    this.isJumping = false;
    this.jumpElapsed = 0;
    this.jumpVisualOffset = 0;
    this.group.position.copy(this.position);
    this.updateSurfaceVisuals();
    this.updateTrail();
  }

  restore(checkpoint) {
    if (!checkpoint) return;
    this.position.copy(checkpoint.position);
    this.currentDirection.copy(checkpoint.direction).normalize();
    this.surfaceNormal.copy(checkpoint.surfaceNormal).normalize();
    this.trailPoints = [];
    this.fallVelocity = 0;
    this.isFalling = false;
    this.fallDirection.set(0, -1, 0);
    this.isJumping = false;
    this.jumpElapsed = 0;
    this.jumpVisualOffset = 0;
    this.group.position.copy(this.position);
    this.updateSurfaceVisuals();
    this.updateTrail();
  }

  startJump() {
    if (this.isFalling || this.isJumping) return false;
    this.isJumping = true;
    this.jumpElapsed = 0;
    this.jumpVisualOffset = 0;
    return true;
  }

  update(deltaTime) {
    const distance = this.stage.speed * deltaTime;
    this.position.addScaledVector(this.currentDirection, distance);
    this.walkPhase += distance * 10;

    if (this.isJumping) {
      this.jumpElapsed += deltaTime;
      const jumpProgress = Math.min(1, this.jumpElapsed / this.jumpDuration);
      this.jumpVisualOffset = Math.sin(jumpProgress * Math.PI) * this.jumpHeight;
      if (jumpProgress >= 1) {
        this.isJumping = false;
        this.jumpElapsed = 0;
        this.jumpVisualOffset = 0;
      }
    }

    this.group.position.copy(this.position);
    this.updateSurfaceVisuals();
    const rollAxis = new THREE.Vector3().crossVectors(this.surfaceNormal, this.currentDirection).normalize();
    if (!this.isWalkerSkin && rollAxis.lengthSq() > 0.001) {
      this.ball.rotateOnWorldAxis(rollAxis, distance / BALL_RADIUS);
    }
    if (this.carParts?.wheelPivots) {
      this.carParts.wheelPivots.forEach((pivot, index) => {
        if (!pivot) return;
        pivot.rotation.x += distance * 6.5 * (index < 2 ? 1 : 1.08);
      });
    }
    this.glow.scale.setScalar(1 + Math.sin(performance.now() * 0.006) * 0.08);
    this.trailPoints.push(this.position.clone().addScaledVector(this.surfaceNormal, 0.035));
    if (this.trailPoints.length > this.maxTrailPoints) this.trailPoints.shift();
    this.updateTrail();
  }

  applyTurn(turnPosition, outgoingDirection, outgoingSurfaceNormal) {
    this.currentDirection.copy(outgoingDirection).normalize();
    const previousSurface = this.surfaceNormal.clone();
    this.surfaceNormal.copy(outgoingSurfaceNormal).normalize();
    this.group.position.copy(this.position);
    this.updateSurfaceVisuals();
    if (previousSurface.distanceTo(this.surfaceNormal) > 0.1) {
      console.log('[Player] Surface changed:', {
        from: [previousSurface.x, previousSurface.y, previousSurface.z],
        to: [this.surfaceNormal.x, this.surfaceNormal.y, this.surfaceNormal.z],
      });
    }
    console.log('[Player] Direction changed only. Position preserved:', {
      x: this.position.x.toFixed(2),
      z: this.position.z.toFixed(2),
      up: [this.surfaceNormal.x, this.surfaceNormal.y, this.surfaceNormal.z],
      direction: [this.currentDirection.x, this.currentDirection.z],
    });
  }

  applyWrongTurn(outgoingDirection) {
    this.currentDirection.copy(outgoingDirection).normalize();
    console.log('[Player] Wrong input rotated direction without position correction:', {
      x: this.position.x.toFixed(2),
      z: this.position.z.toFixed(2),
      direction: [this.currentDirection.x, this.currentDirection.z],
    });
  }

  syncSurfaceNormal(surfaceNormal) {
    if (!surfaceNormal) return;
    if (this.surfaceNormal.distanceTo(surfaceNormal) < 0.02) return;
    this.surfaceNormal.copy(surfaceNormal).normalize();
    this.updateSurfaceVisuals();
  }

  startFalling() {
    this.isFalling = true;
    this.fallVelocity = 0;
    this.fallDirection.copy(this.surfaceNormal).multiplyScalar(-1).normalize();
    this.isJumping = false;
    this.jumpElapsed = 0;
    this.jumpVisualOffset = 0;
  }

  updateFalling(deltaTime) {
    this.fallVelocity += 18 * deltaTime;
    this.position.addScaledVector(this.fallDirection, this.fallVelocity * deltaTime);
    this.group.position.copy(this.position);
    this.jumpVisualOffset = 0;
    this.ball.rotation.x += deltaTime * 7;
    this.ball.rotation.z += deltaTime * 5;
    if (this.car) {
      this.car.rotation.z += deltaTime * 4;
      if (this.carParts?.wheelPivots) {
        this.carParts.wheelPivots.forEach((pivot) => {
          if (pivot) pivot.rotation.x += deltaTime * 10;
        });
      }
    }
    if (this.walker) {
      this.walkPhase += deltaTime * 18;
      const parts = this.walker.userData;
      if (parts.crewmate) {
        parts.leftLegPivot.rotation.x += deltaTime * 5;
        parts.rightLegPivot.rotation.x -= deltaTime * 5;
      } else if (parts.leftArmPivot) {
        parts.leftArmPivot.rotation.x += deltaTime * 4;
        parts.rightArmPivot.rotation.x -= deltaTime * 4;
        parts.leftLegPivot.rotation.x -= deltaTime * 4;
        parts.rightLegPivot.rotation.x += deltaTime * 4;
      }
    }
    if (this.toy) {
      this.toy.rotation.x += deltaTime * 3.6;
      this.toy.rotation.z += deltaTime * 2.8;
    }
    this.glow.scale.setScalar(Math.max(0.55, this.glow.scale.x - deltaTime * 0.6));
    this.trailPoints.push(this.position.clone().addScaledVector(this.surfaceNormal, 0.035));
    if (this.trailPoints.length > this.maxTrailPoints) this.trailPoints.shift();
    this.updateTrail();
  }

  updateTrail() {
    this.trailGeometry.setFromPoints(this.trailPoints);
    this.trailGeometry.attributes.position.needsUpdate = true;
  }

  updateSurfaceVisuals() {
    const jumpOffset = this.surfaceNormal.clone().multiplyScalar(this.jumpVisualOffset);
    const isWallRide = Math.abs(this.surfaceNormal.y) < 0.5;
    const surfaceDrop = isWallRide ? 0 : VISUAL_SURFACE_DROP;
    const visualOffset = this.surfaceNormal.clone().multiplyScalar(-surfaceDrop).add(jumpOffset);
    this.ball.position.copy(visualOffset);
    this.glow.position.copy(visualOffset);

    if (this.car) {
      const forward = this.currentDirection
        .clone()
        .addScaledVector(this.surfaceNormal, -this.currentDirection.dot(this.surfaceNormal))
        .normalize();
      const right = new THREE.Vector3().crossVectors(forward, this.surfaceNormal).normalize();
      this.car.position.copy(this.surfaceNormal).multiplyScalar(-0.28).add(jumpOffset);
      this.car.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
        forward,
        this.surfaceNormal,
        right,
      ));
      this.car.rotation.z += Math.sin(this.walkPhase) * 0.015;
    }

    if (this.walker) {
      const bob = Math.abs(Math.sin(this.walkPhase)) * 0.055;
      this.walker.position.copy(this.surfaceNormal).multiplyScalar(-0.43 + bob).add(jumpOffset);

      const forward = this.currentDirection
        .clone()
        .addScaledVector(this.surfaceNormal, -this.currentDirection.dot(this.surfaceNormal))
        .normalize();
      const right = new THREE.Vector3().crossVectors(forward, this.surfaceNormal).normalize();
      const modelBack = forward.clone().multiplyScalar(-1);
      this.walker.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
        right,
        this.surfaceNormal,
        modelBack,
      ));
      const stride = Math.sin(this.walkPhase);
      const parts = this.walker.userData;
      if (parts.crewmate) {
        parts.leftLegPivot.rotation.x = -stride * 0.58;
        parts.rightLegPivot.rotation.x = stride * 0.58;
        parts.body.rotation.z = stride * 0.045;
        parts.body.rotation.x = Math.abs(stride) * 0.035;
      } else if (parts.leftArmPivot) {
        parts.leftArmPivot.rotation.x = stride * 0.72;
        parts.rightArmPivot.rotation.x = -stride * 0.72;
        parts.leftLegPivot.rotation.x = -stride * 0.62;
        parts.rightLegPivot.rotation.x = stride * 0.62;
        parts.head.rotation.x = Math.sin(this.walkPhase * 0.5) * 0.035;
        parts.torso.rotation.z = stride * 0.035;
      }
    }

    if (this.toy) {
      const bob = Math.abs(Math.sin(this.walkPhase)) * 0.035;
      this.toy.position.copy(this.surfaceNormal).multiplyScalar(-0.34 + bob).add(jumpOffset);
      const forward = this.currentDirection
        .clone()
        .addScaledVector(this.surfaceNormal, -this.currentDirection.dot(this.surfaceNormal))
        .normalize();
      const right = new THREE.Vector3().crossVectors(forward, this.surfaceNormal).normalize();
      const modelBack = forward.clone().multiplyScalar(-1);
      this.toy.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
        right,
        this.surfaceNormal,
        modelBack,
      ));
      this.toy.rotation.z += Math.sin(this.walkPhase) * 0.035;

      const parts = this.toy.userData.parts ?? {};
      if (parts.body) {
        const squash = Math.sin(this.walkPhase * 1.2) * 0.035;
        if (parts.body.userData.baseScaleY === undefined) {
          parts.body.userData.baseScaleY = parts.body.scale.y;
        }
        parts.body.scale.y = parts.body.userData.baseScaleY + squash;
      }
      if (parts.head) {
        parts.head.rotation.y = Math.sin(this.walkPhase * 0.55) * 0.08;
      }
    }

    const localContactOffset = this.surfaceNormal.clone().multiplyScalar(-CONTACT_SURFACE_OFFSET);
    this.contactGlow.position.copy(localContactOffset);
    this.contactGlow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), this.surfaceNormal);
    this.contactGlow.material.opacity = this.isJumping ? 0.04 : 0.12;
  }
}
