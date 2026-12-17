import { useEffect, useMemo, useRef, useState } from "react";
import { ShaderFill } from "@figma/expressive-components";
import {
  setup as setupCromoOrbital,
  render as renderCromoOrbital,
  manifest as manifestCromoOrbital,
} from "../lib/custom-effects/CodeComponentId_cae2b4a6957f1092d91620274009dc7ccebd1991_6116c8ccbfadfbebc96ab8877633fa008c19dd54";

interface PointerState {
  x: number;
  y: number;
  active: boolean;
}

const FIGMA_TINT = {
  r: 0.5137255191802979,
  g: 0.3019607961177826,
  b: 0.9843137264251709,
  a: 1,
};

const VERTEX_SHADER_GLSL = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_GLSL = `
precision highp float;

varying vec2 vUv;
uniform vec4 uFrameData;
uniform vec4 uTint;
uniform vec4 uParams;
uniform vec4 uMouseData;

float bell(float v) {
  return exp(-v * v);
}

void main() {
  float time = uFrameData.x;
  vec2 dims = max(uFrameData.yz, vec2(1.0));
  float aspect = dims.x / max(dims.y, 1.0);

  float shine = uParams.x;
  float bend = uParams.y;
  float zoom = uParams.z;

  vec2 mouseUvRaw = uMouseData.xy;
  float presence = uMouseData.z;

  vec2 uv = (vUv - vec2(0.5)) / zoom + vec2(0.5);
  vec2 mouseUv = (mouseUvRaw - vec2(0.5)) / zoom + vec2(0.5);

  // Rigid architectural chrome arcs (constant Figma origin 1.63, 1.49 and bend)
  float originX = 1.63;
  float originY = 1.49;
  vec2 p = vec2((uv.x - originX) * aspect, (uv.y - originY) * bend);
  float ang = atan(-p.y, -p.x);
  float r = length(p);

  // Barely perceptible radial drift, zero liquid wobble or cursor deformation
  float band = r * 4.25 + 0.22 - time * 0.022;
  float n = floor(band);
  float t = fract(band);

  // Clean per-ring angular phase without liquid swirl
  float a = ang + 0.05 * sin(n * 1.7);

  // Strict visibility mask: pure dark left side (never add cursorReveal)
  float minStart = mix(0.05, 0.34, smoothstep(0.75, 1.35, aspect));
  float maxEnd = mix(0.72, 0.80, smoothstep(0.75, 1.35, aspect));
  float baseVis = smoothstep(minStart, maxEnd, uv.x) * (0.72 + 0.28 * bell((uv.y - 0.49) * 1.7));
  float visibility = baseVis;

  // Purple-only cursor zone mask: zero reaction in the black region
  float mouseBaseVis = smoothstep(minStart, maxEnd, mouseUv.x) * (0.72 + 0.28 * bell((mouseUv.y - 0.49) * 1.7));
  float mouseZoneMask = smoothstep(0.18, 0.55, mouseBaseVis);
  float effectivePresence = presence * mouseZoneMask;
  float pixelZoneMask = smoothstep(0.15, 0.50, baseVis);

  // Slow ambient light lobes gliding along the chrome arcs
  float lightA = 0.52 + 0.025 * sin(time * 0.16);
  float lightB = 0.91 + 0.022 * cos(time * 0.15);
  float ambientLight = bell((a - lightA) * 5.2) * 0.88
                     + bell((a - lightB) * 12.0) * 0.76;

  // Minimal gliding light thread projected onto the touched purple arc
  vec2 mouseP = vec2((mouseUv.x - originX) * aspect, (mouseUv.y - originY) * bend);
  float mouseAng = atan(-mouseP.y, -mouseP.x);
  vec2 deltaMouse = vec2((uv.x - mouseUv.x) * aspect, uv.y - mouseUv.y);
  float distMouse = length(deltaMouse);
  float cursorFocus = exp(-distMouse * distMouse * 7.5) * effectivePresence;
  float lightMouse = bell((a - mouseAng) * 9.0) * cursorFocus * 0.20 * pixelZoneMask;

  float light = ambientLight + lightMouse;

  // Low-frequency continuous sweep (no choppy ripples)
  float sweepWave = max(0.0, 0.5 + 0.5 * sin(a * 3.0 + n * 1.42 - time * 0.25));
  float sweep = 0.19 + 0.30 * pow(sweepWave, 1.6);

  // Crisp metallic light threads with restrained broad haze
  float broad = bell((t - sweep) * 6.0) * (0.06 + ambientLight * 0.46);
  float focused = bell((t - sweep + 0.026) * 13.5) * (ambientLight * 0.42 + lightMouse * 0.52);
  float edge = bell((t - 0.037) * 45.0) * (0.09 + 0.28 * light);
  float rim = bell((t - 0.956) * 30.0) * (0.025 + 0.06 * ambientLight);
  float shadow = smoothstep(0.0, 0.036, t) * (1.0 - smoothstep(0.94, 0.999, t));

  vec3 c = vec3(0.026, 0.031, 0.051)
         + visibility * shine * (
             shadow * ((broad + focused) * uTint.rgb + vec3(0.85, 0.90, 1.0) * focused * 0.30)
             + (edge + rim) * uTint.rgb
           );

  float noise = fract(sin(dot(uv, vec2(6219.7, 12571.3))) * 43758.5453) - 0.5;
  gl_FragColor = vec4(clamp(c + noise * 0.012, vec3(0.0), vec3(1.0)), 1.0);
}
`;

function WebGLFallbackCanvas({
  pointerRef,
  className,
}: {
  pointerRef: React.MutableRefObject<PointerState>;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }) ||
      canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });

    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER_GLSL);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_GLSL);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    const uFrameData = gl.getUniformLocation(program, "uFrameData");
    const uTint = gl.getUniformLocation(program, "uTint");
    const uParams = gl.getUniformLocation(program, "uParams");
    const uMouseData = gl.getUniformLocation(program, "uMouseData");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const smooth = { x: 0.68, y: 0.5, presence: 0 };
    const startTs = performance.now();
    let prevTs = startTs;
    let rafId = 0;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) * 0.001));
      prevTs = now;
      const elapsed = (now - startTs) * 0.001 * (reduceMotion ? 0.15 : 1.0);

      const ptr = pointerRef.current;
      const targetX = ptr.active ? ptr.x : 0.68;
      const targetY = ptr.active ? ptr.y : 0.5;
      const targetPresence = ptr.active ? 1 : 0;

      const smoothFactor = 1 - Math.exp(-dt * 4.0);
      const presenceFactor = 1 - Math.exp(-dt * 2.5);

      smooth.x += (targetX - smooth.x) * smoothFactor;
      smooth.y += (targetY - smooth.y) * smoothFactor;
      smooth.presence += (targetPresence - smooth.presence) * presenceFactor;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform4f(uFrameData, elapsed, canvas.width, canvas.height, 0);
      gl.uniform4f(uTint, FIGMA_TINT.r, FIGMA_TINT.g, FIGMA_TINT.b, FIGMA_TINT.a);
      gl.uniform4f(uParams, 1, 1, 1, 0);
      gl.uniform4f(uMouseData, smooth.x, smooth.y, smooth.presence, 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}

export function CromoOrbitalShader({
  className,
  containerRef,
}: {
  className?: string;
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const pointerRef = useRef<PointerState>({ x: 0.68, y: 0.5, active: false });
  const [webgpuMode, setWebgpuMode] = useState<"checking" | "webgpu" | "webgl">("checking");

  useEffect(() => {
    let cancelled = false;
    async function detectWebGPU() {
      try {
        const gpu = (
          navigator as Navigator & {
            gpu?: { requestAdapter: () => Promise<unknown> };
          }
        ).gpu;
        if (!gpu) {
          if (!cancelled) setWebgpuMode("webgl");
          return;
        }
        const adapter = await gpu.requestAdapter();
        if (!cancelled) {
          setWebgpuMode(adapter ? "webgpu" : "webgl");
        }
      } catch {
        if (!cancelled) setWebgpuMode("webgl");
      }
    }
    detectWebGPU();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const updateFromClient = (clientX: number, clientY: number) => {
      const el = containerRef.current;
      const rect = el
        ? el.getBoundingClientRect()
        : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
      if (rect.width <= 0 || rect.height <= 0) return;

      pointerRef.current.x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      pointerRef.current.y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      pointerRef.current.active = true;
    };

    const onPointerMove = (event: PointerEvent) => {
      updateFromClient(event.clientX, event.clientY);
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) updateFromClient(touch.clientX, touch.clientY);
    };

    const onTouchEnd = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [containerRef]);

  const shaderConfig = useMemo(
    () => ({
      setup: setupCromoOrbital,
      render: renderCromoOrbital,
      params: {
        shine: 1,
        bend: 1,
        zoom: 1,
        tint: FIGMA_TINT,
        pointerRef: pointerRef.current,
      },
      manifest: manifestCromoOrbital,
    }),
    [],
  );

  if (webgpuMode === "webgl") {
    return <WebGLFallbackCanvas pointerRef={pointerRef} className={className} />;
  }

  if (webgpuMode === "checking") {
    return null;
  }

  return <ShaderFill className={className} shader={shaderConfig} />;
}
