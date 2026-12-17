// @ts-nocheck

// Property metadata is only used in Figma Design, so this is a no-op.
function defineProperties(
  _component: unknown,
  _properties: unknown,
): void {}

export default function Effect() {}

export function setup(device, frame) {
  var wgsl = `
diagnostic(off,derivative_uniformity);
struct Uniforms {
  frameData: vec4f,
  inputDimsData: vec4f,
  tint: vec4f,
  shine: vec4f,
  bend: vec4f,
  zoom: vec4f,
  mouseData: vec4f,
};
@group(0) @binding(0) var<uniform> u: Uniforms;

struct VsIn {
  @location(0) pos: vec2f,
  @location(1) uv: vec2f,
};
struct VsOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};

fn bell(v: f32) -> f32 { return exp(-v * v); }

@vertex fn vs_main(in: VsIn) -> VsOut {
  var out: VsOut;
  out.position = vec4f(in.pos, 0.0, 1.0);
  out.uv = in.uv;
  return out;
}

@fragment fn fs_main(@location(0) outputUv_in: vec2f) -> @location(0) vec4f {
  let time = u.frameData.x;
  let outputUv = outputUv_in;
  let inputDims = max(u.inputDimsData.xy, vec2f(1.0));
  let uvRaw = outputUv;
  let aspect = inputDims.x / max(inputDims.y, 1.0);
  let tint = u.tint;
  let shine = u.shine.x;
  let bend = u.bend.x;
  let zoom = u.zoom.x;

  let mouseUvRaw = u.mouseData.xy;
  let presence = u.mouseData.z;

  let uv = (uvRaw - vec2f(0.5)) / zoom + vec2f(0.5);
  let mouseUv = (mouseUvRaw - vec2f(0.5)) / zoom + vec2f(0.5);

  // Rigid architectural chrome arcs (constant Figma origin 1.63, 1.49 and bend)
  let originX = 1.63;
  let originY = 1.49;
  let p = vec2f((uv.x - originX) * aspect, (uv.y - originY) * bend);
  let ang = atan2(-p.y, -p.x);
  let r = length(p);

  // Barely perceptible radial drift, zero liquid wobble or cursor deformation
  let band = r * 4.25 + 0.22 - time * 0.022;
  let n = floor(band);
  let t = fract(band);

  // Clean per-ring angular phase without liquid swirl
  let a = ang + 0.05 * sin(n * 1.7);

  // Strict visibility mask: pure dark left side (never add cursorReveal)
  let minStart = mix(0.05, 0.34, smoothstep(0.75, 1.35, aspect));
  let maxEnd = mix(0.72, 0.80, smoothstep(0.75, 1.35, aspect));
  let baseVis = smoothstep(minStart, maxEnd, uv.x) * (0.72 + 0.28 * bell((uv.y - 0.49) * 1.7));
  let visibility = baseVis;

  // Purple-only cursor zone mask: zero reaction in the black region
  let mouseBaseVis = smoothstep(minStart, maxEnd, mouseUv.x) * (0.72 + 0.28 * bell((mouseUv.y - 0.49) * 1.7));
  let mouseZoneMask = smoothstep(0.18, 0.55, mouseBaseVis);
  let effectivePresence = presence * mouseZoneMask;
  let pixelZoneMask = smoothstep(0.15, 0.50, baseVis);

  // Slow ambient light lobes gliding along the chrome arcs
  let lightA = 0.52 + 0.025 * sin(time * 0.16);
  let lightB = 0.91 + 0.022 * cos(time * 0.15);
  let ambientLight = bell((a - lightA) * 5.2) * 0.88
                   + bell((a - lightB) * 12.0) * 0.76;

  // Minimal gliding light thread projected onto the touched purple arc
  let mouseP = vec2f((mouseUv.x - originX) * aspect, (mouseUv.y - originY) * bend);
  let mouseAng = atan2(-mouseP.y, -mouseP.x);
  let deltaMouse = vec2f((uv.x - mouseUv.x) * aspect, uv.y - mouseUv.y);
  let distMouse = length(deltaMouse);
  let cursorFocus = exp(-distMouse * distMouse * 7.5) * effectivePresence;
  let lightMouse = bell((a - mouseAng) * 9.0) * cursorFocus * 0.20 * pixelZoneMask;

  let light = ambientLight + lightMouse;

  // Low-frequency continuous sweep (no choppy ripples)
  let sweepWave = max(0.0, 0.5 + 0.5 * sin(a * 3.0 + n * 1.42 - time * 0.25));
  let sweep = 0.19 + 0.30 * pow(sweepWave, 1.6);

  // Crisp metallic light threads with restrained broad haze
  let broad = bell((t - sweep) * 6.0) * (0.06 + ambientLight * 0.46);
  let focused = bell((t - sweep + 0.026) * 13.5) * (ambientLight * 0.42 + lightMouse * 0.52);
  let edge = bell((t - 0.037) * 45.0) * (0.09 + 0.28 * light);
  let rim = bell((t - 0.956) * 30.0) * (0.025 + 0.06 * ambientLight);
  let shadow = smoothstep(0.0, 0.036, t) * (1.0 - smoothstep(0.94, 0.999, t));

  let c = vec3f(0.026, 0.031, 0.051)
        + visibility * shine * (
            shadow * ((broad + focused) * tint.rgb + vec3f(0.85, 0.90, 1.0) * focused * 0.30)
            + (edge + rim) * tint.rgb
          );

  let noise = fract(sin(dot(uv, vec2f(6219.7, 12571.3))) * 43758.5453) - 0.5;
  return vec4f(clamp(c + noise * 0.012, vec3f(0.0), vec3f(1.0)), 1.0);
}
`;
  frame.state.module = device.createShaderModule({ code: wgsl });
  frame.state.pipeline = null;
  frame.state.pipelineFormat = null;
  frame.state.smoothMouse = { x: 0.68, y: 0.5, presence: 0 };
  frame.state.quad = device.createBuffer({
    size: 6 * 4 * 4,
    usage: GPUBufferUsage.VERTEX,
    mappedAtCreation: true,
  });
  new Float32Array(frame.state.quad.getMappedRange()).set([
    -1, -1, 0, 1,
    1, -1, 1, 1,
    -1, 1, 0, 0,
    -1, 1, 0, 0,
    1, -1, 1, 1,
    1, 1, 1, 0,
  ]);
  frame.state.quad.unmap();
  frame.state.uniformBuf = device.createBuffer({
    size: 112,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
}

export function render(device, frame) {
  var params = frame.params || {};
  function finiteNumber(value, fallback) {
    var num = Number(value);
    return Number.isFinite(num) ? num : fallback;
  }
  function numberParam(name, fallback) {
    return finiteNumber(params[name], fallback);
  }
  function colorParam(name, fallback) {
    var value = params[name] || {};
    return [
      finiteNumber(value.r, fallback[0]),
      finiteNumber(value.g, fallback[1]),
      finiteNumber(value.b, fallback[2]),
      finiteNumber(value.a, fallback[3]),
    ];
  }

  var output = frame.output || {};
  var width = Math.max(1, finiteNumber(output.width, 1));
  var height = Math.max(1, finiteNumber(output.height, 1));
  var dt = Math.min(0.05, Math.max(0.001, finiteNumber(frame.deltaTime, 16.6) * 0.001));
  var motionScale =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0.15
      : 1.0;
  var time = finiteNumber(frame.time, 0) * 0.001 * motionScale;

  // Read normalized pointer coordinates from shared pointer ref or Figma mousePosition
  var pointerRef = params.pointerRef;
  var targetX = 0.68;
  var targetY = 0.5;
  var targetPresence = 0;

  if (pointerRef && pointerRef.active) {
    targetX = finiteNumber(pointerRef.x, 0.68);
    targetY = finiteNumber(pointerRef.y, 0.5);
    targetPresence = 1;
  } else if (
    frame.mousePosition &&
    (frame.mousePosition.x !== 0 || frame.mousePosition.y !== 0)
  ) {
    targetX = Math.min(1, Math.max(0, frame.mousePosition.x / width));
    targetY = Math.min(1, Math.max(0, frame.mousePosition.y / height));
    targetPresence = 1;
  }

  var sm = frame.state.smoothMouse || { x: 0.68, y: 0.5, presence: 0 };

  var smoothFactor = 1 - Math.exp(-dt * 4.0);
  var presenceFactor = 1 - Math.exp(-dt * 2.5);

  sm.x += (targetX - sm.x) * smoothFactor;
  sm.y += (targetY - sm.y) * smoothFactor;
  sm.presence += (targetPresence - sm.presence) * presenceFactor;

  frame.state.smoothMouse = sm;

  device.queue.writeBuffer(
    frame.state.uniformBuf,
    0,
    new Float32Array([
      time, width, height, 0,
      width, height, 0, 0,
      ...colorParam("tint", [0.5137255191802979, 0.3019607961177826, 0.9843137264251709, 1]),
      numberParam("shine", 1), 0, 0, 0,
      numberParam("bend", 1), 0, 0, 0,
      numberParam("zoom", 1), 0, 0, 0,
      sm.x, sm.y, sm.presence, 0,
    ]),
  );

  var outputFormat = frame.output.format;
  if (frame.state.pipeline == null || frame.state.pipelineFormat !== outputFormat) {
    frame.state.pipeline = device.createRenderPipeline({
      layout: "auto",
      vertex: {
        module: frame.state.module,
        entryPoint: "vs_main",
        buffers: [
          {
            arrayStride: 16,
            attributes: [
              { shaderLocation: 0, format: "float32x2", offset: 0 },
              { shaderLocation: 1, format: "float32x2", offset: 8 },
            ],
          },
        ],
      },
      fragment: {
        module: frame.state.module,
        entryPoint: "fs_main",
        targets: [{ format: outputFormat }],
      },
      primitive: { topology: "triangle-list" },
    });
    frame.state.pipelineFormat = outputFormat;
  }

  var bindGroup = device.createBindGroup({
    layout: frame.state.pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: frame.state.uniformBuf } }],
  });

  var encoder = device.createCommandEncoder();
  var pass = encoder.beginRenderPass({
    colorAttachments: [
      {
        view: frame.output.createView(),
        loadOp: "clear",
        clearValue: { r: 0.026, g: 0.031, b: 0.051, a: 1 },
        storeOp: "store",
      },
    ],
  });
  pass.setPipeline(frame.state.pipeline);
  pass.setBindGroup(0, bindGroup);
  pass.setVertexBuffer(0, frame.state.quad);
  pass.draw(6);
  pass.end();
  device.queue.submit([encoder.finish()]);
}

defineProperties(Effect, {
  tint: {
    type: "color",
    label: "Cor do reflexo",
    defaultValue: { r: 0.51, g: 0.64, b: 1, a: 1 },
  },
  shine: {
    type: "number",
    label: "Brilho",
    defaultValue: 1,
    control: "slider",
    min: 0.15,
    max: 1.65,
    step: 0.01,
  },
  bend: {
    type: "number",
    label: "Curvatura",
    defaultValue: 1,
    control: "slider",
    min: 0.55,
    max: 1.55,
    step: 0.01,
  },
  zoom: {
    type: "number",
    label: "Scale",
    defaultValue: 1,
    control: "slider",
    min: 0.1,
    max: 5,
    step: 0.01,
  },
});

export const manifest = {
  version: 3,
  name: "Cromo orbital",
  isAnimated: true,
  usesMouse: true,
  renderScaleAware: true,
};
