"use client";

import { useEffect, useRef } from "react";

/**
 * A WebGL blueprint depth field: receding grid planes with fog and a slow
 * parallax tied to pointer position. It sits behind the hero only, and it
 * never animates when the visitor has asked for reduced motion.
 */
export default function DepthField() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 760) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (disposed || !host) return;

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
      renderer.setSize(host.clientWidth, host.clientHeight);
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const uniforms = {
        uTime: { value: 0 },
        uRes: { value: new THREE.Vector2(host.clientWidth, host.clientHeight) },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uTrace: { value: new THREE.Color(0x7fd4ff) },
        uSignal: { value: new THREE.Color(0xffb23f) },
        uIntensity: { value: 1 },
      };

      const material = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          varying vec2 vUv;
          uniform float uTime;
          uniform vec2 uRes;
          uniform vec2 uPointer;
          uniform vec3 uTrace;
          uniform vec3 uSignal;
          uniform float uIntensity;

          // Distance to the nearest line of a grid with the given spacing.
          float gridLine(vec2 p, float spacing, float width) {
            vec2 g = abs(fract(p / spacing - 0.5) - 0.5) * spacing;
            float d = min(g.x, g.y);
            return 1.0 - smoothstep(0.0, width, d);
          }

          void main() {
            vec2 uv = vUv;
            float aspect = uRes.x / max(uRes.y, 1.0);
            vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

            // Perspective: push the plane away towards the top of the frame.
            float horizon = 0.62;
            float depth = horizon - p.y;
            if (depth < 0.012) {
              gl_FragColor = vec4(0.0);
              return;
            }

            float z = 1.0 / depth;
            vec2 plane = vec2(p.x * z, z * 0.5 + uTime * 0.035);
            plane += uPointer * 0.35 * clamp(z * 0.08, 0.0, 1.2);

            // Clamp the line weight: without this the centre column of the
            // perspective grid widens without bound and reads as a light beam.
            float weight = clamp(z * 0.1, 0.25, 1.1);
            float fine = gridLine(plane, 0.5, 0.012 * weight);
            float coarse = gridLine(plane, 2.5, 0.03 * weight);

            // Fog: fade with distance and towards the frame edges.
            float fog = exp(-depth * -1.0) ;
            fog = smoothstep(0.0, 1.0, clamp(depth * 1.9, 0.0, 1.0));
            float edge = smoothstep(0.0, 0.32, uv.x) * smoothstep(1.0, 0.68, uv.x);
            float vert = smoothstep(0.0, 0.3, uv.y);

            // Fade out the far field so the horizon never saturates.
            float far = smoothstep(0.02, 0.22, depth);
            float g = (fine * 0.45 + coarse * 0.75) * fog * edge * vert * far;

            // A travelling scan that reads as a measuring sweep, not a glow.
            float sweep = smoothstep(0.0, 0.04, abs(fract(plane.y * 0.08 - uTime * 0.05) - 0.5) * 2.0);
            vec3 col = mix(uSignal, uTrace, sweep);

            float a = g * 0.30 * uIntensity;
            gl_FragColor = vec4(col * a, a);
          }
        `,
      });

      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      scene.add(quad);

      let raf = 0;
      const t0 = performance.now();
      let targetX = 0;
      let targetY = 0;

      const onPointer = (e: PointerEvent) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      };

      const readTheme = () => {
        const s = getComputedStyle(document.documentElement);
        const trace = s.getPropertyValue("--trace").trim();
        const signal = s.getPropertyValue("--signal").trim();
        if (trace) uniforms.uTrace.value.set(trace);
        if (signal) uniforms.uSignal.value.set(signal);
        uniforms.uIntensity.value =
          document.documentElement.getAttribute("data-theme") === "light" ? 0.55 : 1;
      };
      readTheme();

      const mo = new MutationObserver(readTheme);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      const resize = () => {
        if (!host) return;
        renderer.setSize(host.clientWidth, host.clientHeight);
        uniforms.uRes.value.set(host.clientWidth, host.clientHeight);
      };
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      let visible = true;
      const io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { threshold: 0 },
      );
      io.observe(host);

      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        uniforms.uTime.value = (performance.now() - t0) / 1000;
        uniforms.uPointer.value.x += (targetX - uniforms.uPointer.value.x) * 0.045;
        uniforms.uPointer.value.y += (targetY - uniforms.uPointer.value.y) * 0.045;
        renderer.render(scene, camera);
      };
      loop();

      window.addEventListener("pointermove", onPointer, { passive: true });

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onPointer);
        ro.disconnect();
        io.disconnect();
        mo.disconnect();
        quad.geometry.dispose();
        material.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        maskImage: "linear-gradient(to bottom, transparent, #000 25%, #000 70%, transparent)",
      }}
    />
  );
}
