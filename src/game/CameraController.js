import * as THREE from 'three';

export default class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.smoothedUp = new THREE.Vector3(0, 1, 0);
    this.smoothedForward = new THREE.Vector3(0, 0, -1);
  }

  update(playerPosition, direction, deltaTime, surfaceNormal = new THREE.Vector3(0, 1, 0)) {
    const targetUp = surfaceNormal.clone().normalize();
    let targetForward = direction
      .clone()
      .addScaledVector(targetUp, -direction.dot(targetUp))
      .normalize();

    if (targetForward.lengthSq() < 0.001) {
      targetForward = this.smoothedForward.clone();
    }

    const rotateEase = 1 - Math.exp(-deltaTime * 6.2);
    const moveEase = 1 - Math.exp(-deltaTime * 6.6);
    this.smoothedUp.lerp(targetUp, rotateEase).normalize();
    this.smoothedForward.lerp(targetForward, rotateEase).normalize();

    const right = new THREE.Vector3().crossVectors(this.smoothedUp, this.smoothedForward).normalize();
    const wallView = Math.abs(targetUp.y) < 0.5;
    const targetPosition = playerPosition.clone()
      .addScaledVector(this.smoothedForward, wallView ? -6.9 : -8.1)
      .addScaledVector(right, wallView ? 0.45 : -1.35)
      .addScaledVector(this.smoothedUp, wallView ? 7.0 : 5.7);
    const lookTarget = playerPosition.clone()
      .addScaledVector(this.smoothedForward, wallView ? 1.45 : 2.2)
      .addScaledVector(this.smoothedUp, 0.05);
    this.camera.position.lerp(targetPosition, moveEase);
    this.camera.up.copy(this.smoothedUp);
    this.camera.lookAt(lookTarget);
  }
}
