"use client";

import { useEffect, useRef } from "react";
import type * as THREE_T from "three";
import { drawSchematicTile } from "@/lib/schematicTile";
import { allProjects, featuredProjects } from "@/data/projects";
import type { ProjectRecord } from "@/data/types";

/**
 * A slowly rotating sphere whose tiles are Nidhish's own architecture
 * schematics, each drawn to a canvas and used as a texture.
 *
 * The object is made of the work rather than decorating it. Scroll pulls the
 * camera back and lifts the sphere; the pointer parallaxes it. Under reduced
 * motion a single still frame is rendered, and below 760px the import never
 * happens at all.
 */

const TILE_W = 320;
const TILE_H = 200;
const COUNT = 30;

/** Even distribution on a sphere, so tiles do not clump at the poles. */
function fibonacciSphere(i: number, n: number, radius: number) {
  const offset = 2 / n;
  const increment = Math.PI * (3 - Math.sqrt(5));
  const y = i * offset - 1 + offset / 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const phi = i * increment;
  return { x: Math.cos(phi) * r * radius, y: y * radius, z: Math.sin(phi) * r * radius };
}

/** Featured work first, then a spread across the rest of the register. */
function pickProjects(): ProjectRecord[] {
  const picked: ProjectRecord[] = [...featuredProjects];
  const seen = new Set(picked.map((p) => p.ref));
  const rest = allProjects.filter((p) => !seen.has(p.ref));
  const stride = Math.max(1, Math.floor(rest.length / Math.max(1, COUNT - picked.length)));
  for (let i = 0; i < rest.length && picked.length < COUNT; i += stride) {
    picked.push(rest[i]);
  }
  return picked.slice(0, COUNT);
}

export default function WorkSphere() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (window.innerWidth < 760) {
      el.dataset.fallback = "true";
      return;
    }

    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (disposed || !el) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dpr = Math.min(window.devicePixelRatio, 2);

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(dpr);
      renderer.setSize(el.clientWidth, el.clientHeight);
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, el.clientWidth / el.clientHeight, 0.1, 200);
      camera.position.set(0, 0, 30);

      const root = new THREE.Group();
      scene.add(root);

      const css = (name: string, fallback: string) =>
        getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

      const palette = () => ({
        bg: css("--tile-bg", "#14100c"),
        line: css("--tile-line", "rgba(255,255,255,0.22)"),
        node: css("--tile-node", "#f2ece4"),
        accent: css("--accent", "#ff6a1f"),
      });

      const projects = pickProjects();
      const textures: THREE_T.CanvasTexture[] = [];
      const materials: THREE_T.MeshBasicMaterial[] = [];
      const canvases: HTMLCanvasElement[] = [];

      const paint = () => {
        const pal = palette();
        projects.forEach((p, i) => {
          const c = canvases[i];
          const ctx = c.getContext("2d");
          if (!ctx) return;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          drawSchematicTile(ctx, p.architecture, TILE_W, TILE_H, pal, p.title);
          textures[i].needsUpdate = true;
        });
      };

      const RADIUS = 11;
      const geo = new THREE.PlaneGeometry(3.4, 2.15);

      projects.forEach((p, i) => {
        const c = document.createElement("canvas");
        c.width = TILE_W * dpr;
        c.height = TILE_H * dpr;
        canvases.push(c);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        textures.push(tex);

        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          side: THREE.DoubleSide,
        });
        materials.push(mat);

        const mesh = new THREE.Mesh(geo, mat);
        const pos = fibonacciSphere(i, projects.length, RADIUS);
        mesh.position.set(pos.x, pos.y, pos.z);
        // Face outward from the centre, so every tile is readable from outside.
        mesh.lookAt(pos.x * 2, pos.y * 2, pos.z * 2);
        root.add(mesh);
      });

      paint();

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
        renderer.setSize(el.clientWidth, el.clientHeight);
        camera.aspect = el.clientWidth / el.clientHeight;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const mo = new MutationObserver(() => {
        paint();
        if (reduced) renderer.render(scene, camera);
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
      io.observe(el);

      const dispose = () => {
        ro.disconnect();
        io.disconnect();
        mo.disconnect();
        geo.dispose();
        materials.forEach((m) => m.dispose());
        textures.forEach((t) => t.dispose());
        renderer.dispose();
        if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
      };

      if (reduced) {
        root.rotation.set(0.15, 0.4, 0);
        renderer.render(scene, camera);
        cleanup = dispose;
        return;
      }

      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });

      let raf = 0;
      let last = performance.now();
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (!visible) return;

        pointerX += (targetX - pointerX) * 0.035;
        pointerY += (targetY - pointerY) * 0.035;

        const s = Math.min(scroll / 800, 1);
        root.rotation.y += dt * 0.11;
        root.rotation.x = -0.12 + pointerY * 0.22;
        root.position.y = s * 7;
        camera.position.z = 30 + s * 9;
        camera.position.x = pointerX * 1.6;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(loop);

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("scroll", onScroll);
        dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return <div ref={host} className="sphere-canvas" aria-hidden="true" />;
}
