var __dai_window=typeof window!=="undefined"?window:undefined;var __dai_navigator=typeof __dai_window!=="undefined"?navigator:undefined;

// http-url:https://framerusercontent.com/modules/YHkDrugrJ6zwPZRUuBir/I2CuLQRe2BJRcU4dBF4w/ViewportDistortion.js#ViewportDistortion
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import * as React from "react";
import { createPortal } from "react-dom";
import { addPropertyControls, ControlType, useIsStaticRenderer } from "./_framer-runtime.js";
function _define_property(obj, key, value) {
  if (key in obj) {
    Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
  } else {
    obj[key] = value;
  }
  return obj;
}
var STORE_KEY = Symbol.for("bestlooker.viewport-distortion.store.v1");
function getSharedStore() {
  const scope = globalThis;
  if (!scope[STORE_KEY]) {
    scope[STORE_KEY] = { elements: /* @__PURE__ */ new Map(), listeners: /* @__PURE__ */ new Set(), canvasReady: false, appearEnabled: false, effectEnabled: true, owner: null, sequence: 0 };
  }
  if (typeof scope[STORE_KEY].effectEnabled !== "boolean") {
    scope[STORE_KEY].effectEnabled = true;
  }
  return scope[STORE_KEY];
}
var store = getSharedStore();
function emitStoreChange() {
  store.listeners.forEach((listener) => listener());
}
function setCanvasReady(ready) {
  if (store.canvasReady === ready)
    return;
  store.canvasReady = ready;
  emitStoreChange();
}
function setAppearEnabled(enabled) {
  if (store.appearEnabled === enabled)
    return;
  store.appearEnabled = enabled;
  emitStoreChange();
}
function setGlobalEffectEnabled(enabled) {
  const changed = store.effectEnabled !== enabled;
  store.effectEnabled = enabled;
  const forceFallback = enabled ? "0" : "1";
  store.elements.forEach((record) => {
    record.node.style.setProperty("--bestlooker-vd-force-fallback", forceFallback);
  });
  if (changed)
    emitStoreChange();
}
function markElementReady(id, ready) {
  const record = store.elements.get(id);
  if (!record || record.ready === ready)
    return;
  record.ready = ready;
  emitStoreChange();
}
function isScrollableElement(node) {
  const style = __dai_window.getComputedStyle(node);
  const overflowY = style.overflowY;
  const canScrollY = overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay";
  return canScrollY && node.clientHeight > 0 && node.scrollHeight > node.clientHeight + 2;
}
function findDesktopScrollHost() {
  if (typeof document === "undefined")
    return null;
  for (const record of store.elements.values()) {
    let node = record.node.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      if (isScrollableElement(node))
        return node;
      node = node.parentElement;
    }
  }
  return null;
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function cubicBezierEase(value, curve) {
  const x = clamp(value, 0, 1);
  const x1 = clamp(curve.x1, 0, 1);
  const x2 = clamp(curve.x2, 0, 1);
  const y1 = curve.y1;
  const y2 = curve.y2;
  if (x <= 0)
    return 0;
  if (x >= 1)
    return 1;
  const sample = (t2, a1, a2) => {
    const inv = 1 - t2;
    return 3 * inv * inv * t2 * a1 + 3 * inv * t2 * t2 * a2 + t2 * t2 * t2;
  };
  const derivativeX = (t2) => {
    const inv = 1 - t2;
    return 3 * inv * inv * x1 + 6 * inv * t2 * (x2 - x1) + 3 * t2 * t2 * (1 - x2);
  };
  let t = x;
  for (let i = 0; i < 6; i++) {
    const currentX = sample(t, x1, x2) - x;
    const slope = derivativeX(t);
    if (Math.abs(currentX) < 1e-5)
      break;
    if (Math.abs(slope) < 1e-6)
      break;
    t = clamp(t - currentX / slope, 0, 1);
  }
  if (Math.abs(sample(t, x1, x2) - x) > 1e-4) {
    let low = 0;
    let high = 1;
    t = x;
    for (let i = 0; i < 12; i++) {
      const currentX = sample(t, x1, x2);
      if (Math.abs(currentX - x) < 1e-5)
        break;
      if (currentX < x)
        low = t;
      else
        high = t;
      t = (low + high) * 0.5;
    }
  }
  return sample(t, y1, y2);
}
function applyAppearEase(value, ease, customCurve) {
  const t = clamp(value, 0, 1);
  switch (ease) {
    case "linear":
      return t;
    case "easeIn":
      return t * t * t;
    case "easeInOut":
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case "custom":
      return cubicBezierEase(t, customCurve);
    case "easeOut":
    default:
      return 1 - Math.pow(1 - t, 3);
  }
}
var DEFAULT_HOVER_BEZIER = { x1: 0.22, y1: 1, x2: 0.36, y2: 1 };
function parseCubicBezierField(value) {
  if (!value)
    return DEFAULT_HOVER_BEZIER;
  const normalized = value.trim().replace(/^cubic-bezier\s*\(/i, "").replace(/\)\s*$/, "");
  const parts = normalized.split(/[\s,]+/).filter(Boolean).map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isFinite(part))) {
    return DEFAULT_HOVER_BEZIER;
  }
  return { x1: clamp(parts[0], 0, 1), y1: parts[1], x2: clamp(parts[2], 0, 1), y2: parts[3] };
}
function applyHoverEase(value, ease, customCurve) {
  const t = clamp(value, 0, 1);
  if (ease === "linear")
    return t;
  if (ease === "easeInOut") {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  if (ease === "custom")
    return cubicBezierEase(t, customCurve);
  return 1 - Math.pow(1 - t, 3);
}
var VERTEX_SHADER = `
precision highp float;

attribute vec2 aPosition;
attribute vec2 aUv;

uniform vec2 uViewport;
uniform float uVisibleViewportHeight;
uniform float uViewportTopInCanvas;
uniform vec4 uRect;
uniform float uStrength;
uniform float uZoneStart;
uniform float uCurve;
uniform float uVelocity;
uniform float uScrollBoost;
uniform float uScrollLag;
uniform float uVerticalBend;
uniform float uEdgeReach;
uniform float uEdgeFalloff;
uniform float uBottomNarrowing;
uniform float uBottomNarrowStart;
uniform float uBottomNarrowSmoothness;

varying vec2 vUv;
varying vec2 vLocalPx;
varying float vViewportY;
varying float vEdgeMask;
varying float vDeformationZone;
varying float vXNormalized;

float smootherstep01(float value) {
    float t = clamp(value, 0.0, 1.0);
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
    vec2 screen = uRect.xy + aPosition * uRect.zw;

    // The WebGL canvas is document-anchored and slightly taller than the
    // visible viewport. Distortion must still be evaluated in visible viewport
    // coordinates, not in the full canvas coordinates.
    float viewportHeight = max(uVisibleViewportHeight, 1.0);
    float viewportHalfWidth = max(uViewport.x * 0.5, 1.0);
    float visibleScreenY = screen.y - uViewportTopInCanvas;

    float viewportY = clamp(visibleScreenY / viewportHeight, 0.0, 1.0);
    float zone = smoothstep(uZoneStart, 1.0, viewportY);
    zone = pow(zone, max(uCurve, 0.001));

    // Global bottom taper. This is evaluated in viewport coordinates, so all
    // ViewportImage meshes share one continuous deformation profile.
    //
    // The taper is SUBTRACTED from the original expansion instead of abruptly
    // scaling it down. Because the subtractive curve starts with a zero slope,
    // the side contour keeps expanding for a moment, rounds over naturally,
    // and only then starts narrowing. This creates a smooth rounded apex.
    float safeNarrowStart = clamp(uBottomNarrowStart, uZoneStart + 0.001, 0.995);
    float taperT = clamp(
        (viewportY - safeNarrowStart) / max(1.0 - safeNarrowStart, 0.001),
        0.0,
        1.0
    );

    // Narrow Smooth controls how gradually the taper gains influence.
    // 0 = still smooth but more direct, 1 = a broader/rounder turn.
    float smoothness = clamp(uBottomNarrowSmoothness, 0.0, 1.0);
    float slowT = pow(taperT, mix(1.25, 2.6, smoothness));
    float bottomTaper = smootherstep01(slowT);

    // 0 = original curve. 1 = expansion returns to neutral at the viewport
    // bottom. Values above 1 create a subtle inward pinch.
    float deformationZone = zone - bottomTaper * uBottomNarrowing;

    float xFromCenter = screen.x - viewportHalfWidth;
    float xNormalized = xFromCenter / viewportHalfWidth;

    // Edge-localized distortion. The center of the viewport stays untouched.
    // uEdgeReach is the width of the active area measured from EACH side as a
    // fraction of the full viewport width. The mask fades smoothly from 1 at
    // the outer edge to 0 toward the interior.
    float clampedViewportX = clamp(screen.x, 0.0, uViewport.x);
    float distanceToEdge = min(clampedViewportX, uViewport.x - clampedViewportX);
    float edgeReachPx = max(uEdgeReach * uViewport.x, 1.0);
    float edgeProgress = clamp(1.0 - distanceToEdge / edgeReachPx, 0.0, 1.0);

    // smoothstep removes any visible seam where the distortion zone ends; the
    // extra power control lets the outer edge feel soft or more sculpted.
    float edgeMask = smoothstep(0.0, 1.0, edgeProgress);
    edgeMask = pow(edgeMask, max(uEdgeFalloff, 0.001));

    // Horizontal expansion now exists only inside the left/right edge zones.
    // Using the original center-relative displacement keeps the outer contour
    // elegant while the inner area remains geometrically stable.
    float amount = uStrength + abs(uVelocity) * uScrollBoost;
    float horizontalShift = xFromCenter * deformationZone * amount * edgeMask;
    screen.x += horizontalShift;

    // Use the same global profile for the rest of the deformation so the side
    // contour reads as one continuous curve instead of a per-element taper.
    screen.y += deformationZone * edgeMask * uVelocity * uScrollLag;

    // A subtle downward edge bend adds depth without affecting the center.
    screen.y += deformationZone * edgeMask * abs(xNormalized) * uVerticalBend;

    vec2 clip = vec2(
        screen.x / uViewport.x * 2.0 - 1.0,
        1.0 - screen.y / uViewport.y * 2.0
    );

    gl_Position = vec4(clip, 0.0, 1.0);
    vUv = aUv;
    vLocalPx = aPosition * uRect.zw;
    vViewportY = viewportY;
    vEdgeMask = edgeMask;
    vDeformationZone = deformationZone;
    vXNormalized = xNormalized;
}
`;
var FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D uTexture;
uniform float uUseTexture;
uniform vec4 uColor;
uniform vec2 uImageSize;
uniform vec2 uBoxSize;
uniform float uFit;
uniform vec2 uPosition;
uniform float uRadius;
uniform float uOpacity;
uniform float uHoverScale;
uniform vec2 uHoverOrigin;
uniform float uGlossEnabled;
uniform float uGlossOpacity;
uniform float uGlossStart;
uniform float uGlossWidth;
uniform float uGlossSoftness;
uniform float uGlossTilt;

varying vec2 vUv;
varying vec2 vLocalPx;
varying float vViewportY;
varying float vEdgeMask;
varying float vDeformationZone;
varying float vXNormalized;

float roundedRectMask(vec2 point, vec2 size, float radius) {
    float safeRadius = min(radius, min(size.x, size.y) * 0.5);
    vec2 halfSize = size * 0.5;
    vec2 q = abs(point - halfSize) - (halfSize - vec2(safeRadius));
    float distanceToEdge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - safeRadius;

    // One CSS-pixel soft edge. The canvas itself is DPR-scaled.
    return 1.0 - smoothstep(-0.75, 0.75, distanceToEdge);
}

float smootherstepFrag(float value) {
    float t = clamp(value, 0.0, 1.0);
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

void main() {
    vec4 pixel;

    if (uUseTexture > 0.5) {
        vec2 box = max(uBoxSize, vec2(1.0));
        vec2 image = max(uImageSize, vec2(1.0));
        float boxAspect = box.x / box.y;
        float imageAspect = image.x / image.y;

        // Hover zoom changes only the sampled UVs, never the mesh/rectangle.
        // This is equivalent to scaling an <img> inside an overflow:hidden
        // parent: the outer contour and rounded corners remain fixed.
        float safeHoverScale = max(uHoverScale, 1.0);
        vec2 uv = uHoverOrigin + (vUv - uHoverOrigin) / safeHoverScale;

        // 0 = cover, 1 = contain, 2 = fill
        if (uFit < 0.5) {
            vec2 visibleFraction = vec2(1.0);

            if (imageAspect > boxAspect) {
                visibleFraction.x = boxAspect / imageAspect;
            } else {
                visibleFraction.y = imageAspect / boxAspect;
            }

            uv = uv * visibleFraction + (vec2(1.0) - visibleFraction) * uPosition;
        } else if (uFit < 1.5) {
            vec2 displayedFraction = vec2(1.0);

            if (imageAspect > boxAspect) {
                displayedFraction.y = boxAspect / imageAspect;
            } else {
                displayedFraction.x = imageAspect / boxAspect;
            }

            vec2 offset = (vec2(1.0) - displayedFraction) * uPosition;
            uv = (uv - offset) / displayedFraction;

            if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
                discard;
            }
        }

        pixel = texture2D(uTexture, uv);
    } else {
        pixel = uColor;
    }

    if (uGlossEnabled > 0.5) {
        float glossStart = clamp(uGlossStart, 0.0, 0.96);
        float glossSpan = clamp(uGlossWidth, 0.05, 0.55);
        float glossSoft = clamp(uGlossSoftness, 0.01, 0.25);

        float yShift = vXNormalized * uGlossTilt * 0.06;
        float top = clamp(glossStart + yShift, 0.0, 0.98);
        float bottom = clamp(top + glossSpan, top + 0.001, 1.0);
        float span = max(bottom - top, 0.001);
        float verticalPos = clamp((vViewportY - top) / span, 0.0, 1.0);

        float shoulder = clamp(glossSoft / span, 0.03, 0.48);
        float enter = smootherstepFrag(clamp(verticalPos / shoulder, 0.0, 1.0));
        float leave = 1.0 - smootherstepFrag(clamp((verticalPos - (1.0 - shoulder)) / shoulder, 0.0, 1.0));
        float envelope = enter * leave;

        float bell = sin(verticalPos * 3.14159265359);
        bell = pow(max(bell, 0.0), mix(2.2, 0.9, glossSoft / 0.25));
        float verticalLight = mix(envelope, bell, 0.65);

        float bendStrength = smootherstepFrag(clamp((max(vDeformationZone, 0.0) - 0.01) / 0.22, 0.0, 1.0));
        float edgePresence = smootherstepFrag(clamp((vEdgeMask - 0.02) / 0.78, 0.0, 1.0));
        float centerSoft = 0.82 + 0.18 * (1.0 - abs(vXNormalized));

        float core = verticalLight * bendStrength * mix(0.42, 1.0, edgePresence) * centerSoft;
        float aura = envelope * bendStrength * (0.18 + 0.24 * edgePresence);
        float lighting = core + aura;

        float glossAmount = clamp(lighting * uGlossOpacity, 0.0, 1.0);
        float dither = (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
        glossAmount = clamp(glossAmount + dither * (0.55 + 0.45 * glossAmount), 0.0, 1.0);
        pixel.rgb = pixel.rgb + (vec3(1.0) - pixel.rgb) * glossAmount;
    }

    float cornerMask = roundedRectMask(vLocalPx, uBoxSize, uRadius);
    pixel.a *= cornerMask * uOpacity;

    if (pixel.a <= 0.001) discard;
    gl_FragColor = pixel;
}
`;
function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader)
    throw new Error("Could not create WebGL shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || "Unknown shader error";
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}
function createProgram(gl) {
  const vertex = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!program)
    throw new Error("Could not create WebGL program");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || "Unknown program link error";
    gl.deleteProgram(program);
    throw new Error(info);
  }
  return program;
}
function requireUniform(gl, program, name) {
  const location = gl.getUniformLocation(program, name);
  if (!location)
    throw new Error(`Missing shader uniform: ${name}`);
  return location;
}
function createGrid(columns = 12, rows = 72) {
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= columns; x++) {
      const u = x / columns;
      const v = y / rows;
      positions.push(u, v);
      uvs.push(u, v);
    }
  }
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const topLeft = y * (columns + 1) + x;
      const topRight = topLeft + 1;
      const bottomLeft = topLeft + columns + 1;
      const bottomRight = bottomLeft + 1;
      indices.push(topLeft, bottomLeft, topRight, topRight, bottomLeft, bottomRight);
    }
  }
  return { positions: new Float32Array(positions), uvs: new Float32Array(uvs), indices: new Uint16Array(indices) };
}
function parseCssColor(input) {
  const color = (input || "#000000").trim().toLowerCase();
  if (color.startsWith("#")) {
    const hex = color.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const values = hex.split("").map((part) => parseInt(part + part, 16));
      return [values[0] / 255, values[1] / 255, values[2] / 255, (values[3] ?? 255) / 255];
    }
    if (hex.length === 6 || hex.length === 8) {
      return [parseInt(hex.slice(0, 2), 16) / 255, parseInt(hex.slice(2, 4), 16) / 255, parseInt(hex.slice(4, 6), 16) / 255, (hex.length === 8 ? parseInt(hex.slice(6, 8), 16) : 255) / 255];
    }
  }
  const rgba = color.match(/rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/);
  if (rgba) {
    return [clamp(Number(rgba[1]) / 255, 0, 1), clamp(Number(rgba[2]) / 255, 0, 1), clamp(Number(rgba[3]) / 255, 0, 1), clamp(rgba[4] === void 0 ? 1 : Number(rgba[4]), 0, 1)];
  }
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = "#000000";
      context.fillStyle = color;
      const normalized = context.fillStyle;
      if (normalized !== color)
        return parseCssColor(normalized);
    }
  }
  return [0, 0, 0, 1];
}
function compareDomOrder(a, b) {
  if (a.options.renderOrder !== b.options.renderOrder) {
    return a.options.renderOrder - b.options.renderOrder;
  }
  if (a.node === b.node)
    return a.sequence - b.sequence;
  const relation = a.node.compareDocumentPosition(b.node);
  if (relation & Node.DOCUMENT_POSITION_FOLLOWING)
    return -1;
  if (relation & Node.DOCUMENT_POSITION_PRECEDING)
    return 1;
  return a.sequence - b.sequence;
}
var ViewportWarpEngine = class {
  updateSettings(settings) {
    const nextSignature = this.getAppearSignature(settings);
    if (nextSignature !== this.appearSignature) {
      this.appearStartTime = null;
      this.appearItemStartTimes.clear();
      this.appearSignature = nextSignature;
    }
    this.settings = settings;
  }
  getAppearSignature(settings) {
    return [settings.appearEnabled, settings.appearDistance, settings.appearDuration, settings.appearDelay, settings.appearEase, settings.customEaseX1, settings.customEaseY1, settings.customEaseX2, settings.customEaseY2].join("|");
  }
  getViewportSnapshot() {
    const host = this.desktopScrollHost;
    if (host) {
      const rect = host.getBoundingClientRect();
      return { width: Math.max(1, host.clientWidth || rect.width || 1), height: Math.max(1, host.clientHeight || rect.height || 1), offsetLeft: rect.left + host.clientLeft, offsetTop: rect.top + host.clientTop, pageLeft: host.scrollLeft, pageTop: host.scrollTop };
    }
    const vv = this.visualViewport;
    const width = Math.max(1, vv?.width || __dai_window.innerWidth || 1);
    const height = Math.max(1, vv?.height || __dai_window.innerHeight || 1);
    const pageLeft = __dai_window.scrollX || __dai_window.pageXOffset || 0;
    const pageTop = __dai_window.scrollY || __dai_window.pageYOffset || 0;
    return { width, height, offsetLeft: 0, offsetTop: 0, pageLeft, pageTop };
  }
  resetScrollState(now = performance.now()) {
    const viewport = this.getViewportSnapshot();
    this.lastScrollY = viewport.pageTop;
    this.lastTime = now;
    this.velocity = 0;
    this.velocityFrameScale = 1;
  }
  getHoverProgress(id, hovered, now) {
    const target = hovered ? 1 : 0;
    let state = this.hoverStates.get(id);
    if (!state) {
      state = { value: 0, from: 0, to: target, startTime: now };
      this.hoverStates.set(id, state);
    }
    if (state.to !== target) {
      state.from = state.value;
      state.to = target;
      state.startTime = now;
    }
    const durationSeconds = target > state.from ? this.settings.hoverZoomIn : this.settings.hoverZoomOut;
    const durationMs = Math.max(1, durationSeconds * 1e3);
    const linear = clamp((now - state.startTime) / durationMs, 0, 1);
    const eased = applyHoverEase(linear, this.settings.hoverZoomEase, this.settings.hoverCustomEase);
    state.value = state.from + (state.to - state.from) * eased;
    if (linear >= 1) {
      state.value = state.to;
      state.from = state.to;
    }
    return state.value;
  }
  getGeometry(record, viewport, now, isScrolling) {
    let cached = this.geometryCache.get(record.id);
    const desktopViewportProjection = !this.coarsePointer;
    const shouldMeasure = !cached || desktopViewportProjection && (isScrolling || this.layoutDirty || now - cached.measuredAt > 160) || !desktopViewportProjection && !isScrolling && (this.layoutDirty || now - cached.measuredAt > 420);
    if (shouldMeasure) {
      const rect = record.node.getBoundingClientRect();
      cached = { documentLeft: rect.left - viewport.offsetLeft + viewport.pageLeft, documentTop: rect.top - viewport.offsetTop + viewport.pageTop, width: rect.width, height: rect.height, measuredAt: now };
      this.geometryCache.set(record.id, cached);
    }
    return { left: cached.documentLeft - viewport.pageLeft, top: cached.documentTop - viewport.pageTop, documentLeft: cached.documentLeft, documentTop: cached.documentTop, width: cached.width, height: cached.height };
  }
  refreshDocumentContentHeight(viewportHeight) {
    let contentBottom = Math.max(viewportHeight, document.documentElement.clientHeight || 0);
    const body = document.body;
    if (body) {
      const scrollY = __dai_window.scrollY || __dai_window.pageYOffset || 0;
      for (const child of Array.from(body.children)) {
        if (child === this.canvas)
          continue;
        const rect = child.getBoundingClientRect();
        if (!Number.isFinite(rect.bottom))
          continue;
        contentBottom = Math.max(contentBottom, rect.bottom + scrollY);
      }
    }
    this.documentContentHeight = Math.max(viewportHeight, contentBottom);
  }
  updateCanvasAnchor(viewport, canvasCssHeight, overscan, isScrolling) {
    if (!this.coarsePointer) {
      this.canvasAnchorTop = viewport.pageTop;
      this.canvasAnchorInitialized = true;
      if (this.canvas.style.top !== "0px")
        this.canvas.style.top = "0px";
      if (this.canvas.style.left !== "0px")
        this.canvas.style.left = "0px";
      const transform = `translate3d(${viewport.pageLeft}px, ${viewport.pageTop}px, 0)`;
      if (this.canvas.style.transform !== transform) {
        this.canvas.style.transform = transform;
      }
      return;
    }
    if (this.canvas.style.transform !== "translate3d(0px, 0px, 0px)") {
      this.canvas.style.transform = "translate3d(0px, 0px, 0px)";
    }
    if (!this.documentContentHeight || !isScrolling && this.layoutDirty) {
      this.refreshDocumentContentHeight(viewport.height);
    }
    const maxTop = Math.max(0, this.documentContentHeight - canvasCssHeight);
    const desiredTop = clamp(viewport.pageTop - overscan, 0, maxTop);
    if (!this.canvasAnchorInitialized) {
      this.canvasAnchorTop = desiredTop;
      this.canvasAnchorInitialized = true;
      this.canvas.style.top = `${desiredTop}px`;
      return;
    }
    const viewportTopInCanvas = viewport.pageTop - this.canvasAnchorTop;
    const viewportBottomInCanvas = viewportTopInCanvas + viewport.height;
    const safety = Math.max(18, overscan * 0.34);
    const needsReanchor = viewportTopInCanvas < safety || viewportBottomInCanvas > canvasCssHeight - safety;
    if (needsReanchor && Math.abs(desiredTop - this.canvasAnchorTop) > 0.5) {
      this.canvasAnchorTop = desiredTop;
      this.canvas.style.top = `${desiredTop}px`;
    }
  }
  resizeCanvas(viewport) {
    const cssWidth = viewport.width;
    const visibleCssHeight = viewport.height;
    const overscan = this.coarsePointer ? clamp(visibleCssHeight * 0.16, 96, 150) : 0;
    const cssHeight = this.coarsePointer ? visibleCssHeight + overscan * 2 : visibleCssHeight;
    const hardDprCap = this.coarsePointer ? 1.15 : 1.35;
    const requestedDpr = Math.min(__dai_window.devicePixelRatio || 1, this.settings.maxDpr, hardDprCap);
    const maxPixelBudget = this.coarsePointer ? 18e5 : 26e5;
    const area = cssWidth * cssHeight;
    const budgetDpr = Math.sqrt(maxPixelBudget / Math.max(1, area));
    const minDpr = this.coarsePointer ? 0.7 : 0.8;
    const dpr = Math.max(minDpr, Math.min(requestedDpr, budgetDpr));
    const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
    const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }
    if (Math.abs(this.lastCssWidth - cssWidth) > 0.25 || Math.abs(this.lastCssHeight - cssHeight) > 0.25) {
      this.canvas.style.width = `${cssWidth}px`;
      this.canvas.style.height = `${cssHeight}px`;
      this.lastCssWidth = cssWidth;
      this.lastCssHeight = cssHeight;
    }
    this.gl.viewport(0, 0, pixelWidth, pixelHeight);
    return { cssWidth, cssHeight: visibleCssHeight, canvasCssHeight: cssHeight, overscan };
  }
  updateVelocity(now, viewport) {
    const scrollY = viewport.pageTop;
    const elapsed = now - this.lastTime;
    if (!Number.isFinite(elapsed) || elapsed <= 0 || elapsed > 120 || document.hidden) {
      this.lastScrollY = scrollY;
      this.lastTime = now;
      this.velocity = 0;
      this.velocityFrameScale = 1;
      return;
    }
    this.velocityFrameScale = clamp(20 / elapsed, 0.42, 1);
    const rawPixelsPerMs = (scrollY - this.lastScrollY) / elapsed;
    const target = this.prefersReducedMotion ? 0 : clamp(rawPixelsPerMs / 1.8, -1, 1);
    if (this.coarsePointer) {
      this.velocity = target;
      this.velocityFrameScale = 1;
    } else {
      const smoothingDt = Math.min(elapsed, 50);
      const attackMs = 45;
      const releaseMs = 105;
      const smoothing = 1 - Math.exp(-smoothingDt / (Math.abs(target) > Math.abs(this.velocity) ? attackMs : releaseMs));
      this.velocity += (target - this.velocity) * smoothing;
      if (Math.abs(target) < 2e-3 && Math.abs(this.velocity) < 2e-3) {
        this.velocity = 0;
      }
    }
    this.lastScrollY = scrollY;
    this.lastTime = now;
  }
  createTexture(src, sourceType) {
    const gl = this.gl;
    const texture = gl.createTexture();
    if (!texture)
      throw new Error("Could not create WebGL texture");
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    const key = `${sourceType}:${src}`;
    const entry = { key, sourceType, src, texture, image: null, video: null, width: 1, height: 1, ready: false, failed: false, refs: 0, lastVideoTime: -1 };
    if (sourceType === "video") {
      const video = document.createElement("video");
      entry.video = video;
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = "auto";
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      if (!src.startsWith("data:") && !src.startsWith("blob:")) {
        video.crossOrigin = "anonymous";
      }
      const markVideoReady = () => {
        if (this.disposed)
          return;
        if (video.readyState < 2)
          return;
        entry.width = video.videoWidth || 1;
        entry.height = video.videoHeight || 1;
        entry.ready = entry.width > 1 && entry.height > 1;
        entry.failed = false;
        this.syncReadyFlags();
        this.wakeRenderer();
        const playPromise = video.play();
        playPromise?.catch(() => {
        });
      };
      const markVideoFailed = () => {
        entry.failed = true;
        entry.ready = false;
        this.syncReadyFlags();
        this.wakeRenderer();
      };
      video.addEventListener("loadeddata", markVideoReady);
      video.addEventListener("canplay", markVideoReady);
      video.addEventListener("error", markVideoFailed);
      video.src = src;
      video.load();
      video.play()?.catch(() => {
      });
      return entry;
    }
    const image = new Image();
    entry.image = image;
    image.decoding = "async";
    try {
      image.fetchPriority = "high";
    } catch {
    }
    if (!src.startsWith("data:") && !src.startsWith("blob:")) {
      image.crossOrigin = "anonymous";
    }
    image.onload = () => {
      if (this.disposed)
        return;
      try {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        entry.width = image.naturalWidth || image.width || 1;
        entry.height = image.naturalHeight || image.height || 1;
        entry.ready = true;
        entry.failed = false;
        this.syncReadyFlags();
        this.wakeRenderer();
      } catch (error) {
        console.warn("ViewportWarp: texture upload failed", error);
        entry.failed = true;
        entry.ready = false;
        this.syncReadyFlags();
        this.wakeRenderer();
      }
    };
    image.onerror = () => {
      entry.failed = true;
      entry.ready = false;
      this.syncReadyFlags();
      this.wakeRenderer();
    };
    image.src = src;
    return entry;
  }
  acquireTexture(src, sourceType) {
    const key = `${sourceType}:${src}`;
    let entry = this.textures.get(key);
    if (!entry) {
      entry = this.createTexture(src, sourceType);
      this.textures.set(key, entry);
    }
    entry.refs += 1;
    return entry;
  }
  releaseTexture(entry) {
    if (!entry)
      return;
    entry.refs -= 1;
    if (entry.refs <= 0) {
      if (entry.image) {
        entry.image.onload = null;
        entry.image.onerror = null;
      }
      if (entry.video) {
        entry.video.pause();
        entry.video.removeAttribute("src");
        entry.video.load();
      }
      this.gl.deleteTexture(entry.texture);
      this.textures.delete(entry.key);
    }
  }
  updateVideoTexture(entry) {
    if (entry.sourceType !== "video" || !entry.video || !entry.ready)
      return;
    const video = entry.video;
    if (video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
      return;
    }
    if (video.currentTime === entry.lastVideoTime)
      return;
    try {
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, entry.texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      entry.width = video.videoWidth || entry.width;
      entry.height = video.videoHeight || entry.height;
      entry.lastVideoTime = video.currentTime;
    } catch (error) {
      entry.failed = true;
      entry.ready = false;
      this.syncReadyFlags();
      console.warn("ViewportWarp: video texture upload failed", error);
    }
  }
  syncGpuRecords() {
    const aliveIds = new Set(store.elements.keys());
    for (const [id, gpu] of this.gpuRecords) {
      if (!aliveIds.has(id)) {
        this.releaseTexture(gpu.texture);
        this.gpuRecords.delete(id);
        this.hoverStates.delete(id);
        this.geometryCache.delete(id);
        this.appearItemStartTimes.delete(id);
      }
    }
    for (const record of store.elements.values()) {
      const isTextureSource = record.options.sourceType === "image" || record.options.sourceType === "video";
      const desiredKey = isTextureSource ? `${record.options.sourceType}:${record.options.src}` : "";
      const current = this.gpuRecords.get(record.id);
      if (!current) {
        const texture = isTextureSource && record.options.src ? this.acquireTexture(record.options.src, record.options.sourceType) : null;
        this.gpuRecords.set(record.id, { sourceKey: desiredKey, texture });
        continue;
      }
      if (current.sourceKey !== desiredKey) {
        this.releaseTexture(current.texture);
        current.sourceKey = desiredKey;
        current.texture = isTextureSource && record.options.src ? this.acquireTexture(record.options.src, record.options.sourceType) : null;
      }
    }
  }
  syncReadyFlags() {
    for (const record of store.elements.values()) {
      if (record.options.sourceType === "color") {
        markElementReady(record.id, true);
        continue;
      }
      const gpu = this.gpuRecords.get(record.id);
      markElementReady(record.id, Boolean(gpu?.texture?.ready));
    }
  }
  bindGeometry() {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.enableVertexAttribArray(this.positionLocation);
    gl.vertexAttribPointer(this.positionLocation, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
    gl.enableVertexAttribArray(this.uvLocation);
    gl.vertexAttribPointer(this.uvLocation, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
  }
  dispose() {
    if (this.disposed)
      return;
    this.disposed = true;
    cancelAnimationFrame(this.animationFrame);
    this.animationFrame = 0;
    if (this.idleTimer) {
      __dai_window.clearTimeout(this.idleTimer);
      this.idleTimer = 0;
    }
    this.mediaQuery?.removeEventListener?.("change", this.handleMotionPreference);
    if (this.desktopScrollHost && this.restoreScrollHostPosition !== null) {
      this.desktopScrollHost.style.position = this.restoreScrollHostPosition;
      this.restoreScrollHostPosition = null;
    }
    __dai_window.removeEventListener("pointermove", this.handlePointerMove);
    __dai_window.removeEventListener("pointerleave", this.handlePointerLeave);
    __dai_window.removeEventListener("blur", this.handlePointerLeave);
    __dai_window.removeEventListener("scroll", this.handleScrollActivity);
    document.removeEventListener("scroll", this.handleCapturedScrollActivity, true);
    if (this.nestedScrollResetTimer) {
      __dai_window.clearTimeout(this.nestedScrollResetTimer);
      this.nestedScrollResetTimer = 0;
    }
    __dai_window.removeEventListener("resize", this.handleViewportResize);
    __dai_window.removeEventListener("pageshow", this.handlePageShow);
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    this.visualViewport?.removeEventListener("resize", this.handleViewportResize);
    this.hoverStates.clear();
    this.appearItemStartTimes.clear();
    this.geometryCache.clear();
    for (const gpu of this.gpuRecords.values()) {
      this.releaseTexture(gpu.texture);
    }
    this.gpuRecords.clear();
    this.textures.clear();
    const gl = this.gl;
    gl.deleteBuffer(this.positionBuffer);
    gl.deleteBuffer(this.uvBuffer);
    gl.deleteBuffer(this.indexBuffer);
    gl.deleteProgram(this.program);
  }
  constructor(canvas, settings, portalHost = null) {
    _define_property(this, "canvas", void 0);
    _define_property(this, "gl", void 0);
    _define_property(this, "program", void 0);
    _define_property(this, "uniforms", void 0);
    _define_property(this, "positionBuffer", void 0);
    _define_property(this, "uvBuffer", void 0);
    _define_property(this, "indexBuffer", void 0);
    _define_property(this, "indexCount", void 0);
    _define_property(this, "positionLocation", void 0);
    _define_property(this, "uvLocation", void 0);
    _define_property(this, "settings", void 0);
    _define_property(this, "animationFrame", 0);
    _define_property(this, "idleTimer", 0);
    _define_property(this, "lastActivityTime", performance.now());
    _define_property(this, "disposed", false);
    _define_property(this, "textures", /* @__PURE__ */ new Map());
    _define_property(this, "gpuRecords", /* @__PURE__ */ new Map());
    _define_property(this, "lastScrollY", 0);
    _define_property(this, "lastTime", performance.now());
    _define_property(this, "velocity", 0);
    _define_property(this, "velocityFrameScale", 1);
    _define_property(this, "coarsePointer", false);
    _define_property(this, "geometryCache", /* @__PURE__ */ new Map());
    _define_property(this, "lastScrollActivityTime", -Infinity);
    _define_property(this, "layoutDirty", true);
    _define_property(this, "visualViewport", null);
    _define_property(this, "desktopScrollHost", null);
    _define_property(this, "restoreScrollHostPosition", null);
    _define_property(this, "lastCssWidth", 0);
    _define_property(this, "lastCssHeight", 0);
    _define_property(this, "canvasAnchorTop", 0);
    _define_property(this, "documentContentHeight", 0);
    _define_property(this, "canvasAnchorInitialized", false);
    _define_property(this, "nestedScrollActive", false);
    _define_property(this, "nestedScrollResetTimer", 0);
    _define_property(this, "prefersReducedMotion", false);
    _define_property(this, "mediaQuery", null);
    _define_property(this, "appearStartTime", null);
    _define_property(this, "appearItemStartTimes", /* @__PURE__ */ new Map());
    _define_property(this, "appearSignature", "");
    _define_property(this, "pointerX", -1e5);
    _define_property(this, "pointerY", -1e5);
    _define_property(this, "pointerActive", false);
    _define_property(this, "hoverStates", /* @__PURE__ */ new Map());
    _define_property(this, "wakeRenderer", () => {
      if (this.disposed || document.hidden)
        return;
      this.lastActivityTime = performance.now();
      if (this.idleTimer) {
        __dai_window.clearTimeout(this.idleTimer);
        this.idleTimer = 0;
      }
      if (!this.animationFrame) {
        this.animationFrame = requestAnimationFrame(this.render);
      }
    });
    _define_property(this, "handleScrollActivity", () => {
      this.lastScrollActivityTime = performance.now();
      this.wakeRenderer();
    });
    _define_property(this, "handleCapturedScrollActivity", (event) => {
      const target = event.target;
      const isRootScroll = target === document || target === document.documentElement || target === document.body;
      if (!this.coarsePointer) {
        this.layoutDirty = true;
        if (!isRootScroll) {
          this.nestedScrollActive = true;
          if (this.nestedScrollResetTimer) {
            __dai_window.clearTimeout(this.nestedScrollResetTimer);
          }
          this.nestedScrollResetTimer = __dai_window.setTimeout(() => {
            this.nestedScrollActive = false;
            this.layoutDirty = true;
            this.wakeRenderer();
          }, 180);
        }
      }
      this.lastScrollActivityTime = performance.now();
      this.wakeRenderer();
    });
    _define_property(this, "handleVisibilityChange", () => {
      if (document.hidden) {
        cancelAnimationFrame(this.animationFrame);
        this.animationFrame = 0;
        this.velocity = 0;
        this.velocityFrameScale = 1;
        return;
      }
      this.resetScrollState(performance.now());
      this.layoutDirty = true;
      this.wakeRenderer();
    });
    _define_property(this, "handlePageShow", () => {
      this.resetScrollState(performance.now());
      this.layoutDirty = true;
      this.wakeRenderer();
    });
    _define_property(this, "handleViewportResize", () => {
      this.layoutDirty = true;
      const now = performance.now();
      if (now - this.lastTime > 140)
        this.resetScrollState(now);
      this.wakeRenderer();
    });
    _define_property(this, "handleMotionPreference", (event) => {
      this.prefersReducedMotion = event.matches;
    });
    _define_property(this, "handlePointerMove", (event) => {
      if (event.pointerType === "touch") {
        this.pointerActive = false;
        return;
      }
      this.pointerX = event.clientX;
      this.pointerY = event.clientY;
      this.pointerActive = true;
      this.wakeRenderer();
    });
    _define_property(this, "handlePointerLeave", () => {
      this.pointerActive = false;
      this.pointerX = -1e5;
      this.pointerY = -1e5;
      this.wakeRenderer();
    });
    _define_property(this, "render", (now) => {
      this.animationFrame = 0;
      if (this.disposed)
        return;
      if (document.hidden) {
        this.animationFrame = 0;
        return;
      }
      const gl2 = this.gl;
      const viewport = this.getViewportSnapshot();
      const isScrolling = now - this.lastScrollActivityTime < 140;
      const { cssWidth, cssHeight, canvasCssHeight, overscan } = this.resizeCanvas(viewport);
      this.updateCanvasAnchor(viewport, canvasCssHeight, overscan, isScrolling);
      this.updateVelocity(now, viewport);
      this.syncGpuRecords();
      this.syncReadyFlags();
      gl2.clear(gl2.COLOR_BUFFER_BIT);
      gl2.useProgram(this.program);
      this.bindGeometry();
      gl2.uniform2f(this.uniforms.viewport, cssWidth, canvasCssHeight);
      gl2.uniform1f(this.uniforms.visibleViewportHeight, cssHeight);
      gl2.uniform1f(this.uniforms.viewportTopInCanvas, this.coarsePointer ? viewport.pageTop - this.canvasAnchorTop : 0);
      gl2.uniform1f(this.uniforms.zoneStart, clamp(this.settings.zoneStart, 0, 0.98));
      gl2.uniform1f(this.uniforms.curve, Math.max(0.01, this.settings.curve));
      gl2.uniform1f(this.uniforms.velocity, this.velocity * this.velocityFrameScale);
      gl2.uniform1f(this.uniforms.edgeReach, clamp(this.settings.edgeReach, 0.02, 0.49));
      gl2.uniform1f(this.uniforms.edgeFalloff, Math.max(0.05, this.settings.edgeFalloff));
      gl2.uniform1f(this.uniforms.bottomNarrowing, clamp(this.settings.bottomNarrowing, 0, 1.5));
      gl2.uniform1f(this.uniforms.bottomNarrowStart, clamp(this.settings.bottomNarrowStart, this.settings.zoneStart + 1e-3, 0.995));
      gl2.uniform1f(this.uniforms.bottomNarrowSmoothness, clamp(this.settings.bottomNarrowSmoothness, 0, 1));
      gl2.uniform1f(this.uniforms.glossEnabled, this.settings.glossEnabled ? 1 : 0);
      gl2.uniform1f(this.uniforms.glossOpacity, clamp(this.settings.glossOpacity, 0, 1));
      gl2.uniform1f(this.uniforms.glossStart, clamp(this.settings.glossStart, 0, 0.98));
      gl2.uniform1f(this.uniforms.glossWidth, Math.max(0.05, this.settings.glossWidth));
      gl2.uniform1f(this.uniforms.glossSoftness, Math.max(0.01, this.settings.glossSoftness));
      gl2.uniform1f(this.uniforms.glossTilt, clamp(this.settings.glossTilt, -1, 1));
      gl2.uniform1i(this.uniforms.texture, 0);
      const records = Array.from(store.elements.values()).filter((record) => record.options.enabled && record.node.isConnected).sort(compareDomOrder);
      const appearRecords = records.filter((record) => record.options.appear);
      const visibleAppearIds = /* @__PURE__ */ new Set();
      if (this.settings.appearEnabled && appearRecords.length > 0) {
        const marginY = viewport.height * 0.25;
        const marginX = viewport.width * 0.2;
        for (const record of appearRecords) {
          const clientRect = record.node.getBoundingClientRect();
          const left = clientRect.left - viewport.offsetLeft;
          const top = clientRect.top - viewport.offsetTop;
          const right = left + clientRect.width;
          const bottom = top + clientRect.height;
          if (bottom >= -marginY && top <= viewport.height + marginY && right >= -marginX && left <= viewport.width + marginX) {
            visibleAppearIds.add(record.id);
          }
        }
        if (this.appearStartTime === null) {
          const firstVisibleReady = appearRecords.some((record) => visibleAppearIds.has(record.id) && record.ready);
          if (firstVisibleReady) {
            this.appearStartTime = now;
          }
        }
        if (this.appearStartTime !== null) {
          const joinWindowMs = 120;
          const globalAge = now - this.appearStartTime;
          for (const record of appearRecords) {
            if (!record.ready || this.appearItemStartTimes.has(record.id)) {
              continue;
            }
            const isVisible = visibleAppearIds.has(record.id);
            const itemStart = isVisible && globalAge > joinWindowMs ? now : this.appearStartTime;
            this.appearItemStartTimes.set(record.id, itemStart);
          }
        }
      } else {
        this.appearStartTime = null;
        this.appearItemStartTimes.clear();
      }
      const getAppearProgress = (record) => {
        if (!this.settings.appearEnabled || !record.options.appear)
          return 1;
        if (!record.ready || this.appearStartTime === null)
          return 0;
        const startTime = this.appearItemStartTimes.get(record.id) ?? this.appearStartTime;
        const delayMs = Math.max(0, this.settings.appearDelay) * 1e3;
        const durationMs = Math.max(1e-3, this.settings.appearDuration) * 1e3;
        const elapsed = now - startTime - delayMs;
        const linearProgress = clamp(elapsed / durationMs, 0, 1);
        return applyAppearEase(linearProgress, this.settings.appearEase, { x1: this.settings.customEaseX1, y1: this.settings.customEaseY1, x2: this.settings.customEaseX2, y2: this.settings.customEaseY2 });
      };
      let anyAppearAnimating = false;
      let needsContinuousVideo = false;
      for (const record of records) {
        const rect = this.getGeometry(record, viewport, now, isScrolling);
        const rectLeft = rect.left;
        const rectTop = rect.top;
        const rectRight = rectLeft + rect.width;
        const rectBottom = rectTop + rect.height;
        const documentBottom = rect.documentTop + rect.height;
        const canvasDocumentBottom = this.canvasAnchorTop + canvasCssHeight;
        const outsideVerticalRange = !this.coarsePointer ? rectBottom < -160 || rectTop > cssHeight + 160 : documentBottom < this.canvasAnchorTop - 120 || rect.documentTop > canvasDocumentBottom + 120;
        if (rect.width <= 0 || rect.height <= 0 || outsideVerticalRange || rectRight < -200 || rectLeft > cssWidth + 200) {
          continue;
        }
        const options = record.options;
        const localDistortion = Math.max(0, options.distortion);
        const reveal = getAppearProgress(record);
        if (this.settings.appearEnabled && options.appear && record.ready && reveal < 0.999) {
          anyAppearAnimating = true;
        }
        const revealOffsetY = this.settings.appearEnabled && options.appear && !this.prefersReducedMotion ? (1 - reveal) * this.settings.appearDistance : 0;
        gl2.uniform4f(this.uniforms.rect, !this.coarsePointer ? rect.left : rect.documentLeft - viewport.pageLeft, !this.coarsePointer ? rect.top + revealOffsetY : rect.documentTop - this.canvasAnchorTop + revealOffsetY, rect.width, rect.height);
        gl2.uniform1f(this.uniforms.strength, this.settings.strength * localDistortion);
        gl2.uniform1f(this.uniforms.scrollBoost, this.settings.scrollBoost * localDistortion);
        gl2.uniform1f(this.uniforms.scrollLag, (this.coarsePointer ? 0 : this.settings.scrollLag) * localDistortion);
        gl2.uniform1f(this.uniforms.verticalBend, this.settings.verticalBend * localDistortion);
        gl2.uniform2f(this.uniforms.boxSize, rect.width, rect.height);
        gl2.uniform2f(this.uniforms.position, clamp(options.positionX, 0, 1), clamp(options.positionY, 0, 1));
        gl2.uniform1f(this.uniforms.radius, Math.max(0, options.radius));
        gl2.uniform1f(this.uniforms.opacity, clamp(options.opacity, 0, 1) * reveal);
        const canHoverZoom = this.settings.hoverZoomEnabled && options.hoverZoom === true && !this.prefersReducedMotion && (options.sourceType === "image" || options.sourceType === "video");
        const pointerX = this.pointerX - viewport.offsetLeft;
        const pointerY = this.pointerY - viewport.offsetTop;
        const isHovered = canHoverZoom && this.pointerActive && pointerX >= rectLeft && pointerX <= rectRight && pointerY >= rectTop && pointerY <= rectBottom;
        const hoverProgress = this.getHoverProgress(record.id, Boolean(isHovered), now);
        const hoverScale = 1 + clamp(this.settings.hoverZoomAmount, 0, 0.5) * hoverProgress;
        gl2.uniform1f(this.uniforms.hoverScale, hoverScale);
        gl2.uniform2f(this.uniforms.hoverOrigin, clamp(this.settings.hoverOriginX, 0, 1), clamp(this.settings.hoverOriginY, 0, 1));
        gl2.uniform1f(this.uniforms.fit, options.fit === "cover" ? 0 : options.fit === "contain" ? 1 : 2);
        if (options.sourceType === "image" || options.sourceType === "video") {
          const gpu = this.gpuRecords.get(record.id);
          const texture = gpu?.texture;
          if (!texture?.ready)
            continue;
          if (texture.sourceType === "video") {
            needsContinuousVideo = true;
            this.updateVideoTexture(texture);
            if (!texture.ready)
              continue;
          }
          gl2.activeTexture(gl2.TEXTURE0);
          gl2.bindTexture(gl2.TEXTURE_2D, texture.texture);
          gl2.uniform1f(this.uniforms.useTexture, 1);
          gl2.uniform2f(this.uniforms.imageSize, texture.width, texture.height);
          gl2.uniform4f(this.uniforms.color, 1, 1, 1, 1);
        } else {
          const [r, g, b, a] = parseCssColor(options.color);
          gl2.uniform1f(this.uniforms.useTexture, 0);
          gl2.uniform2f(this.uniforms.imageSize, 1, 1);
          gl2.uniform4f(this.uniforms.color, r, g, b, a);
        }
        gl2.drawElements(gl2.TRIANGLES, this.indexCount, gl2.UNSIGNED_SHORT, 0);
      }
      if (!isScrolling)
        this.layoutDirty = false;
      const hoverAnimating = Array.from(this.hoverStates.values()).some((state) => Math.abs(state.value - state.to) > 1e-3);
      const appearAnimating = this.settings.appearEnabled && appearRecords.length > 0 && anyAppearAnimating;
      const recentlyActive = now - this.lastActivityTime < 240;
      const needsFastFrames = recentlyActive || Math.abs(this.velocity) > 2e-3 || needsContinuousVideo || hoverAnimating || appearAnimating;
      if (needsFastFrames) {
        this.animationFrame = requestAnimationFrame(this.render);
      } else {
        this.idleTimer = __dai_window.setTimeout(() => {
          this.idleTimer = 0;
          if (!this.disposed && !document.hidden && !this.animationFrame) {
            this.animationFrame = requestAnimationFrame(this.render);
          }
        }, 160);
      }
    });
    this.canvas = canvas;
    this.settings = settings;
    this.appearSignature = this.getAppearSignature(settings);
    this.coarsePointer = Boolean(__dai_window.matchMedia?.("(pointer: coarse)")?.matches);
    this.visualViewport = __dai_window.visualViewport ?? null;
    if (!this.coarsePointer && portalHost && portalHost !== document.body && portalHost !== document.documentElement) {
      this.desktopScrollHost = portalHost;
      if (__dai_window.getComputedStyle(portalHost).position === "static") {
        this.restoreScrollHostPosition = portalHost.style.position;
        portalHost.style.position = "relative";
      }
    }
    const gl = canvas.getContext("webgl", { alpha: true, antialias: !this.coarsePointer, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" });
    if (!gl)
      throw new Error("WebGL is not available in this browser");
    this.gl = gl;
    this.program = createProgram(gl);
    this.positionLocation = gl.getAttribLocation(this.program, "aPosition");
    this.uvLocation = gl.getAttribLocation(this.program, "aUv");
    this.uniforms = { viewport: requireUniform(gl, this.program, "uViewport"), visibleViewportHeight: requireUniform(gl, this.program, "uVisibleViewportHeight"), viewportTopInCanvas: requireUniform(gl, this.program, "uViewportTopInCanvas"), rect: requireUniform(gl, this.program, "uRect"), strength: requireUniform(gl, this.program, "uStrength"), zoneStart: requireUniform(gl, this.program, "uZoneStart"), curve: requireUniform(gl, this.program, "uCurve"), velocity: requireUniform(gl, this.program, "uVelocity"), scrollBoost: requireUniform(gl, this.program, "uScrollBoost"), scrollLag: requireUniform(gl, this.program, "uScrollLag"), verticalBend: requireUniform(gl, this.program, "uVerticalBend"), edgeReach: requireUniform(gl, this.program, "uEdgeReach"), edgeFalloff: requireUniform(gl, this.program, "uEdgeFalloff"), bottomNarrowing: requireUniform(gl, this.program, "uBottomNarrowing"), bottomNarrowStart: requireUniform(gl, this.program, "uBottomNarrowStart"), bottomNarrowSmoothness: requireUniform(gl, this.program, "uBottomNarrowSmoothness"), glossEnabled: requireUniform(gl, this.program, "uGlossEnabled"), glossOpacity: requireUniform(gl, this.program, "uGlossOpacity"), glossStart: requireUniform(gl, this.program, "uGlossStart"), glossWidth: requireUniform(gl, this.program, "uGlossWidth"), glossSoftness: requireUniform(gl, this.program, "uGlossSoftness"), glossTilt: requireUniform(gl, this.program, "uGlossTilt"), hoverScale: requireUniform(gl, this.program, "uHoverScale"), hoverOrigin: requireUniform(gl, this.program, "uHoverOrigin"), texture: requireUniform(gl, this.program, "uTexture"), useTexture: requireUniform(gl, this.program, "uUseTexture"), color: requireUniform(gl, this.program, "uColor"), imageSize: requireUniform(gl, this.program, "uImageSize"), boxSize: requireUniform(gl, this.program, "uBoxSize"), fit: requireUniform(gl, this.program, "uFit"), position: requireUniform(gl, this.program, "uPosition"), radius: requireUniform(gl, this.program, "uRadius"), opacity: requireUniform(gl, this.program, "uOpacity") };
    const grid = createGrid(12, this.coarsePointer ? 48 : 60);
    const positionBuffer = gl.createBuffer();
    const uvBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    if (!positionBuffer || !uvBuffer || !indexBuffer) {
      throw new Error("Could not create WebGL buffers");
    }
    this.positionBuffer = positionBuffer;
    this.uvBuffer = uvBuffer;
    this.indexBuffer = indexBuffer;
    this.indexCount = grid.indices.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, grid.positions, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, grid.uvs, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, grid.indices, gl.STATIC_DRAW);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    this.resetScrollState(performance.now());
    this.mediaQuery = __dai_window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;
    this.prefersReducedMotion = Boolean(this.mediaQuery?.matches);
    this.mediaQuery?.addEventListener?.("change", this.handleMotionPreference);
    __dai_window.addEventListener("pointermove", this.handlePointerMove, { passive: true });
    __dai_window.addEventListener("pointerleave", this.handlePointerLeave);
    __dai_window.addEventListener("blur", this.handlePointerLeave);
    __dai_window.addEventListener("scroll", this.handleScrollActivity, { passive: true });
    document.addEventListener("scroll", this.handleCapturedScrollActivity, { passive: true, capture: true });
    __dai_window.addEventListener("resize", this.handleViewportResize, { passive: true });
    __dai_window.addEventListener("pageshow", this.handlePageShow);
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    this.visualViewport?.addEventListener("resize", this.handleViewportResize, { passive: true });
    this.wakeRenderer();
  }
};
var PHONE_BREAKPOINT_MAX = 809;
var TABLET_BREAKPOINT_MAX = 1199;
function getViewportBreakpoint(width) {
  if (width <= PHONE_BREAKPOINT_MAX)
    return "phone";
  if (width <= TABLET_BREAKPOINT_MAX)
    return "tablet";
  return "desktop";
}
function isDistortionEnabledAtWidth(width, tabletEnabled, phoneEnabled) {
  const breakpoint = getViewportBreakpoint(width);
  if (breakpoint === "phone")
    return phoneEnabled;
  if (breakpoint === "tablet")
    return tabletEnabled;
  return true;
}
function ViewportDistortion(props) {
  const isStaticRenderer = useIsStaticRenderer();
  const [viewportWidth, setViewportWidth] = React.useState(() => {
    if (typeof __dai_window === "undefined")
      return 1200;
    return __dai_window.visualViewport?.width || __dai_window.innerWidth;
  });
  const effectEnabled = isDistortionEnabledAtWidth(viewportWidth, props.tabletEnabled, props.phoneEnabled);
  React.useEffect(() => {
    if (typeof __dai_window === "undefined" || isStaticRenderer)
      return;
    const updateViewportWidth = () => {
      setViewportWidth(__dai_window.visualViewport?.width || __dai_window.innerWidth);
    };
    updateViewportWidth();
    __dai_window.addEventListener("resize", updateViewportWidth, { passive: true });
    __dai_window.visualViewport?.addEventListener("resize", updateViewportWidth, { passive: true });
    return () => {
      __dai_window.removeEventListener("resize", updateViewportWidth);
      __dai_window.visualViewport?.removeEventListener("resize", updateViewportWidth);
    };
  }, [isStaticRenderer]);
  const canvasRef = React.useRef(null);
  const ownerRef = React.useRef(Symbol("ViewportWarpCanvas"));
  const engineRef = React.useRef(null);
  const [portalTarget, setPortalTarget] = React.useState(null);
  const settings = React.useMemo(() => ({ strength: props.strength, zoneStart: props.zoneStart, curve: props.curve, scrollBoost: props.scrollBoost, scrollLag: props.scrollLag, verticalBend: props.verticalBend, edgeReach: props.edgeReach, edgeFalloff: props.edgeFalloff, bottomNarrowing: props.bottomNarrowing, bottomNarrowStart: props.bottomNarrowStart, bottomNarrowSmoothness: props.bottomNarrowSmoothness, glossEnabled: props.glossEnabled, glossOpacity: props.glossOpacity, glossStart: props.glossStart, glossWidth: props.glossWidth, glossSoftness: props.glossSoftness, glossTilt: props.glossTilt, hoverZoomEnabled: props.hoverZoomEnabled, hoverZoomAmount: props.hoverZoomAmount, hoverZoomIn: props.hoverZoomIn, hoverZoomOut: props.hoverZoomOut, hoverZoomEase: props.hoverZoomEase, hoverCustomEase: parseCubicBezierField(props.hoverCustomEase), hoverOriginX: props.hoverOriginX, hoverOriginY: props.hoverOriginY, appearEnabled: props.appearEnabled, appearDistance: props.appearDistance, appearDuration: props.appearDuration, appearDelay: props.appearDelay, appearEase: props.appearEase, customEaseX1: props.customEaseX1, customEaseY1: props.customEaseY1, customEaseX2: props.customEaseX2, customEaseY2: props.customEaseY2, maxDpr: props.maxDpr }), [props.strength, props.zoneStart, props.curve, props.scrollBoost, props.scrollLag, props.verticalBend, props.edgeReach, props.edgeFalloff, props.bottomNarrowing, props.bottomNarrowStart, props.bottomNarrowSmoothness, props.glossEnabled, props.glossOpacity, props.glossStart, props.glossWidth, props.glossSoftness, props.glossTilt, props.hoverZoomEnabled, props.hoverZoomAmount, props.hoverZoomIn, props.hoverZoomOut, props.hoverZoomEase, props.hoverCustomEase, props.hoverOriginX, props.hoverOriginY, props.appearEnabled, props.appearDistance, props.appearDuration, props.appearDelay, props.appearEase, props.customEaseX1, props.customEaseY1, props.customEaseX2, props.customEaseY2, props.maxDpr]);
  React.useEffect(() => {
    if (typeof document === "undefined" || isStaticRenderer)
      return;
    if (!effectEnabled) {
      setPortalTarget(null);
      setCanvasReady(false);
      return;
    }
    const coarsePointer = Boolean(__dai_window.matchMedia?.("(pointer: coarse)")?.matches);
    const resolvePortalTarget = () => {
      const nextTarget = coarsePointer ? document.body : findDesktopScrollHost() || document.body;
      setPortalTarget((current) => current === nextTarget ? current : nextTarget);
    };
    resolvePortalTarget();
    store.listeners.add(resolvePortalTarget);
    document.addEventListener("scroll", resolvePortalTarget, true);
    __dai_window.addEventListener("resize", resolvePortalTarget, { passive: true });
    const timer = __dai_window.setTimeout(resolvePortalTarget, 250);
    return () => {
      __dai_window.clearTimeout(timer);
      store.listeners.delete(resolvePortalTarget);
      document.removeEventListener("scroll", resolvePortalTarget, true);
      __dai_window.removeEventListener("resize", resolvePortalTarget);
    };
  }, [isStaticRenderer, effectEnabled]);
  React.useLayoutEffect(() => {
    if (isStaticRenderer)
      return;
    setGlobalEffectEnabled(effectEnabled);
    if (!effectEnabled) {
      setAppearEnabled(false);
      setCanvasReady(false);
      return () => {
        setGlobalEffectEnabled(false);
        setAppearEnabled(false);
        setCanvasReady(false);
      };
    }
    setAppearEnabled(props.appearEnabled);
    return () => {
      setGlobalEffectEnabled(false);
      setAppearEnabled(false);
      setCanvasReady(false);
    };
  }, [isStaticRenderer, effectEnabled, props.appearEnabled]);
  React.useEffect(() => {
    if (isStaticRenderer || !effectEnabled || !portalTarget)
      return;
    const canvas2 = canvasRef.current;
    if (!canvas2)
      return;
    const owner = ownerRef.current;
    if (store.owner && store.owner !== owner) {
      console.warn("ViewportWarp: more than one Viewport Distortion component was found. Keep only one global instance.");
      return;
    }
    store.owner = owner;
    try {
      const engine = new ViewportWarpEngine(canvas2, settings, portalTarget);
      engineRef.current = engine;
      setCanvasReady(true);
    } catch (error) {
      console.warn("ViewportWarp: WebGL initialization failed", error);
      setCanvasReady(false);
    }
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
      if (store.owner === owner) {
        store.owner = null;
        setCanvasReady(false);
      }
    };
  }, [isStaticRenderer, effectEnabled, portalTarget]);
  React.useEffect(() => {
    if (!effectEnabled)
      return;
    engineRef.current?.updateSettings(settings);
  }, [effectEnabled, settings]);
  if (isStaticRenderer) {
    return /* @__PURE__ */ _jsx("div", { style: { ...props.style, width: "100%", height: "100%", minWidth: 1, minHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", border: "1px dashed rgba(0,0,0,.25)", borderRadius: 6, fontSize: 10, fontFamily: "monospace", color: "rgba(0,0,0,.55)", overflow: "hidden" }, children: "WEBGL" });
  }
  const canvas = /* @__PURE__ */ _jsx("canvas", { ref: canvasRef, "aria-hidden": "true", style: {
    // Always absolute on both mobile and desktop.
    // iOS stays in document.body. Desktop Framer Preview can portal
    // this same absolute canvas into its actual scroll surface.
    position: "absolute",
    top: 0,
    left: 0,
    right: "auto",
    bottom: "auto",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: props.zIndex,
    background: "transparent",
    transformOrigin: "0 0",
    backfaceVisibility: "hidden",
    willChange: "contents",
    contain: "strict"
  } });
  return /* @__PURE__ */ _jsxs(_Fragment, { children: [/* @__PURE__ */ _jsx("div", { style: { ...props.style, width: "100%", height: "100%" } }), effectEnabled && portalTarget ? /* @__PURE__ */ createPortal(canvas, portalTarget) : null] });
}
ViewportDistortion.displayName = "Viewport Distortion";
var viewportDistortionDefaultProps = { strength: 0.09, zoneStart: 0.66, curve: 1.7, scrollBoost: 0.055, scrollLag: 14, verticalBend: 8, edgeReach: 0.24, edgeFalloff: 1.45, bottomNarrowing: 0.22, bottomNarrowStart: 0.88, bottomNarrowSmoothness: 0.7, glossEnabled: false, glossOpacity: 0.16, glossStart: 0.64, glossWidth: 0.24, glossSoftness: 0.1, glossTilt: 0.18, hoverZoomEnabled: false, hoverZoomAmount: 0.06, hoverZoomIn: 0.45, hoverZoomOut: 0.55, hoverZoomEase: "easeOut", hoverCustomEase: "cubic-bezier(0.22, 1, 0.36, 1)", hoverOriginX: 0.5, hoverOriginY: 0.5, appearEnabled: false, appearDistance: 40, appearDuration: 0.8, appearDelay: 0.1, appearEase: "easeOut", customEaseX1: 0.22, customEaseY1: 1, customEaseX2: 0.36, customEaseY2: 1, maxDpr: 1.35, tabletEnabled: true, phoneEnabled: true, zIndex: 100, creatorLink: "https://framer.link/CxdtHWB" };
ViewportDistortion.defaultProps = viewportDistortionDefaultProps;
addPropertyControls(ViewportDistortion, { strength: { type: ControlType.Number, title: "Strength", defaultValue: 0.09, min: 0, max: 0.35, step: 5e-3 }, zoneStart: { type: ControlType.Number, title: "Zone Start", defaultValue: 0.66, min: 0.35, max: 0.95, step: 0.01 }, curve: { type: ControlType.Number, title: "Falloff", defaultValue: 1.7, min: 0.25, max: 4, step: 0.05 }, scrollBoost: { type: ControlType.Number, title: "Scroll Boost", defaultValue: 0.055, min: 0, max: 0.3, step: 5e-3 }, scrollLag: { type: ControlType.Number, title: "Scroll Lag", defaultValue: 14, min: -80, max: 80, step: 1, unit: "px" }, verticalBend: { type: ControlType.Number, title: "Edge Bend", defaultValue: 8, min: -80, max: 80, step: 1, unit: "px" }, edgeReach: { type: ControlType.Number, title: "Edge Reach", defaultValue: 0.24, min: 0.05, max: 0.48, step: 0.01, description: "Width of the distortion zone from each viewport edge. 0.24 = outer 24% on each side." }, edgeFalloff: { type: ControlType.Number, title: "Edge Falloff", defaultValue: 1.45, min: 0.25, max: 4, step: 0.05, description: "Shapes how softly the distortion fades to zero toward the center." }, bottomNarrowing: { type: ControlType.Number, title: "Bottom Narrow", defaultValue: 0.22, min: 0, max: 1.5, step: 0.01, description: "Global bottom taper of the whole distortion curve. 1 returns the expansion to neutral at the viewport bottom; values above 1 pinch inward." }, bottomNarrowStart: { type: ControlType.Number, title: "Narrow Start", defaultValue: 0.88, min: 0.5, max: 0.99, step: 0.01, description: "Viewport height where the shared distortion curve starts tapering back inward." }, bottomNarrowSmoothness: { type: ControlType.Number, title: "Narrow Smooth", defaultValue: 0.7, min: 0, max: 1, step: 0.01, description: "Rounds the transition from expansion into narrowing. Higher values create a broader, smoother turn." }, glossEnabled: { type: ControlType.Boolean, title: "Gloss", defaultValue: false, enabledTitle: "On", disabledTitle: "Off" }, glossOpacity: { type: ControlType.Number, title: "Gloss Opacity", defaultValue: 0.16, min: 0, max: 0.8, step: 0.01, hidden: (props) => !props.glossEnabled }, glossStart: { type: ControlType.Number, title: "Gloss Start", defaultValue: 0.64, min: 0.4, max: 0.98, step: 0.01, hidden: (props) => !props.glossEnabled, description: "Viewport height where the broad bend lighting begins." }, glossWidth: { type: ControlType.Number, title: "Gloss Height", defaultValue: 0.24, min: 0.05, max: 0.55, step: 0.01, hidden: (props) => !props.glossEnabled }, glossSoftness: { type: ControlType.Number, title: "Gloss Soft", defaultValue: 0.1, min: 0.01, max: 0.25, step: 0.01, hidden: (props) => !props.glossEnabled }, glossTilt: { type: ControlType.Number, title: "Gloss Tilt", defaultValue: 0.18, min: -1, max: 1, step: 0.01, hidden: (props) => !props.glossEnabled, description: "Adds a subtle diagonal bias so the bend lighting feels more natural." }, hoverZoomEnabled: { type: ControlType.Boolean, title: "Hover Zoom", defaultValue: false, enabledTitle: "On", disabledTitle: "Off", description: "Global hover zoom settings. Each Viewport Image must also have Hover Zoom set to Include." }, hoverZoomAmount: { type: ControlType.Number, title: "Zoom Amount", defaultValue: 0.06, min: 0, max: 0.25, step: 5e-3, hidden: (props) => !props.hoverZoomEnabled, description: "0.06 = scale 1.06. The Viewport Image frame stays fixed." }, hoverZoomIn: { type: ControlType.Number, title: "Zoom In", defaultValue: 0.45, min: 0.05, max: 2, step: 0.05, unit: "s", hidden: (props) => !props.hoverZoomEnabled }, hoverZoomOut: { type: ControlType.Number, title: "Zoom Out", defaultValue: 0.55, min: 0.05, max: 2, step: 0.05, unit: "s", hidden: (props) => !props.hoverZoomEnabled }, hoverZoomEase: { type: ControlType.Enum, title: "Zoom Ease", options: ["easeOut", "easeInOut", "linear", "custom"], optionTitles: ["Ease Out", "Ease In Out", "Linear", "Custom"], defaultValue: "easeOut", hidden: (props) => !props.hoverZoomEnabled }, hoverCustomEase: { type: ControlType.String, title: "Custom Ease", defaultValue: "cubic-bezier(0.22, 1, 0.36, 1)", placeholder: "cubic-bezier(0.22, 1, 0.36, 1)", hidden: (props) => !props.hoverZoomEnabled || props.hoverZoomEase !== "custom", description: "Enter one CSS cubic-bezier value, e.g. cubic-bezier(0.16, 1, 0.3, 1). You can also enter: 0.16, 1, 0.3, 1" }, hoverOriginX: { type: ControlType.Number, title: "Origin X", defaultValue: 0.5, min: 0, max: 1, step: 0.01, hidden: (props) => !props.hoverZoomEnabled }, hoverOriginY: { type: ControlType.Number, title: "Origin Y", defaultValue: 0.5, min: 0, max: 1, step: 0.01, hidden: (props) => !props.hoverZoomEnabled }, appearEnabled: { type: ControlType.Boolean, title: "Appear", defaultValue: false, enabledTitle: "On", disabledTitle: "Off" }, appearDistance: { type: ControlType.Number, title: "From Y", defaultValue: 40, min: -200, max: 200, step: 1, unit: "px", hidden: (props) => !props.appearEnabled }, appearDuration: { type: ControlType.Number, title: "Duration", defaultValue: 0.8, min: 0.05, max: 5, step: 0.05, unit: "s", hidden: (props) => !props.appearEnabled }, appearDelay: { type: ControlType.Number, title: "Delay", defaultValue: 0.1, min: 0, max: 5, step: 0.05, unit: "s", hidden: (props) => !props.appearEnabled }, appearEase: { type: ControlType.Enum, title: "Ease", options: ["easeOut", "easeInOut", "easeIn", "linear", "custom"], optionTitles: ["Ease Out", "Ease In Out", "Ease In", "Linear", "Custom"], defaultValue: "easeOut", hidden: (props) => !props.appearEnabled }, customEaseX1: { type: ControlType.Number, title: "Bezier X1", defaultValue: 0.22, min: 0, max: 1, step: 0.01, hidden: (props) => !props.appearEnabled || props.appearEase !== "custom" }, customEaseY1: { type: ControlType.Number, title: "Bezier Y1", defaultValue: 1, min: -2, max: 3, step: 0.01, hidden: (props) => !props.appearEnabled || props.appearEase !== "custom" }, customEaseX2: { type: ControlType.Number, title: "Bezier X2", defaultValue: 0.36, min: 0, max: 1, step: 0.01, hidden: (props) => !props.appearEnabled || props.appearEase !== "custom" }, customEaseY2: { type: ControlType.Number, title: "Bezier Y2", defaultValue: 1, min: -2, max: 3, step: 0.01, hidden: (props) => !props.appearEnabled || props.appearEase !== "custom", description: "CSS-style cubic-bezier(x1, y1, x2, y2). X values stay between 0 and 1; Y can overshoot." }, maxDpr: { type: ControlType.Number, title: "Max DPR", defaultValue: 1.35, min: 0.8, max: 1.35, step: 0.05, description: "Performance-safe render scale for the fullscreen WebGL canvas." }, tabletEnabled: { type: ControlType.Boolean, title: "Tablet Effect", defaultValue: true, enabledTitle: "On", disabledTitle: "Off", description: "Enable or disable Viewport Distortion on Tablet viewports (810\u20131199px)." }, phoneEnabled: { type: ControlType.Boolean, title: "Phone Effect", defaultValue: true, enabledTitle: "On", disabledTitle: "Off", description: "Enable or disable Viewport Distortion on Phone viewports (0\u2013809px)." }, zIndex: { type: ControlType.Number, title: "Canvas Z", defaultValue: 100, min: -10, max: 9999, step: 1, displayStepper: true }, creatorLink: { type: ControlType.Link, title: "Creator", defaultValue: "https://framer.link/CxdtHWB", description: "Made by [Bestlooker](https://framer.link/CxdtHWB)" } });
var __FramerMetadata__ = { "exports": { "ViewportDistortion": { "type": "reactComponent", "name": "ViewportDistortion", "slots": [], "annotations": { "framerDisableUnlink": "* @framerSupportedLayoutWidth fixed", "framerSupportedLayoutHeight": "fixed", "framerContractVersion": "1", "framerIntrinsicHeight": "40", "framerIntrinsicWidth": "80" } }, "__FramerMetadata__": { "type": "variable" } } };
export {
  ViewportDistortion,
  __FramerMetadata__
};
