var __dai_window=typeof window!=="undefined"?window:undefined;var __dai_navigator=typeof __dai_window!=="undefined"?navigator:undefined;

// http-url:https://framerusercontent.com/modules/rL97FYGGGt1Z1MtwZ9hu/OWTiOYFaO8gkIvlD09WS/ViewportImage.js#ViewportImage
import { jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
import { addPropertyControls, ControlType, useIsStaticRenderer } from "./_framer-runtime.js";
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
function subscribeStore(listener) {
  store.listeners.add(listener);
  return () => store.listeners.delete(listener);
}
function registerElement(id, node, options) {
  node.style.setProperty("--bestlooker-vd-force-fallback", store.effectEnabled === false ? "1" : "0");
  const current = store.elements.get(id);
  if (current) {
    const sourceChanged = current.options.sourceType !== options.sourceType || current.options.src !== options.src;
    current.node = node;
    current.options = options;
    if (sourceChanged) {
      current.ready = options.sourceType === "color";
    }
  } else {
    store.elements.set(id, { id, node, options, sequence: store.sequence++, ready: options.sourceType === "color" });
  }
  emitStoreChange();
}
function unregisterElement(id) {
  if (store.elements.delete(id))
    emitStoreChange();
}
function canHideDomFallback(id) {
  const record = store.elements.get(id);
  if (!record || !record.options.enabled)
    return false;
  if (store.effectEnabled === false)
    return false;
  if (store.appearEnabled && record.options.appear)
    return true;
  return Boolean(store.canvasReady && record.ready);
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function makeId() {
  return `viewport-warp-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
}
function ViewportImage(props) {
  const isStaticRenderer = useIsStaticRenderer();
  const rootRef = React.useRef(null);
  const idRef = React.useRef(makeId());
  const getFallbackSnapshot = React.useCallback(() => canHideDomFallback(idRef.current), []);
  const hideFallback = React.useSyncExternalStore(subscribeStore, getFallbackSnapshot, () => false);
  const src = props.sourceType === "video" ? props.videoFile || "" : props.image?.src || "";
  const options = React.useMemo(() => ({ enabled: props.enabled, sourceType: props.sourceType, src, color: props.color, fit: props.fit, positionX: props.positionX, positionY: props.positionY, radius: props.radius, opacity: props.opacity, distortion: props.distortion, renderOrder: props.renderOrder, appear: props.appear, hoverZoom: props.hoverZoom }), [props.enabled, props.sourceType, src, props.color, props.fit, props.positionX, props.positionY, props.radius, props.opacity, props.distortion, props.renderOrder, props.appear, props.hoverZoom]);
  React.useLayoutEffect(() => {
    if (isStaticRenderer)
      return;
    const node = rootRef.current;
    if (!node)
      return;
    const id = idRef.current;
    registerElement(id, node, options);
    return () => unregisterElement(id);
  }, [isStaticRenderer]);
  React.useLayoutEffect(() => {
    if (isStaticRenderer)
      return;
    const node = rootRef.current;
    if (!node)
      return;
    registerElement(idRef.current, node, options);
  }, [isStaticRenderer, options]);
  const objectPosition = `${clamp(props.positionX, 0, 1) * 100}% ${clamp(props.positionY, 0, 1) * 100}%`;
  const forceHideAppearFallback = !isStaticRenderer && props.appear && store.effectEnabled !== false;
  const fallbackOpacity = forceHideAppearFallback || hideFallback ? 0 : clamp(props.opacity, 0, 1);
  const normalOpacity = clamp(props.opacity, 0, 1);
  const fallbackCssOpacity = `calc(
        var(--bestlooker-vd-force-fallback, 0) * ${normalOpacity} +
        (1 - var(--bestlooker-vd-force-fallback, 0)) * ${fallbackOpacity}
    )`;
  const fallbackTransition = props.appear ? "none" : "opacity 80ms linear";
  const effectiveAlt = props.alt ?? props.image?.alt ?? "";
  return /* @__PURE__ */ _jsx("div", { ref: rootRef, style: { ...props.style, width: "100%", height: "100%", position: "relative", overflow: "hidden", borderRadius: props.radius, background: "transparent" }, children: props.sourceType === "image" && src ? /* @__PURE__ */ _jsx("img", { src, srcSet: props.image?.srcSet, alt: effectiveAlt, draggable: false, style: { display: "block", width: "100%", height: "100%", objectFit: props.fit, objectPosition, opacity: fallbackCssOpacity, transition: fallbackTransition, userSelect: "none" } }) : props.sourceType === "video" && src ? /* @__PURE__ */ _jsx("video", { src, autoPlay: true, muted: true, loop: true, playsInline: true, preload: "auto", "aria-hidden": "true", style: { display: "block", width: "100%", height: "100%", objectFit: props.fit, objectPosition, opacity: fallbackCssOpacity, transition: fallbackTransition, userSelect: "none", pointerEvents: "none" } }) : /* @__PURE__ */ _jsx("div", { "aria-hidden": "true", style: { position: "absolute", inset: 0, background: props.color, opacity: fallbackCssOpacity, transition: fallbackTransition } }) });
}
ViewportImage.displayName = "Viewport Image";
var viewportImageDefaultProps = { sourceType: "image", videoFile: "", color: "#E60023", fit: "cover", positionX: 0.5, positionY: 0.5, radius: 8, opacity: 1, distortion: 1, renderOrder: 0, enabled: true, appear: false, hoverZoom: false, creatorLink: "https://framer.link/CxdtHWB" };
ViewportImage.defaultProps = viewportImageDefaultProps;
addPropertyControls(ViewportImage, { enabled: { type: ControlType.Boolean, title: "Enabled", defaultValue: true }, appear: { type: ControlType.Boolean, title: "Appear", defaultValue: false, enabledTitle: "Include", disabledTitle: "Ignore", description: "Include this item in the global Viewport Distortion Appear animation." }, hoverZoom: { type: ControlType.Boolean, title: "Hover Zoom", defaultValue: false, enabledTitle: "Include", disabledTitle: "Ignore", hidden: (props) => props.sourceType === "color", description: "Include this item in the global Viewport Distortion hover zoom effect." }, sourceType: { type: ControlType.Enum, title: "Source", options: ["image", "video", "color"], optionTitles: ["Image", "Video", "Color"], defaultValue: "image" }, image: { type: ControlType.ResponsiveImage, title: "Image", hidden: (props) => props.sourceType !== "image" }, videoFile: { type: ControlType.File, title: "Video File", allowedFileTypes: ["mp4", "mov", "webm"], description: "Used when Source is set to Video." }, color: { type: ControlType.Color, title: "Color", defaultValue: "#E60023", hidden: (props) => props.sourceType !== "color" }, fit: { type: ControlType.Enum, title: "Fit", options: ["cover", "contain", "fill"], optionTitles: ["Cover", "Contain", "Fill"], defaultValue: "cover", displaySegmentedControl: true, hidden: (props) => props.sourceType === "color" }, positionX: { type: ControlType.Number, title: "Position X", defaultValue: 0.5, min: 0, max: 1, step: 0.01, hidden: (props) => props.sourceType === "color" || props.fit === "fill" }, positionY: { type: ControlType.Number, title: "Position Y", defaultValue: 0.5, min: 0, max: 1, step: 0.01, hidden: (props) => props.sourceType === "color" || props.fit === "fill" }, radius: { type: ControlType.Number, title: "Radius", defaultValue: 8, min: 0, max: 200, step: 1, unit: "px" }, opacity: { type: ControlType.Number, title: "Opacity", defaultValue: 1, min: 0, max: 1, step: 0.01 }, distortion: { type: ControlType.Number, title: "Warp Mult.", defaultValue: 1, min: 0, max: 2, step: 0.05 }, renderOrder: { type: ControlType.Number, title: "Draw Order", defaultValue: 0, min: -100, max: 100, step: 1, displayStepper: true }, alt: { type: ControlType.String, title: "Alt", defaultValue: "", hidden: (props) => props.sourceType !== "image" }, creatorLink: { type: ControlType.Link, title: "Creator", defaultValue: "https://framer.link/CxdtHWB", description: "Made by [Bestlooker](https://framer.link/CxdtHWB)" } });
var __FramerMetadata__ = { "exports": { "ViewportImage": { "type": "reactComponent", "name": "ViewportImage", "slots": [], "annotations": { "framerIntrinsicWidth": "400", "framerContractVersion": "1", "framerIntrinsicHeight": "300", "framerDisableUnlink": "* @framerSupportedLayoutWidth any-prefer-fixed", "framerSupportedLayoutHeight": "any-prefer-fixed" } }, "__FramerMetadata__": { "type": "variable" } } };
export {
  ViewportImage,
  __FramerMetadata__
};
