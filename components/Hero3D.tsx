"use client";

import { useEffect, useRef } from "react";
import type * as THREE_T from "three";

/**
 * A slowly rotating three-dimensional system topology: layered nodes joined by
 * connections, with signal pulses travelling along them.
 *
 * It is drawn from the subject matter rather than decoration — the shape is the
 * layered architecture Nidhish designs. Scroll dollies the camera and tilts the
 * lattice; the pointer parallaxes it. With reduced motion requested, a single
 * still frame is rendered and nothing animates.
 */
export default function Hero3D() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    // three.js is ~146 KB brotli. It buys a background effect, which is not
    // worth that on a phone over cellular, so the import is gated rather than
    // merely the render. A CSS wash stands in; see .hero-canvas::after.
    if (window.innerWidth < 760) {
      el.dataset.fallback = "true";
      return;
    }

    (async () => {
      const THREE = await import("three");
      if (disposed || !el) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(el.clientWidth, el.clientHeight);
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, el.clientWidth / el.clientHeight, 0.1, 100);
      camera.position.set(0, 0, 15);

      const root = new THREE.Group();
      scene.add(root);

      // On a wide viewport the copy occupies the left; put the structure right
      // of it rather than behind it.
      const sceneOffset = () => (el.clientWidth > 900 ? 4.2 : 0);
      root.position.x = sceneOffset();

      const readColour = (name: string, fallback: number) => {
        const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        try {
          return v ? new THREE.Color(v) : new THREE.Color(fallback);
        } catch {
          return new THREE.Color(fallback);
        }
      };

      let accent = readColour("--accent", 0x5a9dff);
      let textCol = readColour("--text", 0xeef2f7);

      /* ---- Build the lattice: five layers, fanning outward ---------------- */
      const LAYERS = 5;
      const PER_LAYER = [4, 6, 7, 6, 4];
      const nodes: { pos: THREE_T.Vector3; layer: number }[] = [];

      for (let l = 0; l < LAYERS; l++) {
        const count = PER_LAYER[l];
        const y = (LAYERS / 2 - l) * 2.1;
        const radius = 3.1 + Math.sin((l / (LAYERS - 1)) * Math.PI) * 2.3;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + l * 0.42;
          nodes.push({
            pos: new THREE.Vector3(
              Math.cos(a) * radius,
              y + Math.sin(a * 2) * 0.22,
              Math.sin(a) * radius * 0.62,
            ),
            layer: l,
          });
        }
      }

      /* ---- Nodes as instanced octahedra ----------------------------------- */
      const nodeGeo = new THREE.OctahedronGeometry(0.17, 0);
      const nodeMat = new THREE.MeshBasicMaterial({
        color: textCol,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.InstancedMesh(nodeGeo, nodeMat, nodes.length);
      const dummy = new THREE.Object3D();
      nodes.forEach((n, i) => {
        dummy.position.copy(n.pos);
        dummy.rotation.set(n.layer * 0.4, i * 0.3, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      root.add(mesh);

      /* ---- Connections between adjacent layers ---------------------------- */
      const linkPairs: [THREE_T.Vector3, THREE_T.Vector3][] = [];
      for (let l = 0; l < LAYERS - 1; l++) {
        const from = nodes.filter((n) => n.layer === l);
        const to = nodes.filter((n) => n.layer === l + 1);
        from.forEach((f, i) => {
          // Two downstream links each: enough to read as a system, not a mesh.
          for (let k = 0; k < 2; k++) {
            const t = to[(i * 2 + k) % to.length];
            linkPairs.push([f.pos, t.pos]);
          }
        });
      }

      const linkPts: number[] = [];
      linkPairs.forEach(([a, b]) => {
        linkPts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      });
      const linkGeo = new THREE.BufferGeometry();
      linkGeo.setAttribute("position", new THREE.Float32BufferAttribute(linkPts, 3));
      const linkMat = new THREE.LineBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.26,
      });
      const links = new THREE.LineSegments(linkGeo, linkMat);
      root.add(links);

      /* ---- Signal pulses travelling the connections ------------------------ */
      const PULSES = Math.min(26, linkPairs.length);
      const pulseGeo = new THREE.BufferGeometry();
      const pulsePos = new Float32Array(PULSES * 3);
      pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
      const pulseMat = new THREE.PointsMaterial({
        color: accent,
        size: 0.14,
        transparent: true,
        opacity: 0.95,
        sizeAttenuation: true,
      });
      const pulses = new THREE.Points(pulseGeo, pulseMat);
      root.add(pulses);

      const pulseLink = Array.from({ length: PULSES }, (_, i) =>
        Math.floor((i / PULSES) * linkPairs.length),
      );
      const pulseT = Array.from({ length: PULSES }, () => Math.random());
      const pulseSpeed = Array.from({ length: PULSES }, () => 0.12 + Math.random() * 0.2);

      const writePulses = (dt: number) => {
        for (let i = 0; i < PULSES; i++) {
          pulseT[i] += pulseSpeed[i] * dt;
          if (pulseT[i] > 1) {
            pulseT[i] = 0;
            pulseLink[i] = Math.floor(Math.random() * linkPairs.length);
          }
          const [a, b] = linkPairs[pulseLink[i]];
          const t = pulseT[i];
          pulsePos[i * 3] = a.x + (b.x - a.x) * t;
          pulsePos[i * 3 + 1] = a.y + (b.y - a.y) * t;
          pulsePos[i * 3 + 2] = a.z + (b.z - a.z) * t;
        }
        pulseGeo.attributes.position.needsUpdate = true;
      };
      writePulses(0);

      /* ---- Interaction ----------------------------------------------------- */
      let pointerX = 0;
      let pointerY = 0;
      let targetX = 0;
      let targetY = 0;
      let scroll = 0;

      const onPointer = (e: PointerEvent) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      const onScroll = () => {
        scroll = window.scrollY;
      };

      const resize = () => {
        if (!el) return;
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        root.position.x = sceneOffset();
      };

      const applyTheme = () => {
        accent = readColour("--accent", 0x5a9dff);
        textCol = readColour("--text", 0xeef2f7);
        nodeMat.color.copy(textCol);
        linkMat.color.copy(accent);
        pulseMat.color.copy(accent);
        const light = document.documentElement.getAttribute("data-theme") === "light";
        nodeMat.opacity = light ? 0.5 : 0.85;
        linkMat.opacity = light ? 0.3 : 0.26;
        if (reduced) renderer.render(scene, camera);
      };
      applyTheme();

      const ro = new ResizeObserver(resize);
      ro.observe(el);
      const mo = new MutationObserver(applyTheme);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
      io.observe(el);

      if (reduced) {
        // One still frame, slightly turned so the structure reads in three dimensions.
        root.rotation.set(0.1, 0.5, 0);
        camera.position.x = sceneOffset();
        camera.lookAt(sceneOffset(), 0, 0);
        renderer.render(scene, camera);
      } else {
        window.addEventListener("pointermove", onPointer, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });

        let raf = 0;
        let last = performance.now();
        const loop = (now: number) => {
          raf = requestAnimationFrame(loop);
          const dt = Math.min((now - last) / 1000, 0.05);
          last = now;
          if (!visible) return;

          pointerX += (targetX - pointerX) * 0.04;
          pointerY += (targetY - pointerY) * 0.04;

          // Scroll tilts the lattice forward and pulls the camera in.
          const s = Math.min(scroll / 900, 1);
          root.rotation.y += dt * 0.085;
          root.rotation.x = -0.16 + pointerY * 0.18 + s * 0.45;
          root.position.y = s * 2.2;
          root.rotation.z = pointerX * 0.06;
          camera.position.z = 15 - s * 3.4;
          camera.position.x = sceneOffset() + pointerX * 1.1;
          camera.lookAt(sceneOffset(), 0, 0);

          writePulses(dt);
          renderer.render(scene, camera);
        };
        raf = requestAnimationFrame(loop);

        cleanup = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener("pointermove", onPointer);
          window.removeEventListener("scroll", onScroll);
          ro.disconnect();
          io.disconnect();
          mo.disconnect();
          nodeGeo.dispose();
          nodeMat.dispose();
          linkGeo.dispose();
          linkMat.dispose();
          pulseGeo.dispose();
          pulseMat.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
        };
        return;
      }

      cleanup = () => {
        ro.disconnect();
        io.disconnect();
        mo.disconnect();
        nodeGeo.dispose();
        nodeMat.dispose();
        linkGeo.dispose();
        linkMat.dispose();
        pulseGeo.dispose();
        pulseMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={host}
      className="hero-canvas"
      aria-hidden="true"
    />
  );
}
