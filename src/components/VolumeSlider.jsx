import React from 'react';

export default function VolumeSlider({ volume, onChange, compact = false }) {
  return (
    <label className={`volume-slider ${compact ? 'compact' : ''}`}>
      <span>볼륨</span>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={volume}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <output>{Math.round(volume * 100)}</output>
    </label>
  );
}
