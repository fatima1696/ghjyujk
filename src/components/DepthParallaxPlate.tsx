import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
uniform sampler2D u_color;
uniform sampler2D u_depth;
uniform vec2 u_offset;
uniform float u_zoom;
uniform float u_strength;
varying vec2 v_uv;

void main() {
  // Center-anchored camera zoom
  vec2 centered = (v_uv - 0.5) / u_zoom + 0.5;
  float d = texture2D(u_depth, centered).r;
  // Foreground (d -> 1.0) shifts more than background (d -> 0.0)
  vec2 displaced = centered + u_offset * (d - 0.35) * u_strength;
  displaced = clamp(displaced, vec2(0.002), vec2(0.998));
  gl_FragColor = texture2D(u_color, displaced);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return sh;
}

export const DepthParallaxPlate: React.FC<{
  plate: string; // e.g. '01_hook_neck_crack'
  camX: number;  // -1..1 horizontal camera orbit
  camY: number;  // -1..1 vertical camera orbit
  zoom: number;  // 1.04..1.45
  strength?: number; // depth parallax amplitude (0.025..0.055)
  shakeX?: number;
  shakeY?: number;
  dim?: number;
}> = ({ plate, camX, camY, zoom, strength = 0.042, shakeX = 0, shakeY = 0, dim = 0 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glStateRef = useRef<{
    gl: WebGLRenderingContext;
    prog: WebGLProgram;
    uOffset: WebGLUniformLocation | null;
    uZoom: WebGLUniformLocation | null;
    uStrength: WebGLUniformLocation | null;
  } | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    const handle = delayRender(`load-plate-${plate}`);
    let cancelled = false;

    const loadImg = (url: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      });

    const colorUrl = staticFile(`assets/plates/${plate}.jpg`);
    const depthUrl = staticFile(`assets/plates/${plate}_depth.jpg`);

    Promise.all([loadImg(colorUrl), loadImg(depthUrl)])
      .then(([colorImg, depthImg]) => {
        if (cancelled) return;
        const canvas = canvasRef.current;
        if (!canvas) {
          setFallbackUrl(colorUrl);
          continueRender(handle);
          return;
        }
        const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: true });
        if (!gl) {
          setFallbackUrl(colorUrl);
          continueRender(handle);
          return;
        }

        const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
        const prog = gl.createProgram();
        if (!vs || !fs || !prog) {
          setFallbackUrl(colorUrl);
          continueRender(handle);
          return;
        }
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        const bindTex = (unit: number, img: HTMLImageElement, uniformName: string) => {
          const tex = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          gl.uniform1i(gl.getUniformLocation(prog, uniformName), unit);
        };

        bindTex(0, colorImg, 'u_color');
        bindTex(1, depthImg, 'u_depth');

        glStateRef.current = {
          gl,
          prog,
          uOffset: gl.getUniformLocation(prog, 'u_offset'),
          uZoom: gl.getUniformLocation(prog, 'u_zoom'),
          uStrength: gl.getUniformLocation(prog, 'u_strength'),
        };

        gl.viewport(0, 0, 1080, 1920);
        gl.uniform2f(glStateRef.current.uOffset, camX, camY);
        gl.uniform1f(glStateRef.current.uZoom, zoom);
        gl.uniform1f(glStateRef.current.uStrength, strength);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        continueRender(handle);
      })
      .catch(() => {
        if (!cancelled) {
          setFallbackUrl(colorUrl);
          continueRender(handle);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [plate]);

  useEffect(() => {
    const st = glStateRef.current;
    if (!st) return;
    const { gl, uOffset, uZoom, uStrength } = st;
    gl.uniform2f(uOffset, camX, camY);
    gl.uniform1f(uZoom, zoom);
    gl.uniform1f(uStrength, strength);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }, [camX, camY, zoom, strength]);

  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
      {fallbackUrl ? (
        <img
          src={fallbackUrl}
          style={{ width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${zoom}) translate(${camX * -24}px, ${camY * -24}px)` }}
        />
      ) : (
        <canvas ref={canvasRef} width={1080} height={1920} style={{ display: 'block', width: 1080, height: 1920 }} />
      )}
      {dim > 0 && (
        <div style={{ position: 'absolute', inset: 0, background: `rgba(12, 10, 10, ${dim})` }} />
      )}
    </div>
  );
};
