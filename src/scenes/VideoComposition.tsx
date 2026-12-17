import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { COPY, Lang } from '../i18n';
import { DepthParallaxPlate } from '../components/DepthParallaxPlate';
import { BloodFlowParticles, PulseTargetRing, BottomCalloutPill } from '../components/MotionOverlays';
import { CaptionsBand, PhraseItem, WordItem } from '../components/Captions';

export interface SceneItem { id: number; startFrame: number; endFrame: number; }
export interface VideoData {
  language: Lang;
  fps: number;
  duration: number;
  durationInFrames: number;
  words?: WordItem[];
  phrases: PhraseItem[];
  scenes: SceneItem[];
  wordCues?: Record<string, number>;
}

export const VideoComposition: React.FC<{ data: VideoData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const lang = data.language;
  const L = COPY[lang];
  const cues = data.wordCues || {};

  const scenes = data.scenes;
  let seg = scenes[scenes.length - 1];
  for (let i = 0; i < scenes.length; i++) {
    if (frame >= scenes[i].startFrame && frame < scenes[i].endFrame) {
      seg = scenes[i];
      break;
    }
  }
  const localFrame = Math.max(0, frame - seg.startFrame);
  const segLen = Math.max(1, seg.endFrame - seg.startFrame);
  const u = Math.min(1, Math.max(0, localFrame / segLen));

  const renderStage = () => {
    switch (seg.id) {
      case 0: {
        // Hook: Forceful neck crack with impact camera shake on cue
        const crackF = cues.crack ?? cues.cuello ?? seg.startFrame + 12;
        const hit = frame >= crackF && frame <= crackF + 14;
        const shakeX = hit ? Math.sin((frame - crackF) * 2.2) * (1 - (frame - crackF) / 14) * 14 : 0;
        const shakeY = hit ? Math.cos((frame - crackF) * 2.7) * (1 - (frame - crackF) / 14) * 10 : 0;
        return (
          <>
            <DepthParallaxPlate plate="01_hook_neck_crack" camX={interpolate(u, [0, 1], [-0.7, 0.75])} camY={interpolate(u, [0, 1], [0.25, -0.25])} zoom={interpolate(u, [0, 1], [1.06, 1.22])} strength={0.048} shakeX={shakeX} shakeY={shakeY} />
            <PulseTargetRing frame={frame} cx={555} cy={1040} color="#ff5a47" />
          </>
        );
      }

      case 1: // Bilateral vertebral arteries X-ray
        return (
          <>
            <DepthParallaxPlate plate="02_vertebral_arteries_xray" camX={interpolate(u, [0, 1], [0.7, -0.7])} camY={interpolate(u, [0, 1], [0.35, -0.35])} zoom={interpolate(u, [0, 1], [1.05, 1.24])} strength={0.05} />
            <BloodFlowParticles frame={frame} count={14} speed={1.1} angleDeg={-86} color="#ff8a75" />
            <BottomCalloutPill text={L.vertebralLbl} accent="#ff7b6b" />
          </>
        );

      case 2: // Sharp forceful twist pinching vertebral artery
        return (
          <>
            <DepthParallaxPlate plate="03_twist_strain_artery" camX={interpolate(u, [0, 1], [-0.8, 0.8])} camY={interpolate(u, [0, 1], [-0.2, 0.3])} zoom={interpolate(u, [0, 1], [1.06, 1.28])} strength={0.052} shakeX={u < 0.25 ? Math.sin(time * 52) * 5 : 0} />
            <PulseTargetRing frame={frame} cx={565} cy={1020} color="#f59e0b" />
          </>
        );

      case 3: // Arterial dissection tear opening
      case 4:
        return (
          <>
            <DepthParallaxPlate plate="04_arterial_dissection_tear" camX={interpolate(u, [0, 1], [-0.75, 0.75])} camY={interpolate(u, [0, 1], [0.2, -0.2])} zoom={interpolate(u, [0, 1], [1.06, 1.26])} strength={0.05} />
            <BloodFlowParticles frame={frame} count={20} speed={0.85} angleDeg={-62} color="#ff5a47" />
            <BottomCalloutPill text={L.dissectionLbl} accent="#f59e0b" />
          </>
        );

      case 5: // Narrowed blood flow channel
        return (
          <>
            <DepthParallaxPlate plate="05_narrowed_flow_cells" camX={interpolate(u, [0, 1], [0.7, -0.75])} camY={interpolate(u, [0, 1], [-0.25, 0.25])} zoom={interpolate(u, [0, 1], [1.06, 1.26])} strength={0.05} />
            <BloodFlowParticles frame={frame} count={22} speed={0.45} angleDeg={32} color="#ff7b6b" />
            <BottomCalloutPill text={L.narrowedLbl} accent="#ff6b57" />
          </>
        );

      case 6: // Blood clot forming and traveling upward
        return (
          <>
            <DepthParallaxPlate plate="06_blood_clot_traveling" camX={interpolate(u, [0, 1], [-0.65, 0.7])} camY={interpolate(u, [0, 1], [0.45, -0.45])} zoom={interpolate(u, [0, 1], [1.06, 1.28])} strength={0.052} />
            <BloodFlowParticles frame={frame} count={18} speed={0.9} angleDeg={-52} color="#ffd875" />
            <BottomCalloutPill text={L.clotLbl} accent="#f59e0b" />
          </>
        );

      case 7: // Clot blocking posterior brain vessel
        return (
          <>
            <DepthParallaxPlate plate="09_brain_blockage_profile" camX={interpolate(u, [0, 1], [0.65, -0.65])} camY={interpolate(u, [0, 1], [-0.2, 0.2])} zoom={interpolate(u, [0, 1], [1.08, 1.28])} strength={0.048} />
            <PulseTargetRing frame={frame} cx={640} cy={1090} color="#ef4444" />
          </>
        );

      case 8: // Oxygen-starved neurons fading
        return (
          <>
            <DepthParallaxPlate plate="08_neurons_oxygen_loss" camX={interpolate(u, [0, 1], [-0.75, 0.75])} camY={interpolate(u, [0, 1], [0.25, -0.25])} zoom={interpolate(u, [0, 1], [1.06, 1.25])} strength={0.05} />
            <BloodFlowParticles frame={frame} count={16} speed={0.5} angleDeg={-20} color="#7dd3fc" />
          </>
        );

      case 9: // Ischemic stroke brain
        return (
          <>
            <DepthParallaxPlate plate="07_ischemic_stroke_brain" camX={interpolate(u, [0, 1], [0.7, -0.7])} camY={interpolate(u, [0, 1], [-0.2, 0.2])} zoom={interpolate(u, [0, 1], [1.06, 1.25])} strength={0.048} />
            <BottomCalloutPill text={L.ischemicLbl} accent="#ef4444" />
          </>
        );

      case 10: // Rare complication / uncertain risk hologram
        return (
          <>
            <DepthParallaxPlate plate="10_rare_risk_scan" camX={interpolate(u, [0, 1], [-0.7, 0.7])} camY={interpolate(u, [0, 1], [0.2, -0.2])} zoom={interpolate(u, [0, 1], [1.05, 1.20])} strength={0.046} />
            <BottomCalloutPill text={L.uncertainLbl} accent="#f59e0b" />
          </>
        );

      case 11: // Sudden severe headache
        return (
          <>
            <DepthParallaxPlate plate="11_symptoms_headache" camX={interpolate(u, [0, 1], [-0.6, 0.65])} camY={interpolate(u, [0, 1], [0.15, -0.15])} zoom={interpolate(u, [0, 1], [1.06, 1.22])} strength={0.045} />
            <PulseTargetRing frame={frame} cx={440} cy={920} color="#ef4444" />
          </>
        );

      case 12:
      case 13: {
        // 6-Card Emergency Warning Grid over dimmed headache plate
        return (
          <>
            <DepthParallaxPlate plate="11_symptoms_headache" camX={interpolate(u, [0, 1], [0.4, -0.4])} camY={0} zoom={1.12} strength={0.03} dim={0.72} />
            <div style={{ position: 'absolute', inset: 0, paddingTop: 430, paddingLeft: 74, paddingRight: 74 }}>
              <div style={{ color: '#ff8a7a', fontSize: 27, fontWeight: 900, textAlign: 'center', marginBottom: 28, letterSpacing: 0.6 }}>
                {L.emergencyBanner}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
                {L.symptoms.map((sym, idx) => {
                  const pop = spring({ frame: Math.max(0, localFrame - idx * 3), fps, config: { damping: 14, stiffness: 170 } });
                  const isUrgent = sym.code === '911';
                  return (
                    <div
                      key={sym.code}
                      style={{
                        height: 220,
                        borderRadius: 24,
                        background: isUrgent ? 'rgba(239, 68, 68, 0.28)' : 'rgba(20, 15, 15, 0.92)',
                        border: `2.5px solid ${isUrgent ? '#f87171' : 'rgba(255, 196, 166, 0.35)'}`,
                        padding: '22px 24px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        transform: `scale(${pop})`,
                        opacity: pop > 0.05 ? 1 : 0,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 22, fontWeight: 900, color: isUrgent ? '#fca5a5' : '#f59e0b' }}>
                          {isUrgent ? '▲' : '●'} {sym.code}
                        </span>
                        <span style={{ width: 14, height: 14, borderRadius: '50%', background: isUrgent ? '#ef4444' : '#7dd3fc' }} />
                      </div>
                      <div style={{ color: '#fdf8ef', fontSize: 29, fontWeight: 900, lineHeight: 1.15 }}>
                        {sym.title}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        );
      }

      case 14:
      default: // Calm gentle stretch outro
        return (
          <>
            <DepthParallaxPlate plate="12_gentle_stretch" camX={interpolate(u, [0, 1], [-0.55, 0.55])} camY={interpolate(u, [0, 1], [0.15, -0.15])} zoom={interpolate(u, [0, 1], [1.04, 1.16])} strength={0.042} />
            <BottomCalloutPill text={L.gentleStretch} accent="#34d399" />
          </>
        );
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#0e0b0b', overflow: 'hidden' }}>
      {renderStage()}
      <CaptionsBand time={time} phrases={data.phrases} lang={lang} />
      <div style={{ position: 'absolute', top: 44, left: 72, width: 936, height: 5, background: 'rgba(255,255,255,0.16)', borderRadius: 3, zIndex: 25 }}>
        <div style={{ width: `${Math.min(100, (frame / Math.max(1, data.durationInFrames)) * 100)}%`, height: '100%', background: '#ff7b6b', borderRadius: 3 }} />
      </div>
      <Audio src={staticFile(`audio_master_${lang}.mp3`)} />
    </AbsoluteFill>
  );
};
