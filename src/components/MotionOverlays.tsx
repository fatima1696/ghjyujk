import React from 'react';
import { interpolate } from 'remotion';

export const BloodFlowParticles: React.FC<{
  frame: number;
  count?: number;
  speed?: number;
  angleDeg?: number;
  color?: string;
}> = ({ frame, count = 18, speed = 1.0, angleDeg = -28, color = '#ff6b57' }) => {
  const t = frame / 30;
  return (
    <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <g transform={`rotate(${angleDeg} 540 1050)`}>
        {Array.from({ length: count }).map((_, i) => {
          const seed = (i * 0.173 + 0.11) % 1;
          const prog = (((t * 0.38 * speed) + seed) % 1 + 1) % 1;
          const px = interpolate(prog, [0, 1], [120, 960]);
          const py = 820 + ((i * 97) % 460) + Math.sin(t * 3 + i) * 14;
          const r = 3.5 + (i % 4) * 2.2;
          const op = Math.sin(prog * Math.PI) * 0.65;
          return <circle key={i} cx={px} cy={py} r={r} fill={color} opacity={op} />;
        })}
      </g>
    </svg>
  );
};

export const PulseTargetRing: React.FC<{
  frame: number;
  cx: number;
  cy: number;
  color?: string;
}> = ({ frame, cx, cy, color = '#ff5a47' }) => {
  const t = frame / 30;
  return (
    <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {[0, 1, 2].map((i) => {
        const p = (((t * 1.15) + i / 3) % 1 + 1) % 1;
        const r = interpolate(p, [0, 1], [24, 155]);
        const op = (1 - p) * 0.72;
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={3.5 - p * 2}
            opacity={op}
          />
        );
      })}
    </svg>
  );
};

export const BottomCalloutPill: React.FC<{
  text: string;
  accent?: string;
  opacity?: number;
}> = ({ text, accent = '#ff7b6b', opacity = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: '50%',
      bottom: 135,
      transform: 'translateX(-50%)',
      background: 'rgba(14, 11, 11, 0.86)',
      border: `2.4px solid ${accent}`,
      borderRadius: 18,
      padding: '14px 36px',
      color: '#fdf8ef',
      fontSize: 27,
      fontWeight: 900,
      letterSpacing: 0.6,
      boxShadow: '0 14px 36px rgba(0,0,0,0.6)',
      opacity,
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </div>
);
