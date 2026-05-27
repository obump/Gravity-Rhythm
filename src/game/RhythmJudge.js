import * as THREE from 'three';

export default class RhythmJudge {
  constructor(stage) {
    this.stage = stage;
    this.nextTurnIndex = 0;
  }

  reset() {
    this.nextTurnIndex = 0;
  }

  findClosestNextTurn(position) {
    const turn = this.stage.turnPoints[this.nextTurnIndex];
    if (!turn) return null;

    const turnPosition = new THREE.Vector3().fromArray(turn.position);
    return {
      turn,
      index: this.nextTurnIndex,
      distance: turnPosition.distanceTo(position),
      turnPosition,
    };
  }

  judge(position, songTime) {
    const candidate = this.findClosestNextTurn(position);
    if (!candidate) {
      return { success: false, reason: 'no-turnpoint' };
    }

    const incoming = new THREE.Vector3().fromArray(candidate.turn.incomingDirection).normalize();
    const surfaceNormal = new THREE.Vector3().fromArray(candidate.turn.incomingSurfaceNormal).normalize();
    const right = new THREE.Vector3().crossVectors(surfaceNormal, incoming).normalize();
    const relative = position.clone().sub(candidate.turnPosition);
    const alongTrackOffset = Math.abs(relative.dot(incoming));
    const sideOffset = Math.abs(relative.dot(right));
    const surfaceOffset = Math.abs(relative.dot(surfaceNormal));
    const timeDiff = Math.abs(songTime - candidate.turn.songTime);
    const alongWindow = this.stage.turnRadius + this.stage.blockSize * 0.16;
    const sideWindow = this.stage.blockSize * 0.62;
    const surfaceWindow = 0.72;
    const nearPosition = (
      alongTrackOffset <= alongWindow
      && sideOffset <= sideWindow
      && surfaceOffset <= surfaceWindow
    );
    const success = nearPosition;
    console.log('[Judge]', {
      success,
      beatIndex: candidate.turn.beatIndex,
      distance: candidate.distance.toFixed(3),
      alongTrackOffset: alongTrackOffset.toFixed(3),
      sideOffset: sideOffset.toFixed(3),
      surfaceOffset: surfaceOffset.toFixed(3),
      alongWindow: alongWindow.toFixed(3),
      sideWindow: sideWindow.toFixed(3),
      surfaceWindow: surfaceWindow.toFixed(3),
      note: 'Turn success is position-only. The player position is never snapped to the turn center.',
      songTime: songTime.toFixed(3),
      targetTime: candidate.turn.songTime.toFixed(3),
      timeDiff: timeDiff.toFixed(3),
    });

    if (success) {
      this.nextTurnIndex = candidate.index + 1;
    }

    return {
      success,
      turn: candidate.turn,
      turnPosition: candidate.turnPosition,
      distance: candidate.distance,
      timeDiff,
      reason: nearPosition ? 'position' : 'not-on-turn-pad',
    };
  }

  markMissedTurns(position) {
    const turn = this.stage.turnPoints[this.nextTurnIndex];
    if (!turn) return null;

    const turnPosition = new THREE.Vector3().fromArray(turn.position);
    const incoming = new THREE.Vector3().fromArray(turn.incomingDirection).normalize();
    const progressPastTurn = position.clone().sub(turnPosition).dot(incoming);
    if (progressPastTurn > this.stage.turnRadius * 1.8) {
      console.log('[Judge] Missed turn point', turn.beatIndex);
      this.nextTurnIndex += 1;
      return turn;
    }

    return null;
  }
}
