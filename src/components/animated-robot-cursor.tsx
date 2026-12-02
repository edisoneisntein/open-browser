"use client";

import { useEffect, useRef } from "react";

const ROOT_CLASS = "has-animated-robot-cursor";
const PRESSED_CLASS = "has-animated-robot-cursor-pressed";

type RobotCursorState =
  | "idle"
  | "hover"
  | "pressed"
  | "dragging"
  | "loading"
  | "success"
  | "error";

type AutomaticCursorState = "idle" | "hover" | "pressed" | "dragging";

const ROBOT_CURSOR_STATES = new Set<string>([
  "idle",
  "hover",
  "pressed",
  "dragging",
  "loading",
  "success",
  "error",
]);

const INTERACTIVE_SELECTOR = [
  "a[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "summary",
  "label",
  "[role='button']",
  "[role='link']",
  "[role='checkbox']",
  "[role='radio']",
  "[role='switch']",
  "[role='tab']",
  "[role='menuitem']",
  "[role='option']",
  "[contenteditable='true']",
  "[draggable='true']",
].join(",");

export function AnimatedRobotCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const cursor = cursorRef.current;

    if (!cursor) return;

    const targetRef = { x: 0, y: 0 };
    const positionRef = { x: 0, y: 0 };
    const velocityRef = { x: 0, y: 0 };
    const pressStartRef = { x: 0, y: 0 };

    let automaticState: AutomaticCursorState = "idle";
    let forcedState: RobotCursorState | null = null;
    let isPressing = false;
    let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const applyState = () => {
      const state = forcedState ?? automaticState;
      cursor.dataset.state = state;
    };

    const isInteractiveTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest(INTERACTIVE_SELECTOR));
    };

    const render = (x: number, y: number) => {
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };

    const stopLoop = () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };

    const startLoop = () => {
      if (frameRef.current !== null) return;

      let lastTime = window.performance.now();

      const step = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.032);
        lastTime = now;

        if (reducedMotion) {
          positionRef.x = targetRef.x;
          positionRef.y = targetRef.y;
          velocityRef.x = 0;
          velocityRef.y = 0;
        } else {
          const stiffness = 170;
          const damping = 22;

          velocityRef.x += ((targetRef.x - positionRef.x) * stiffness - velocityRef.x * damping) * dt;
          velocityRef.y += ((targetRef.y - positionRef.y) * stiffness - velocityRef.y * damping) * dt;

          positionRef.x += velocityRef.x * dt;
          positionRef.y += velocityRef.y * dt;
        }

        render(positionRef.x, positionRef.y);

        const settled =
          reducedMotion ||
          (Math.abs(targetRef.x - positionRef.x) < 0.1 &&
            Math.abs(targetRef.y - positionRef.y) < 0.1 &&
            Math.abs(velocityRef.x) < 0.1 &&
            Math.abs(velocityRef.y) < 0.1);

        if (settled) {
          frameRef.current = null;
        } else {
          frameRef.current = window.requestAnimationFrame(step);
        }
      };

      frameRef.current = window.requestAnimationFrame(step);
    };

    const show = () => {
      cursor.hidden = false;
      root.classList.add(ROOT_CLASS);
      applyState();
      startLoop();
    };

    const hide = () => {
      cursor.hidden = true;
      cursor.dataset.state = "idle";
      root.classList.remove(ROOT_CLASS);
      root.classList.remove(PRESSED_CLASS);
      automaticState = "idle";
      isPressing = false;
      stopLoop();
    };

    const addRipple = () => {
      if (reducedMotion) return;

      const ripple = document.createElement("span");
      ripple.className = "animated-robot-cursor__ripple";
      ripple.setAttribute("aria-hidden", "true");

      const remove = () => ripple.remove();
      ripple.addEventListener("animationend", remove, { once: true });
      window.setTimeout(remove, 900);

      cursor.appendChild(ripple);
    };

    const updateTarget = (event: PointerEvent) => {
      targetRef.x = event.clientX;
      targetRef.y = event.clientY;

      if (!positionRef.x && !positionRef.y) {
        positionRef.x = event.clientX;
        positionRef.y = event.clientY;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        hide();
        return;
      }

      updateTarget(event);
      show();

      if (isPressing && event.buttons !== 0) {
        const dx = event.clientX - pressStartRef.x;
        const dy = event.clientY - pressStartRef.y;

        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          automaticState = "dragging";
          root.classList.remove(PRESSED_CLASS);
          applyState();
        }
      } else if (!isPressing) {
        automaticState = isInteractiveTarget(event.target) ? "hover" : "idle";
        applyState();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      isPressing = true;
      pressStartRef.x = event.clientX;
      pressStartRef.y = event.clientY;

      updateTarget(event);
      show();

      automaticState = "pressed";
      root.classList.add(PRESSED_CLASS);
      applyState();
      addRipple();
    };

    const onPointerUp = (event: PointerEvent) => {
      isPressing = false;
      root.classList.remove(PRESSED_CLASS);
      automaticState = isInteractiveTarget(event.target) ? "hover" : "idle";
      applyState();
      startLoop();
    };

    const onPointerCancel = () => {
      isPressing = false;
      root.classList.remove(PRESSED_CLASS);
      automaticState = "idle";
      applyState();
      startLoop();
    };

    const onDragStart = () => {
      automaticState = "dragging";
      root.classList.remove(PRESSED_CLASS);
      applyState();
    };

    const onDragEnd = () => {
      isPressing = false;
      automaticState = "idle";
      applyState();
    };

    const onRobotCursorState = (event: Event) => {
      const detail = (event as CustomEvent<RobotCursorState | null>).detail;

      if (detail === null) {
        forcedState = null;
      } else if (ROBOT_CURSOR_STATES.has(detail)) {
        forcedState = detail;
      }

      applyState();
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;

      if (reducedMotion) {
        positionRef.x = targetRef.x;
        positionRef.y = targetRef.y;
        velocityRef.x = 0;
        velocityRef.y = 0;
        render(positionRef.x, positionRef.y);
        stopLoop();
      } else {
        startLoop();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerCancel, { passive: true });
    window.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    window.addEventListener("dragstart", onDragStart, { passive: true });
    window.addEventListener("dragend", onDragEnd, { passive: true });
    window.addEventListener("robot-cursor-state", onRobotCursorState);
    document.addEventListener("mouseleave", hide);
    motionQuery.addEventListener("change", onMotionChange);

    applyState();

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      window.removeEventListener("dragstart", onDragStart);
      window.removeEventListener("dragend", onDragEnd);
      window.removeEventListener("robot-cursor-state", onRobotCursorState);
      document.removeEventListener("mouseleave", hide);
      motionQuery.removeEventListener("change", onMotionChange);
      hide();
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="animated-robot-cursor"
      aria-hidden="true"
      data-state="idle"
      hidden
    >
      <svg
        className="animated-robot-cursor__svg"
        viewBox="0 0 64 64"
        width="40"
        height="40"
        focusable="false"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="animated-robot-cursor-triangle" x1="5" y1="4" x2="59" y2="56">
            <stop offset="0%" stopColor="var(--primary)" />
            <stop offset="100%" stopColor="oklch(0.72 0.19 22)" />
          </linearGradient>
        </defs>

        <path
          className="animated-robot-cursor__triangle"
          d="M32 4 L59 56 H5 Z"
          fill="url(#animated-robot-cursor-triangle)"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        <path
          className="animated-robot-cursor__antenna"
          d="M32 4 V13"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="32" cy="13" r="3" fill="currentColor" />

        <rect
          x="17"
          y="29"
          width="30"
          height="14"
          rx="7"
          fill="oklch(0.12 0.014 260)"
        />
        <g className="animated-robot-cursor__eyes">
          <circle cx="24" cy="36" r="2.4" fill="oklch(0.95 0.006 240)" />
          <circle cx="40" cy="36" r="2.4" fill="oklch(0.95 0.006 240)" />
        </g>
        <path
          d="M25 48 H39"
          stroke="oklch(0.95 0.006 240)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
