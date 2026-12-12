var __dai_window=typeof window!=="undefined"?window:undefined;var __dai_navigator=typeof __dai_window!=="undefined"?navigator:undefined;

// http-url:https://framerusercontent.com/modules/bSeEZJm22jsjERCOGQvq/RMCDKo9dB6hm9bZaSn16/Lenis.js
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { addPropertyControls, ControlType } from "./_framer-runtime.js";
import { useEffect, useRef, Children, isValidElement, cloneElement } from "react";
import { useIsStaticRenderer } from "./_framer-runtime.js";
function _define_property(obj, key, value) {
  if (key in obj) {
    Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
  } else {
    obj[key] = value;
  }
  return obj;
}
var version = "1.3.25";
function clamp(min, input, max) {
  return Math.max(min, Math.min(input, max));
}
function lerp(x, y, t) {
  return (1 - t) * x + t * y;
}
function damp(x, y, lambda, deltaTime) {
  return lerp(x, y, 1 - Math.exp(-lambda * deltaTime));
}
function modulo(n, d) {
  return (n % d + d) % d;
}
var Animate = class {
  /**
  * Advance the animation by the given delta time
  *
  * @param deltaTime - The time in seconds to advance the animation
  */
  advance(deltaTime) {
    if (!this.isRunning)
      return;
    let completed = false;
    if (this.duration && this.easing) {
      this.currentTime += deltaTime;
      const linearProgress = clamp(0, this.currentTime / this.duration, 1);
      completed = linearProgress >= 1;
      const easedProgress = completed ? 1 : this.easing(linearProgress);
      this.value = this.from + (this.to - this.from) * easedProgress;
    } else if (this.lerp) {
      this.value = damp(this.value, this.to, this.lerp * 60, deltaTime);
      if (Math.round(this.value) === Math.round(this.to)) {
        this.value = this.to;
        completed = true;
      }
    } else {
      this.value = this.to;
      completed = true;
    }
    if (completed)
      this.stop();
    this.onUpdate?.(this.value, completed);
  }
  /** Stop the animation */
  stop() {
    this.isRunning = false;
  }
  /**
  * Set up the animation from a starting value to an ending value
  * with optional parameters for lerping, duration, easing, and onUpdate callback
  *
  * @param from - The starting value
  * @param to - The ending value
  * @param options - Options for the animation
  */
  fromTo(from, to, { lerp: lerp2, duration, easing, onStart, onUpdate }) {
    this.from = this.value = from;
    this.to = to;
    this.lerp = lerp2;
    this.duration = duration;
    this.easing = easing;
    this.currentTime = 0;
    this.isRunning = true;
    onStart?.();
    this.onUpdate = onUpdate;
  }
  constructor() {
    _define_property(this, "isRunning", false);
    _define_property(this, "value", 0);
    _define_property(this, "from", 0);
    _define_property(this, "to", 0);
    _define_property(this, "currentTime", 0);
    _define_property(this, "lerp", void 0);
    _define_property(this, "duration", void 0);
    _define_property(this, "easing", void 0);
    _define_property(this, "onUpdate", void 0);
  }
};
function debounce(callback, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = void 0;
      callback.apply(this, args);
    }, delay);
  };
}
var Dimensions = class {
  destroy() {
    this.wrapperResizeObserver?.disconnect();
    this.contentResizeObserver?.disconnect();
    if (this.wrapper === __dai_window && this.debouncedResize)
      __dai_window.removeEventListener("resize", this.debouncedResize);
  }
  get limit() {
    return { x: this.scrollWidth - this.width, y: this.scrollHeight - this.height };
  }
  constructor(wrapper, content, { autoResize = true, debounce: debounceValue = 250 } = {}) {
    _define_property(this, "width", 0);
    _define_property(this, "height", 0);
    _define_property(this, "scrollHeight", 0);
    _define_property(this, "scrollWidth", 0);
    _define_property(this, "debouncedResize", void 0);
    _define_property(this, "wrapperResizeObserver", void 0);
    _define_property(this, "contentResizeObserver", void 0);
    _define_property(this, "resize", () => {
      this.onWrapperResize();
      this.onContentResize();
    });
    _define_property(this, "onWrapperResize", () => {
      if (this.wrapper instanceof Window) {
        this.width = __dai_window.innerWidth;
        this.height = __dai_window.innerHeight;
      } else {
        this.width = this.wrapper.clientWidth;
        this.height = this.wrapper.clientHeight;
      }
    });
    _define_property(this, "onContentResize", () => {
      if (this.wrapper instanceof Window) {
        this.scrollHeight = this.content.scrollHeight;
        this.scrollWidth = this.content.scrollWidth;
      } else {
        this.scrollHeight = this.wrapper.scrollHeight;
        this.scrollWidth = this.wrapper.scrollWidth;
      }
    });
    this.wrapper = wrapper;
    this.content = content;
    if (autoResize) {
      this.debouncedResize = debounce(this.resize, debounceValue);
      if (this.wrapper instanceof Window)
        __dai_window.addEventListener("resize", this.debouncedResize);
      else {
        this.wrapperResizeObserver = new ResizeObserver(this.debouncedResize);
        this.wrapperResizeObserver.observe(this.wrapper);
      }
      this.contentResizeObserver = new ResizeObserver(this.debouncedResize);
      this.contentResizeObserver.observe(this.content);
    }
    this.resize();
  }
};
var Emitter = class {
  /**
  * Emit an event with the given data
  * @param event Event name
  * @param args Data to pass to the event handlers
  */
  emit(event, ...args) {
    const callbacks = this.events[event] || [];
    for (let i = 0, length = callbacks.length; i < length; i++)
      callbacks[i]?.(...args);
  }
  /**
  * Add a callback to the event
  * @param event Event name
  * @param cb Callback function
  * @returns Unsubscribe function
  */
  on(event, cb) {
    if (this.events[event])
      this.events[event].push(cb);
    else
      this.events[event] = [cb];
    return () => {
      this.events[event] = this.events[event]?.filter((i) => cb !== i);
    };
  }
  /**
  * Remove a callback from the event
  * @param event Event name
  * @param callback Callback function
  */
  off(event, callback) {
    this.events[event] = this.events[event]?.filter((i) => callback !== i);
  }
  /**
  * Remove all event listeners and clean up
  */
  destroy() {
    this.events = {};
  }
  constructor() {
    _define_property(this, "events", {});
  }
};
var LINE_HEIGHT = 100 / 6;
var listenerOptions = { passive: false };
function getDeltaMultiplier(deltaMode, size) {
  if (deltaMode === 1)
    return LINE_HEIGHT;
  if (deltaMode === 2)
    return size;
  return 1;
}
var VirtualScroll = class {
  /**
  * Add an event listener for the given event and callback
  *
  * @param event Event name
  * @param callback Callback function
  */
  on(event, callback) {
    return this.emitter.on(event, callback);
  }
  /** Remove all event listeners and clean up */
  destroy() {
    this.emitter.destroy();
    __dai_window.removeEventListener("resize", this.onWindowResize);
    this.element.removeEventListener("wheel", this.onWheel, listenerOptions);
    this.element.removeEventListener("touchstart", this.onTouchStart, listenerOptions);
    this.element.removeEventListener("touchmove", this.onTouchMove, listenerOptions);
    this.element.removeEventListener("touchend", this.onTouchEnd, listenerOptions);
  }
  constructor(element, options = { wheelMultiplier: 1, touchMultiplier: 1 }) {
    _define_property(this, "touchStart", { x: 0, y: 0 });
    _define_property(this, "lastDelta", { x: 0, y: 0 });
    _define_property(this, "window", { width: 0, height: 0 });
    _define_property(this, "emitter", new Emitter());
    _define_property(this, "onTouchStart", (event) => {
      const { clientX, clientY } = event.targetTouches ? event.targetTouches[0] : event;
      this.touchStart.x = clientX;
      this.touchStart.y = clientY;
      this.lastDelta = { x: 0, y: 0 };
      this.emitter.emit("scroll", { deltaX: 0, deltaY: 0, event });
    });
    _define_property(this, "onTouchMove", (event) => {
      const { clientX, clientY } = event.targetTouches ? event.targetTouches[0] : event;
      const deltaX = -(clientX - this.touchStart.x) * this.options.touchMultiplier;
      const deltaY = -(clientY - this.touchStart.y) * this.options.touchMultiplier;
      this.touchStart.x = clientX;
      this.touchStart.y = clientY;
      this.lastDelta = { x: deltaX, y: deltaY };
      this.emitter.emit("scroll", { deltaX, deltaY, event });
    });
    _define_property(this, "onTouchEnd", (event) => {
      this.emitter.emit("scroll", { deltaX: this.lastDelta.x, deltaY: this.lastDelta.y, event });
    });
    _define_property(this, "onWheel", (event) => {
      let { deltaX, deltaY, deltaMode } = event;
      const multiplierX = getDeltaMultiplier(deltaMode, this.window.width);
      const multiplierY = getDeltaMultiplier(deltaMode, this.window.height);
      deltaX *= multiplierX;
      deltaY *= multiplierY;
      deltaX *= this.options.wheelMultiplier;
      deltaY *= this.options.wheelMultiplier;
      this.emitter.emit("scroll", { deltaX, deltaY, event });
    });
    _define_property(this, "onWindowResize", () => {
      this.window = { width: __dai_window.innerWidth, height: __dai_window.innerHeight };
    });
    this.element = element;
    this.options = options;
    __dai_window.addEventListener("resize", this.onWindowResize);
    this.onWindowResize();
    this.element.addEventListener("wheel", this.onWheel, listenerOptions);
    this.element.addEventListener("touchstart", this.onTouchStart, listenerOptions);
    this.element.addEventListener("touchmove", this.onTouchMove, listenerOptions);
    this.element.addEventListener("touchend", this.onTouchEnd, listenerOptions);
  }
};
var defaultEasing = (t) => Math.min(1, 1.001 - 2 ** (-10 * t));
var Lenis = class {
  /**
  * Destroy the lenis instance, remove all event listeners and clean up the class name
  */
  destroy() {
    this.emitter.destroy();
    this.options.wrapper.removeEventListener("scroll", this.onNativeScroll);
    this.options.wrapper.removeEventListener("scrollend", this.onScrollEnd, { capture: true });
    this.options.wrapper.removeEventListener("pointerdown", this.onPointerDown);
    if (this.options.anchors || this.options.stopInertiaOnNavigate)
      this.options.wrapper.removeEventListener("click", this.onClick);
    this.virtualScroll.destroy();
    this.dimensions.destroy();
    this.cleanUpClassName();
    if (this._rafId)
      cancelAnimationFrame(this._rafId);
  }
  on(event, callback) {
    return this.emitter.on(event, callback);
  }
  off(event, callback) {
    return this.emitter.off(event, callback);
  }
  get overflow() {
    const property = this.isHorizontal ? "overflow-x" : "overflow-y";
    return getComputedStyle(this.rootElement)[property];
  }
  checkOverflow() {
    if (["hidden", "clip"].includes(this.overflow))
      this.internalStop();
    else
      this.internalStart();
  }
  setScroll(scroll) {
    if (this.isHorizontal)
      this.options.wrapper.scrollTo({ left: scroll, behavior: "instant" });
    else
      this.options.wrapper.scrollTo({ top: scroll, behavior: "instant" });
  }
  isTouchOnSelectionHandle(event) {
    const selection = __dai_window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0)
      return false;
    const touch = event.targetTouches[0] ?? event.changedTouches[0];
    if (!touch)
      return false;
    const rects = selection.getRangeAt(0).getClientRects();
    if (rects.length === 0)
      return false;
    const first = rects[0];
    const last = rects[rects.length - 1];
    const HANDLE_RADIUS = 40;
    const nearStart = Math.hypot(touch.clientX - first.left, touch.clientY - first.top) <= HANDLE_RADIUS;
    const nearEnd = Math.hypot(touch.clientX - last.right, touch.clientY - last.bottom) <= HANDLE_RADIUS;
    return nearStart || nearEnd;
  }
  /**
  * Force lenis to recalculate the dimensions
  */
  resize() {
    this.dimensions.resize();
    this.animatedScroll = this.targetScroll = this.actualScroll;
    this.emit();
  }
  emit() {
    this.emitter.emit("scroll", this);
  }
  reset() {
    this.isLocked = false;
    this.isScrolling = false;
    this.animatedScroll = this.targetScroll = this.actualScroll;
    this.lastVelocity = this.velocity = 0;
    this.animate.stop();
  }
  /**
  * Start lenis scroll after it has been stopped
  */
  start() {
    if (!this.isStopped)
      return;
    if (this.options.autoToggle) {
      this.rootElement.style.removeProperty("overflow");
      return;
    }
    this.internalStart();
  }
  internalStart() {
    if (!this.isStopped)
      return;
    this.reset();
    this.isStopped = false;
    this.emit();
  }
  /**
  * Stop lenis scroll
  */
  stop() {
    if (this.isStopped)
      return;
    if (this.options.autoToggle) {
      this.rootElement.style.setProperty("overflow", "clip");
      return;
    }
    this.internalStop();
  }
  internalStop() {
    if (this.isStopped)
      return;
    this.reset();
    this.isStopped = true;
    this.emit();
  }
  /**
  * Scroll to a target value
  *
  * @param target The target value to scroll to
  * @param options The options for the scroll
  *
  * @example
  * lenis.scrollTo(100, {
  *   offset: 100,
  *   duration: 1,
  *   easing: (t) => 1 - Math.cos((t * Math.PI) / 2),
  *   lerp: 0.1,
  *   onStart: () => {
  *     console.log('onStart')
  *   },
  *   onComplete: () => {
  *     console.log('onComplete')
  *   },
  * })
  */
  scrollTo(_target, { offset = 0, immediate = false, lock = false, programmatic = true, lerp: lerp2 = programmatic ? this.options.lerp : void 0, duration = programmatic ? this.options.duration : void 0, easing = programmatic ? this.options.easing : void 0, onStart, onComplete, force = false, userData } = {}) {
    if ((this.isStopped || this.isLocked) && !force)
      return;
    let target = _target;
    let adjustedOffset = offset;
    if (typeof target === "string" && ["top", "left", "start", "#"].includes(target))
      target = 0;
    else if (typeof target === "string" && ["bottom", "right", "end"].includes(target))
      target = this.limit;
    else {
      let node = null;
      if (typeof target === "string") {
        node = target.startsWith("#") ? document.getElementById(target.slice(1)) : document.querySelector(target);
        if (!node)
          if (target === "#top")
            target = 0;
          else
            console.warn("Lenis: Target not found", target);
      } else if (target instanceof HTMLElement && target?.nodeType)
        node = target;
      if (node) {
        if (this.options.wrapper !== __dai_window) {
          const wrapperRect = this.rootElement.getBoundingClientRect();
          adjustedOffset -= this.isHorizontal ? wrapperRect.left : wrapperRect.top;
        }
        const rect = node.getBoundingClientRect();
        const targetStyle = getComputedStyle(node);
        const scrollMargin = this.isHorizontal ? Number.parseFloat(targetStyle.scrollMarginLeft) : Number.parseFloat(targetStyle.scrollMarginTop);
        const containerStyle = getComputedStyle(this.rootElement);
        const scrollPadding = this.isHorizontal ? Number.parseFloat(containerStyle.scrollPaddingLeft) : Number.parseFloat(containerStyle.scrollPaddingTop);
        target = (this.isHorizontal ? rect.left : rect.top) + this.animatedScroll - (Number.isNaN(scrollMargin) ? 0 : scrollMargin) - (Number.isNaN(scrollPadding) ? 0 : scrollPadding);
      }
    }
    if (typeof target !== "number")
      return;
    target += adjustedOffset;
    if (this.options.infinite) {
      if (programmatic) {
        this.targetScroll = this.animatedScroll = this.scroll;
        const distance = target - this.animatedScroll;
        if (distance > this.limit / 2)
          target -= this.limit;
        else if (distance < -this.limit / 2)
          target += this.limit;
      }
    } else
      target = clamp(0, target, this.limit);
    if (target === this.targetScroll) {
      onStart?.(this);
      onComplete?.(this);
      return;
    }
    this.userData = userData ?? {};
    if (immediate) {
      this.animatedScroll = this.targetScroll = target;
      this.setScroll(this.scroll);
      this.reset();
      this.preventNextNativeScrollEvent();
      this.emit();
      onComplete?.(this);
      this.userData = {};
      requestAnimationFrame(() => {
        this.dispatchScrollendEvent();
      });
      return;
    }
    if (!programmatic)
      this.targetScroll = target;
    if (typeof duration === "number" && typeof easing !== "function")
      easing = defaultEasing;
    else if (typeof easing === "function" && typeof duration !== "number")
      duration = 1;
    this.animate.fromTo(this.animatedScroll, target, { duration, easing, lerp: lerp2, onStart: () => {
      if (lock)
        this.isLocked = true;
      this.isScrolling = "smooth";
      onStart?.(this);
    }, onUpdate: (value, completed) => {
      this.isScrolling = "smooth";
      this.lastVelocity = this.velocity;
      this.velocity = value - this.animatedScroll;
      this.direction = Math.sign(this.velocity);
      this.animatedScroll = value;
      this.setScroll(this.scroll);
      if (programmatic)
        this.targetScroll = value;
      if (!completed)
        this.emit();
      if (completed) {
        this.reset();
        this.emit();
        onComplete?.(this);
        this.userData = {};
        requestAnimationFrame(() => {
          this.dispatchScrollendEvent();
        });
        this.preventNextNativeScrollEvent();
      }
    } });
  }
  preventNextNativeScrollEvent() {
    this._preventNextNativeScrollEvent = true;
    requestAnimationFrame(() => {
      this._preventNextNativeScrollEvent = false;
    });
  }
  hasNestedScroll(node, { deltaX, deltaY }) {
    const time = Date.now();
    if (!node._lenis)
      node._lenis = {};
    const cache = node._lenis;
    let hasOverflowX;
    let hasOverflowY;
    let isScrollableX;
    let isScrollableY;
    let hasOverscrollBehaviorX;
    let hasOverscrollBehaviorY;
    let scrollWidth;
    let scrollHeight;
    let clientWidth;
    let clientHeight;
    if (time - (cache.time ?? 0) > 2e3) {
      cache.time = Date.now();
      const computedStyle = __dai_window.getComputedStyle(node);
      cache.computedStyle = computedStyle;
      hasOverflowX = ["auto", "overlay", "scroll"].includes(computedStyle.overflowX);
      hasOverflowY = ["auto", "overlay", "scroll"].includes(computedStyle.overflowY);
      hasOverscrollBehaviorX = ["auto"].includes(computedStyle.overscrollBehaviorX);
      hasOverscrollBehaviorY = ["auto"].includes(computedStyle.overscrollBehaviorY);
      cache.hasOverflowX = hasOverflowX;
      cache.hasOverflowY = hasOverflowY;
      if (!(hasOverflowX || hasOverflowY))
        return false;
      scrollWidth = node.scrollWidth;
      scrollHeight = node.scrollHeight;
      clientWidth = node.clientWidth;
      clientHeight = node.clientHeight;
      isScrollableX = scrollWidth > clientWidth;
      isScrollableY = scrollHeight > clientHeight;
      cache.isScrollableX = isScrollableX;
      cache.isScrollableY = isScrollableY;
      cache.scrollWidth = scrollWidth;
      cache.scrollHeight = scrollHeight;
      cache.clientWidth = clientWidth;
      cache.clientHeight = clientHeight;
      cache.hasOverscrollBehaviorX = hasOverscrollBehaviorX;
      cache.hasOverscrollBehaviorY = hasOverscrollBehaviorY;
    } else {
      isScrollableX = cache.isScrollableX;
      isScrollableY = cache.isScrollableY;
      hasOverflowX = cache.hasOverflowX;
      hasOverflowY = cache.hasOverflowY;
      scrollWidth = cache.scrollWidth;
      scrollHeight = cache.scrollHeight;
      clientWidth = cache.clientWidth;
      clientHeight = cache.clientHeight;
      hasOverscrollBehaviorX = cache.hasOverscrollBehaviorX;
      hasOverscrollBehaviorY = cache.hasOverscrollBehaviorY;
    }
    if (!(hasOverflowX && isScrollableX || hasOverflowY && isScrollableY))
      return false;
    const orientation = Math.abs(deltaX) >= Math.abs(deltaY) ? "horizontal" : "vertical";
    let scroll;
    let maxScroll;
    let delta;
    let hasOverflow;
    let isScrollable;
    let hasOverscrollBehavior;
    if (orientation === "horizontal") {
      scroll = Math.round(node.scrollLeft);
      maxScroll = scrollWidth - clientWidth;
      delta = deltaX;
      hasOverflow = hasOverflowX;
      isScrollable = isScrollableX;
      hasOverscrollBehavior = hasOverscrollBehaviorX;
    } else if (orientation === "vertical") {
      scroll = Math.round(node.scrollTop);
      maxScroll = scrollHeight - clientHeight;
      delta = deltaY;
      hasOverflow = hasOverflowY;
      isScrollable = isScrollableY;
      hasOverscrollBehavior = hasOverscrollBehaviorY;
    } else
      return false;
    if (!hasOverscrollBehavior && (scroll >= maxScroll || scroll <= 0))
      return true;
    return (delta > 0 ? scroll < maxScroll : scroll > 0) && hasOverflow && isScrollable;
  }
  /**
  * The root element on which lenis is instanced
  */
  get rootElement() {
    return this.options.wrapper === __dai_window ? document.documentElement : this.options.wrapper;
  }
  /**
  * The limit which is the maximum scroll value
  */
  get limit() {
    if (this.options.naiveDimensions) {
      if (this.isHorizontal)
        return this.rootElement.scrollWidth - this.rootElement.clientWidth;
      return this.rootElement.scrollHeight - this.rootElement.clientHeight;
    }
    return this.dimensions.limit[this.isHorizontal ? "x" : "y"];
  }
  /**
  * Whether or not the scroll is horizontal
  */
  get isHorizontal() {
    return this.options.orientation === "horizontal";
  }
  /**
  * The actual scroll value
  */
  get actualScroll() {
    const wrapper = this.options.wrapper;
    return this.isHorizontal ? wrapper.scrollX ?? wrapper.scrollLeft : wrapper.scrollY ?? wrapper.scrollTop;
  }
  /**
  * The current scroll value
  */
  get scroll() {
    return this.options.infinite ? modulo(this.animatedScroll, this.limit) : this.animatedScroll;
  }
  /**
  * The progress of the scroll relative to the limit
  */
  get progress() {
    return this.limit === 0 ? 1 : this.scroll / this.limit;
  }
  /**
  * Current scroll state
  */
  get isScrolling() {
    return this._isScrolling;
  }
  set isScrolling(value) {
    if (this._isScrolling !== value) {
      this._isScrolling = value;
      this.updateClassName();
    }
  }
  /**
  * Check if lenis is stopped
  */
  get isStopped() {
    return this._isStopped;
  }
  set isStopped(value) {
    if (this._isStopped !== value) {
      this._isStopped = value;
      this.updateClassName();
    }
  }
  /**
  * Check if lenis is locked
  */
  get isLocked() {
    return this._isLocked;
  }
  set isLocked(value) {
    if (this._isLocked !== value) {
      this._isLocked = value;
      this.updateClassName();
    }
  }
  /**
  * Check if lenis is smooth scrolling
  */
  get isSmooth() {
    return this.isScrolling === "smooth";
  }
  /**
  * The class name applied to the wrapper element
  */
  get className() {
    let className = "lenis";
    if (this.options.autoToggle)
      className += " lenis-autoToggle";
    if (this.isStopped)
      className += " lenis-stopped";
    if (this.isLocked)
      className += " lenis-locked";
    if (this.isScrolling)
      className += " lenis-scrolling";
    if (this.isScrolling === "smooth")
      className += " lenis-smooth";
    return className;
  }
  updateClassName() {
    this.cleanUpClassName();
    this.className.split(" ").forEach((className) => {
      this.rootElement.classList.add(className);
    });
  }
  cleanUpClassName() {
    for (const className of Array.from(this.rootElement.classList))
      if (className === "lenis" || className.startsWith("lenis-"))
        this.rootElement.classList.remove(className);
  }
  constructor({ wrapper = __dai_window, content = document.documentElement, eventsTarget = wrapper, smoothWheel = true, syncTouch = false, syncTouchLerp = 0.075, touchInertiaExponent = 1.7, duration, easing, lerp: lerp2 = 0.1, infinite = false, orientation = "vertical", gestureOrientation = orientation === "horizontal" ? "both" : "vertical", touchMultiplier = 1, wheelMultiplier = 1, autoResize = true, prevent, virtualScroll, overscroll = true, autoRaf = false, anchors = false, autoToggle = false, allowNestedScroll = false, __experimental__naiveDimensions = false, naiveDimensions = __experimental__naiveDimensions, stopInertiaOnNavigate = false } = {}) {
    _define_property(this, "_isScrolling", false);
    _define_property(this, "_isStopped", false);
    _define_property(this, "_isLocked", false);
    _define_property(this, "_preventNextNativeScrollEvent", false);
    _define_property(this, "_resetVelocityTimeout", null);
    _define_property(this, "_rafId", null);
    _define_property(this, "_isDraggingSelection", false);
    _define_property(this, "isTouching", void 0);
    _define_property(this, "isIos", void 0);
    _define_property(this, "time", 0);
    _define_property(this, "userData", {});
    _define_property(this, "lastVelocity", 0);
    _define_property(this, "velocity", 0);
    _define_property(this, "direction", 0);
    _define_property(this, "options", void 0);
    _define_property(this, "targetScroll", void 0);
    _define_property(this, "animatedScroll", void 0);
    _define_property(this, "animate", new Animate());
    _define_property(this, "emitter", new Emitter());
    _define_property(this, "dimensions", void 0);
    _define_property(this, "virtualScroll", void 0);
    _define_property(this, "onScrollEnd", (e) => {
      if (!(e instanceof CustomEvent)) {
        if (this.isScrolling === "smooth" || this.isScrolling === false)
          e.stopPropagation();
      }
    });
    _define_property(this, "dispatchScrollendEvent", () => {
      this.options.wrapper.dispatchEvent(new CustomEvent("scrollend", { bubbles: this.options.wrapper === __dai_window, detail: { lenisScrollEnd: true } }));
    });
    _define_property(this, "onTransitionEnd", (event) => {
      if (event.propertyName?.includes("overflow") && event.target === this.rootElement)
        this.checkOverflow();
    });
    _define_property(this, "onClick", (event) => {
      const linkElementsUrls = event.composedPath().filter((node) => node instanceof HTMLAnchorElement && node.href).map((element) => new URL(element.href));
      const currentUrl = new URL(__dai_window.location.href);
      if (this.options.anchors) {
        const anchorElementUrl = linkElementsUrls.find((targetUrl) => currentUrl.host === targetUrl.host && currentUrl.pathname === targetUrl.pathname && targetUrl.hash);
        if (anchorElementUrl) {
          const options = typeof this.options.anchors === "object" && this.options.anchors ? this.options.anchors : void 0;
          const target = decodeURIComponent(anchorElementUrl.hash);
          this.scrollTo(target, options);
          return;
        }
      }
      if (this.options.stopInertiaOnNavigate) {
        if (linkElementsUrls.some((targetUrl) => currentUrl.host === targetUrl.host && currentUrl.pathname !== targetUrl.pathname)) {
          this.reset();
          return;
        }
      }
    });
    _define_property(this, "onPointerDown", (event) => {
      if (event.button === 1)
        this.reset();
    });
    _define_property(this, "onVirtualScroll", (data) => {
      if (typeof this.options.virtualScroll === "function" && this.options.virtualScroll(data) === false)
        return;
      const { deltaX, deltaY, event } = data;
      this.emitter.emit("virtual-scroll", { deltaX, deltaY, event });
      if (event.ctrlKey)
        return;
      if (event.lenisStopPropagation)
        return;
      const isTouch = event.type.includes("touch");
      const isWheel = event.type.includes("wheel");
      if (isTouch && this.isIos) {
        if (event.type === "touchstart")
          this._isDraggingSelection = this.isTouchOnSelectionHandle(event);
        if (this._isDraggingSelection) {
          if (event.type === "touchend")
            this._isDraggingSelection = false;
          return;
        }
      }
      this.isTouching = event.type === "touchstart" || event.type === "touchmove";
      const isClickOrTap = deltaX === 0 && deltaY === 0;
      if (this.options.syncTouch && isTouch && event.type === "touchstart" && isClickOrTap && !this.isStopped && !this.isLocked) {
        this.reset();
        return;
      }
      const isUnknownGesture = this.options.gestureOrientation === "vertical" && deltaY === 0 || this.options.gestureOrientation === "horizontal" && deltaX === 0;
      if (isClickOrTap || isUnknownGesture)
        return;
      let composedPath = event.composedPath();
      composedPath = composedPath.slice(0, composedPath.indexOf(this.rootElement));
      const prevent2 = this.options.prevent;
      const gestureOrientation2 = Math.abs(deltaX) >= Math.abs(deltaY) ? "horizontal" : "vertical";
      if (composedPath.find((node) => node instanceof HTMLElement && (typeof prevent2 === "function" && prevent2?.(node) || node.hasAttribute?.("data-lenis-prevent") || gestureOrientation2 === "vertical" && node.hasAttribute?.("data-lenis-prevent-vertical") || gestureOrientation2 === "horizontal" && node.hasAttribute?.("data-lenis-prevent-horizontal") || isTouch && node.hasAttribute?.("data-lenis-prevent-touch") || isWheel && node.hasAttribute?.("data-lenis-prevent-wheel") || this.options.allowNestedScroll && this.hasNestedScroll(node, { deltaX, deltaY }))))
        return;
      if (this.isStopped || this.isLocked) {
        if (event.cancelable)
          event.preventDefault();
        return;
      }
      if (!(this.options.syncTouch && isTouch || this.options.smoothWheel && isWheel)) {
        this.isScrolling = "native";
        this.animate.stop();
        event.lenisStopPropagation = true;
        return;
      }
      let delta = deltaY;
      if (this.options.gestureOrientation === "both")
        delta = Math.abs(deltaY) > Math.abs(deltaX) ? deltaY : deltaX;
      else if (this.options.gestureOrientation === "horizontal")
        delta = deltaX;
      if (!this.options.overscroll || this.options.infinite || this.options.wrapper !== __dai_window && this.limit > 0 && (this.animatedScroll > 0 && this.animatedScroll < this.limit || this.animatedScroll === 0 && deltaY > 0 || this.animatedScroll === this.limit && deltaY < 0))
        event.lenisStopPropagation = true;
      if (event.cancelable)
        event.preventDefault();
      const isSyncTouch = isTouch && this.options.syncTouch;
      const hasTouchInertia = isTouch && event.type === "touchend";
      if (hasTouchInertia)
        delta = Math.sign(delta) * Math.abs(this.velocity) ** this.options.touchInertiaExponent;
      this.scrollTo(this.targetScroll + delta, { programmatic: false, ...isSyncTouch ? { lerp: hasTouchInertia ? this.options.syncTouchLerp : 1 } : { lerp: this.options.lerp, duration: this.options.duration, easing: this.options.easing } });
    });
    _define_property(this, "onNativeScroll", () => {
      if (this._resetVelocityTimeout !== null) {
        clearTimeout(this._resetVelocityTimeout);
        this._resetVelocityTimeout = null;
      }
      if (this._preventNextNativeScrollEvent) {
        this._preventNextNativeScrollEvent = false;
        return;
      }
      if (this.isScrolling === false || this.isScrolling === "native") {
        const lastScroll = this.animatedScroll;
        this.animatedScroll = this.targetScroll = this.actualScroll;
        this.lastVelocity = this.velocity;
        this.velocity = this.animatedScroll - lastScroll;
        this.direction = Math.sign(this.animatedScroll - lastScroll);
        if (!this.isStopped)
          this.isScrolling = "native";
        this.emit();
        if (this.velocity !== 0)
          this._resetVelocityTimeout = setTimeout(() => {
            this.lastVelocity = this.velocity;
            this.velocity = 0;
            this.isScrolling = false;
            this.emit();
          }, 400);
      }
    });
    _define_property(this, "raf", (time) => {
      const deltaTime = time - (this.time || time);
      this.time = time;
      this.animate.advance(deltaTime * 1e-3);
      if (this.options.autoRaf)
        this._rafId = requestAnimationFrame(this.raf);
    });
    __dai_window.lenisVersion = version;
    if (!__dai_window.lenis)
      __dai_window.lenis = {};
    __dai_window.lenis.version = version;
    if (orientation === "horizontal")
      __dai_window.lenis.horizontal = true;
    if (syncTouch === true)
      __dai_window.lenis.touch = true;
    this.isIos = /(iPad|iPhone|iPod)/g.test(__dai_navigator.userAgent);
    if (!wrapper || wrapper === document.documentElement)
      wrapper = __dai_window;
    if (typeof duration === "number" && typeof easing !== "function")
      easing = defaultEasing;
    else if (typeof easing === "function" && typeof duration !== "number")
      duration = 1;
    this.options = { wrapper, content, eventsTarget, smoothWheel, syncTouch, syncTouchLerp, touchInertiaExponent, duration, easing, lerp: lerp2, infinite, gestureOrientation, orientation, touchMultiplier, wheelMultiplier, autoResize, prevent, virtualScroll, overscroll, autoRaf, anchors, autoToggle, allowNestedScroll, naiveDimensions, stopInertiaOnNavigate };
    this.dimensions = new Dimensions(wrapper, content, { autoResize });
    this.updateClassName();
    this.targetScroll = this.animatedScroll = this.actualScroll;
    this.options.wrapper.addEventListener("scroll", this.onNativeScroll);
    this.options.wrapper.addEventListener("scrollend", this.onScrollEnd, { capture: true });
    if (this.options.anchors || this.options.stopInertiaOnNavigate)
      this.options.wrapper.addEventListener("click", this.onClick);
    this.options.wrapper.addEventListener("pointerdown", this.onPointerDown);
    this.virtualScroll = new VirtualScroll(eventsTarget, { touchMultiplier, wheelMultiplier });
    this.virtualScroll.on("scroll", this.onVirtualScroll);
    if (this.options.autoToggle) {
      this.checkOverflow();
      this.rootElement.addEventListener("transitionend", this.onTransitionEnd);
    }
    if (this.options.autoRaf)
      this._rafId = requestAnimationFrame(this.raf);
  }
};
function removeParentSticky(element) {
  if (getComputedStyle(element).position === "sticky") {
    element.style.setProperty("position", "static");
    element.dataset.sticky = "true";
  }
  if (element.offsetParent)
    removeParentSticky(element.offsetParent);
}
function addParentSticky(element) {
  if (element?.dataset?.sticky === "true") {
    element.style.removeProperty("position");
    delete element.dataset.sticky;
  }
  if (element.offsetParent)
    addParentSticky(element.offsetParent);
}
function offsetTop(element, accumulator = 0) {
  const top = accumulator + element.offsetTop;
  if (element.offsetParent)
    return offsetTop(element.offsetParent, top);
  return top;
}
function offsetLeft(element, accumulator = 0) {
  const left = accumulator + element.offsetLeft;
  if (element.offsetParent)
    return offsetLeft(element.offsetParent, left);
  return left;
}
function scrollTop(element, accumulator = 0) {
  const top = accumulator + element.scrollTop;
  if (element.offsetParent)
    return scrollTop(element.offsetParent, top);
  return top + __dai_window.scrollY;
}
function scrollLeft(element, accumulator = 0) {
  const left = accumulator + element.scrollLeft;
  if (element.offsetParent)
    return scrollLeft(element.offsetParent, left);
  return left + __dai_window.scrollX;
}
var SnapElement = class {
  destroy() {
    this.wrapperResizeObserver.disconnect();
    this.resizeObserver.disconnect();
  }
  setRect({ top, left, width, height, element } = {}) {
    top = top ?? this.rect.top;
    left = left ?? this.rect.left;
    width = width ?? this.rect.width;
    height = height ?? this.rect.height;
    element = element ?? this.rect.element;
    if (top === this.rect.top && left === this.rect.left && width === this.rect.width && height === this.rect.height && element === this.rect.element)
      return;
    this.rect.top = top;
    this.rect.y = top;
    this.rect.width = width;
    this.rect.height = height;
    this.rect.left = left;
    this.rect.x = left;
    this.rect.bottom = top + height;
    this.rect.right = left + width;
  }
  constructor(element, { align = ["start"], ignoreSticky = true, ignoreTransform = false } = {}) {
    _define_property(this, "element", void 0);
    _define_property(this, "options", void 0);
    _define_property(this, "align", void 0);
    _define_property(this, "rect", {});
    _define_property(this, "wrapperResizeObserver", void 0);
    _define_property(this, "resizeObserver", void 0);
    _define_property(this, "debouncedWrapperResize", void 0);
    _define_property(this, "onWrapperResize", () => {
      let top;
      let left;
      if (this.options.ignoreSticky)
        removeParentSticky(this.element);
      if (this.options.ignoreTransform) {
        top = offsetTop(this.element);
        left = offsetLeft(this.element);
      } else {
        const rect = this.element.getBoundingClientRect();
        top = rect.top + scrollTop(this.element);
        left = rect.left + scrollLeft(this.element);
      }
      if (this.options.ignoreSticky)
        addParentSticky(this.element);
      this.setRect({ top, left });
    });
    _define_property(this, "onResize", ([entry]) => {
      if (!entry?.borderBoxSize[0])
        return;
      const width = entry.borderBoxSize[0].inlineSize;
      const height = entry.borderBoxSize[0].blockSize;
      this.setRect({ width, height });
    });
    this.element = element;
    this.options = { align, ignoreSticky, ignoreTransform };
    this.align = [align].flat();
    this.debouncedWrapperResize = debounce(this.onWrapperResize, 500);
    this.wrapperResizeObserver = new ResizeObserver(this.debouncedWrapperResize);
    this.wrapperResizeObserver.observe(document.body);
    this.onWrapperResize();
    this.resizeObserver = new ResizeObserver(this.onResize);
    this.resizeObserver.observe(this.element);
    this.setRect({ width: this.element.offsetWidth, height: this.element.offsetHeight });
  }
};
var index = 0;
function uid() {
  return index++;
}
var Snap = class {
  /**
  * Destroy the snap instance
  */
  destroy() {
    this.lenis.off("virtual-scroll", this.onSnapDebounced);
    __dai_window.removeEventListener("resize", this.onWindowResize);
    this.elements.forEach((element) => {
      element.destroy();
    });
  }
  /**
  * Start the snap after it has been stopped
  */
  start() {
    this.isStopped = false;
  }
  /**
  * Stop the snap
  */
  stop() {
    this.isStopped = true;
  }
  /**
  * Add a snap to the snap instance
  *
  * @param value The value to snap to
  * @param userData User data that will be forwarded through the snap event
  * @returns Unsubscribe function
  */
  add(value) {
    const id = uid();
    this.snaps.set(id, { value });
    return () => this.snaps.delete(id);
  }
  /**
  * Add an element to the snap instance
  *
  * @param element The element to add
  * @param options The options for the element
  * @returns Unsubscribe function
  */
  addElement(element, options = {}) {
    const id = uid();
    this.elements.set(id, new SnapElement(element, options));
    return () => this.elements.delete(id);
  }
  addElements(elements, options = {}) {
    const map = [...elements].map((element) => this.addElement(element, options));
    return () => {
      map.forEach((remove) => {
        remove();
      });
    };
  }
  previous() {
    this.goTo((this.currentSnapIndex ?? 0) - 1);
  }
  next() {
    this.goTo((this.currentSnapIndex ?? 0) + 1);
  }
  goTo(index2) {
    const snaps = this.computeSnaps();
    if (snaps.length === 0)
      return;
    this.currentSnapIndex = Math.max(0, Math.min(index2, snaps.length - 1));
    const currentSnap = snaps[this.currentSnapIndex];
    if (currentSnap === void 0)
      return;
    this.lenis.scrollTo(currentSnap.value, { duration: this.options.duration, easing: this.options.easing, lerp: this.options.lerp, lock: this.options.type === "lock", userData: { initiator: "snap" }, onStart: () => {
      this.options.onSnapStart?.({ index: this.currentSnapIndex, ...currentSnap });
    }, onComplete: () => {
      this.options.onSnapComplete?.({ index: this.currentSnapIndex, ...currentSnap });
    } });
  }
  get distanceThreshold() {
    let distanceThreshold = Number.POSITIVE_INFINITY;
    if (this.options.type === "mandatory")
      return Number.POSITIVE_INFINITY;
    const { isHorizontal } = this.lenis;
    const axis = isHorizontal ? "width" : "height";
    if (typeof this.options.distanceThreshold === "string" && this.options.distanceThreshold.endsWith("%"))
      distanceThreshold = Number(this.options.distanceThreshold.replace("%", "")) / 100 * this.viewport[axis];
    else if (typeof this.options.distanceThreshold === "number")
      distanceThreshold = this.options.distanceThreshold;
    else
      distanceThreshold = this.viewport[axis];
    return distanceThreshold;
  }
  resize() {
    this.elements.forEach((element) => {
      element.onWrapperResize();
    });
  }
  constructor(lenis, { type = "proximity", lerp: lerp2, easing, duration, distanceThreshold = "50%", debounce: debounceDelay = 500, onSnapStart, onSnapComplete } = {}) {
    _define_property(this, "options", void 0);
    _define_property(this, "elements", /* @__PURE__ */ new Map());
    _define_property(this, "snaps", /* @__PURE__ */ new Map());
    _define_property(this, "viewport", { width: __dai_window.innerWidth, height: __dai_window.innerHeight });
    _define_property(this, "isStopped", false);
    _define_property(this, "onSnapDebounced", void 0);
    _define_property(this, "currentSnapIndex", void 0);
    _define_property(this, "onWindowResize", () => {
      this.viewport.width = __dai_window.innerWidth;
      this.viewport.height = __dai_window.innerHeight;
    });
    _define_property(this, "computeSnaps", () => {
      const { isHorizontal } = this.lenis;
      let snaps = [...this.snaps.values()];
      this.elements.forEach(({ rect, align }) => {
        let value;
        align.forEach((align2) => {
          if (align2 === "start")
            value = rect.top;
          else if (align2 === "center")
            value = isHorizontal ? rect.left + rect.width / 2 - this.viewport.width / 2 : rect.top + rect.height / 2 - this.viewport.height / 2;
          else if (align2 === "end")
            value = isHorizontal ? rect.left + rect.width - this.viewport.width : rect.top + rect.height - this.viewport.height;
          if (typeof value === "number")
            snaps.push({ value: Math.ceil(value) });
        });
      });
      snaps = snaps.sort((a, b) => Math.abs(a.value) - Math.abs(b.value));
      return snaps;
    });
    _define_property(this, "onSnap", (e) => {
      if (this.isStopped)
        return;
      if (e.event.type === "touchmove")
        return;
      if (this.options.type === "lock" && this.lenis.userData?.initiator === "snap")
        return;
      let { scroll, isHorizontal } = this.lenis;
      const delta = isHorizontal ? e.deltaX : e.deltaY;
      scroll = Math.ceil(this.lenis.scroll + delta);
      const snaps = this.computeSnaps();
      if (snaps.length === 0)
        return;
      let snapIndex;
      const prevSnapIndex = snaps.findLastIndex(({ value }) => value < scroll);
      const nextSnapIndex = snaps.findIndex(({ value }) => value > scroll);
      if (this.options.type === "lock") {
        if (delta > 0)
          snapIndex = nextSnapIndex;
        else if (delta < 0)
          snapIndex = prevSnapIndex;
      } else {
        const prevSnap = snaps[prevSnapIndex];
        const distanceToPrevSnap = prevSnap ? Math.abs(scroll - prevSnap.value) : Number.POSITIVE_INFINITY;
        const nextSnap = snaps[nextSnapIndex];
        snapIndex = distanceToPrevSnap < (nextSnap ? Math.abs(scroll - nextSnap.value) : Number.POSITIVE_INFINITY) ? prevSnapIndex : nextSnapIndex;
      }
      if (snapIndex === void 0)
        return;
      if (snapIndex === -1)
        return;
      snapIndex = Math.max(0, Math.min(snapIndex, snaps.length - 1));
      const snap = snaps[snapIndex];
      if (Math.abs(scroll - snap.value) <= this.distanceThreshold)
        this.goTo(snapIndex);
    });
    this.lenis = lenis;
    if (!__dai_window.lenis)
      __dai_window.lenis = {};
    __dai_window.lenis.snap = true;
    this.options = { type, lerp: lerp2, easing, duration, distanceThreshold, debounce: debounceDelay, onSnapStart, onSnapComplete };
    this.onWindowResize();
    __dai_window.addEventListener("resize", this.onWindowResize);
    this.onSnapDebounced = debounce(this.onSnap, this.options.debounce);
    this.lenis.on("virtual-scroll", this.onSnapDebounced);
  }
};
function Component({ smooth, infinite, orientation, intensity, children, snap }) {
  const wrapperRef = useRef();
  const contentRef = useRef();
  const lenisRef = useRef();
  const isStaticRenderer = useIsStaticRenderer();
  useEffect(() => {
    if (isStaticRenderer)
      return;
    if (children && (!wrapperRef.current || !contentRef.current))
      return;
    if (wrapperRef.current && contentRef.current) {
      if (orientation === "horizontal") {
        wrapperRef.current.style.setProperty("overflowX", "auto");
      } else {
        wrapperRef.current.style.setProperty("overflowY", "auto");
      }
    }
    const lenis = new Lenis({ smoothWheel: smooth, duration: intensity / 10, infinite, orientation, gestureOrientation: orientation === "horizontal" ? "both" : "vertical", autoRaf: true, autoToggle: true, anchors: true, allowNestedScroll: true, wrapper: wrapperRef.current, content: contentRef.current, syncTouch: Boolean(infinite) || orientation === "horizontal", stopInertiaOnNavigate: true });
    lenisRef.current = lenis;
    let lenisSnap;
    if (snap && snap.snaps.length > 0) {
      lenisSnap = new Snap(lenis, { type: snap.type, distanceThreshold: snap.threshold + "%" });
      snap.snaps.forEach((item) => {
        if (!item.target?.current)
          return;
        const id = item.target.current.id;
        const elements = lenis.rootElement.querySelectorAll(`#${id}`);
        elements.forEach((element) => {
          lenisSnap.addElement(element, { align: item.align });
        });
      });
    }
    __dai_window.lenis = lenis;
    __dai_window.lenisSnap = snap;
    return () => {
      if (lenis)
        lenis.destroy();
      if (lenisSnap)
        lenisSnap.destroy();
    };
  }, [smooth, infinite, orientation, intensity, children, snap, isStaticRenderer]);
  return /* @__PURE__ */ _jsxs(_Fragment, { children: [/* @__PURE__ */ _jsx("style", { children: `html.lenis,
html.lenis body {
  height: auto;
}

.lenis:not(.lenis-autoToggle).lenis-stopped {
  overflow: clip;
}

.lenis [data-lenis-prevent],
.lenis [data-lenis-prevent-wheel],
.lenis [data-lenis-prevent-touch],
.lenis [data-lenis-prevent-vertical],
.lenis [data-lenis-prevent-horizontal] {
  overscroll-behavior: contain;
}

.lenis.lenis-smooth iframe {
  pointer-events: none;
}

.lenis.lenis-autoToggle {
  transition-property: overflow;
  transition-duration: 1ms;
  transition-behavior: allow-discrete;
}` }), children && /* @__PURE__ */ _jsx(_Fragment, { children: /* @__PURE__ */ _jsx("div", { ref: wrapperRef, style: orientation === "horizontal" ? { overflowX: "auto", width: "100%" } : { overflowY: "auto", height: "100%" }, children: /* @__PURE__ */ _jsx("div", { ref: contentRef, style: { width: "100%" }, children: Children.map(children, (child) => /* @__PURE__ */ isValidElement(child) ? /* @__PURE__ */ cloneElement(child, { style: { ...child.props.style, width: "100%" } }) : child) }) }) })] });
}
Component.displayName = "Lenis";
addPropertyControls(Component, { smooth: { type: ControlType.Boolean, title: "Smooth", defaultValue: true }, intensity: { type: ControlType.Number, title: "Intensity", defaultValue: 12, step: 1, min: 1, max: 100, hidden(props) {
  return props.smooth === false;
}, description: "This will be ignored on mobile." }, infinite: { type: ControlType.Boolean, title: "Infinite", defaultValue: false, hidden(props) {
  return props.smooth === false;
} }, orientation: { type: ControlType.Enum, defaultValue: "vertical", displaySegmentedControl: true, options: ["vertical", "horizontal"], optionTitles: ["Vertical", "Horizontal"], hidden(props) {
  return props.smooth === false;
} }, children: { type: ControlType.ComponentInstance, title: "Content" }, snap: { type: ControlType.Object, optional: true, description: "Cooked and served by [darkroom.engineering](https://darkroom.engineering).", controls: { type: { type: ControlType.Enum, defaultValue: "proximity", displaySegmentedControl: true, segmentedControlDirection: "vertical", options: ["proximity", "mandatory", "lock"], optionTitles: ["Proximity", "Mandatory", "Lock"] }, threshold: { type: ControlType.Number, defaultValue: 50, min: 0, max: 100, unit: "%", hidden: (props) => {
  return props.snap.type === "mandatory";
} }, snaps: { type: ControlType.Array, control: { type: ControlType.Object, controls: { target: { title: "Target", type: ControlType.ScrollSectionRef }, align: { type: ControlType.Enum, defaultValue: "center", displaySegmentedControl: true, segmentedControlDirection: "horizontal", options: ["start", "center", "end"], optionIcons: ["align-top", "align-middle", "align-bottom"] } } } } } } });
var __FramerMetadata__ = { "exports": { "default": { "type": "reactComponent", "name": "Component", "slots": ["children"], "annotations": { "framerContractVersion": "1", "framerSupportedLayoutWidth": "any", "framerDisableUnlink": "", "framerSupportedLayoutHeight": "any" } }, "__FramerMetadata__": { "type": "variable" } } };
export {
  __FramerMetadata__,
  Component as default
};
