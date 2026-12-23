"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { PROJECTS, projectsFor, type ProjectItem } from "@/src/data/projects";
import { useProjectStageStore as store } from "@/src/store/useProjectStageStore";
import { cardFragmentShader, cardVertexShader } from "./shaders";
import { galleryInput } from "./galleryInput";
import styles from "../projects.module.css";

interface CanvasProps {
  galleryArea: RefObject<HTMLDivElement | null>;
  focusArea: RefObject<HTMLDivElement | null>;
  onUnavailable: () => void;
  onReady: () => void;
}

const WIDTH = 1.6;
const DEPTH = 4.4;
const { lerp, clamp, euclideanModulo } = THREE.MathUtils;

function makeCard(project: ProjectItem, geometry: THREE.PlaneGeometry) {
  const uniforms = {
    uImage: { value: null as THREE.Texture | null },
    uImageSize: { value: new THREE.Vector2(1, 1) },
    uPlaneSize: { value: new THREE.Vector2(WIDTH, 1) },
    uVelocity: { value: 0 },
    uHover: { value: 0 },
    uFlatten: { value: 0 },
    uReveal: { value: 1 },
    uOpacity: { value: 1 },
    uLight: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: cardVertexShader, fragmentShader: cardFragmentShader,
    transparent: true, depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  return { project, uniforms, mesh, push: 0, loaded: false };
}

type Card = ReturnType<typeof makeCard>;

export default function ProjectsCanvas({ galleryArea, focusArea, onUnavailable, onReady }: CanvasProps) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = mount.current;
    const slot = galleryArea.current;
    const preview = focusArea.current;
    if (!host || !slot || !preview) return;

    const canvas = document.createElement("canvas");
    const options = { antialias: true, alpha: true, powerPreference: "high-performance" } as const;
    let renderer: THREE.WebGLRenderer;
    try {
      if (!canvas.getContext("webgl2", options)) return onUnavailable();
      renderer = new THREE.WebGLRenderer({ canvas, ...options });
    } catch {
      return onUnavailable();
    }
    host.appendChild(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 50);
    const geometry = new THREE.PlaneGeometry(WIDTH, 1, 48, 12);
    const loader = new THREE.TextureLoader();
    const cards = PROJECTS.map((project) => makeCard(project, geometry));
    scene.add(...cards.map((card) => card.mesh));

    let visible: Card[] = [];
    let hovered: Card | undefined;
    let disposed = false;
    let ready = false;
    let publishing = false;
    let frame = 0;
    let lastTime = 0;
    let width = 0, height = 0, cardWidth = 0, centerX = 0, centerY = 0;
    let focusWidth = 0, focusX = 0, focusY = 0, stride = 0;
    const view = { focus: 0 };
    let flight: gsap.core.Timeline | undefined;
    let entrance: gsap.core.Tween | undefined;
    const pointer = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    const colors = [new THREE.Color(), new THREE.Color()];
    const targets = [new THREE.Color(), new THREE.Color()];

    // Draw on demand. The static gallery and the open inspector both sleep.
    function invalidate() {
      if (!disposed && !frame) frame = requestAnimationFrame(render);
    }

    function fail() {
      if (!disposed) onUnavailable();
    }
    canvas.addEventListener("webglcontextlost", fail);
    renderer.debug.onShaderError = fail;

    function load(card: Card) {
      if (card.uniforms.uImage.value) return;
      const texture = loader.load(card.project.image, (result) => {
        if (disposed) return;
        card.uniforms.uImageSize.value.set(result.image.width, result.image.height);
        card.loaded = true;
        invalidate();
      }, undefined, fail);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      card.uniforms.uImage.value = texture;
    }

    function hit(x: number, y: number) {
      const rect = canvas.getBoundingClientRect();
      pointer.set((x - rect.left) / rect.width * 2 - 1, 1 - (y - rect.top) / rect.height * 2);
      ray.setFromCamera(pointer, camera);
      const [first] = ray.intersectObjects(visible.filter((c) => c.mesh.visible).map((c) => c.mesh), false);
      return first && visible.find((card) => card.mesh === first.object);
    }

    function setHover(card?: Card) {
      if (hovered === card) return;
      if (hovered) {
        gsap.to(hovered.uniforms.uHover, { value: 0, duration: 0.3, overwrite: true, onUpdate: invalidate });
      }
      hovered = card;
      canvas.style.cursor = card ? "pointer" : "grab";
      if (card) {
        gsap.to(card.uniforms.uHover, { value: 1, duration: 0.38, overwrite: true, onUpdate: invalidate });
      }
    }

    const motion = galleryInput(canvas, {
      invalidate,
      enabled: () => !store.getState().selectedProjectId && !view.focus,
      hover: (x, y) => setHover(hit(x, y)),
      clearHover: () => setHover(),
      pick: (x, y) => {
        const card = hit(x, y);
        if (card) store.getState().openProject(card.project.id);
      },
    });

    const resize = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      // Cap center 3D card width so screenshot text stays crisp and side cards frame cleanly inside the editor pane.
      const maxFraction = slot.clientWidth < width ? 0.82 : width < 560 ? 0.78 : 0.56;
      cardWidth = Math.min(620, slot.clientWidth * maxFraction, Math.max(100, slot.clientHeight - 24) * WIDTH);
      centerX = slot.offsetLeft + slot.clientWidth / 2;
      centerY = slot.offsetTop + slot.clientHeight / 2;
      focusWidth = Math.min(preview.clientWidth * 0.92, preview.clientHeight * 0.9 * WIDTH);
      focusX = preview.clientWidth / 2;
      focusY = preview.clientHeight / 2;
      stride = WIDTH * (1 + clamp(22 / cardWidth, 0.045, 0.1));
      motion.setStride(cardWidth * stride / WIDTH * host.getBoundingClientRect().width / width);
      invalidate();
    };

    function palette(index: number) {
      visible[index].project.palette.forEach((color, i) => {
        targets[i].set(color);
        if (!ready) colors[i].copy(targets[i]);
      });
      invalidate();
    }

    function filter() {
      const { activeFilter, activeIndex } = store.getState();
      entrance?.kill();
      motion.reset(activeIndex);
      cards.forEach(({ mesh }) => { mesh.visible = false; });
      const filtered = projectsFor(activeFilter);
      visible = cards.filter(({ project }) => filtered.includes(project));
      palette(activeIndex);
      load(visible[activeIndex]);
      const order = [0, 1, visible.length - 1, ...visible.map((_, i) => i).slice(2, -1)];
      entrance = gsap.fromTo(order.map((i) => visible[i].uniforms.uReveal), { value: 0 }, {
        value: 1, stagger: 0.045, ease: "power3.out", duration: 0.42, onUpdate: invalidate,
      });
    }

    function inspect(id: string | null) {
      if (!id) {
        flight?.reverse();
        return;
      }
      flight?.kill();
      const card = visible.find((c) => c.project.id === id)!;
      const others = visible.filter((c) => c !== card);
      // Animate a normalized dolly so resizing an open drawer reframes the shot.
      flight = gsap.timeline({
        defaults: { duration: 0.32, ease: "power2.out" },
        onUpdate: invalidate,
      });
      flight.to(view, { focus: 1 }, 0)
        .to(card.uniforms.uFlatten, { value: 1 }, 0)
        .to(others, { push: 0.78 }, 0)
        .to(others.map((other) => other.uniforms.uOpacity), { value: 0.045 }, 0);
    }

    const render = (time: number) => {
      frame = 0;
      if (!width || !height) return;
      const dt = clamp((time - lastTime) / 1000, 1 / 240, 1 / 30);
      lastTime = time;
      let changing = motion.tick(dt);
      const count = visible.length;
      const centered = euclideanModulo(Math.round(motion.position), count);
      const state = store.getState();
      if (!motion.directed && !state.selectedProjectId && centered !== state.activeIndex && !view.focus) {
        publishing = true;
        state.setActiveIndex(centered);
        publishing = false;
      }

      colors.forEach((color, i) => {
        color.lerp(targets[i], 1 - Math.exp(-6 * dt));
        if (Math.abs(color.r - targets[i].r) + Math.abs(color.g - targets[i].g) +
            Math.abs(color.b - targets[i].b) > 0.001) changing = true;
        else color.copy(targets[i]);
        host.style.setProperty(i === 0 ? "--light" : "--shade", "#" + color.getHexString());
      });

      const focus = view.focus;
      const scale = lerp(cardWidth, focusWidth, focus) / WIDTH;
      const distance = DEPTH * cardWidth / (WIDTH * scale);
      camera.position.set((width / 2 - focusX) * focus / scale, 0, distance);
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height * WIDTH / (2 * cardWidth * DEPTH)));
      camera.setViewOffset(width, height, (width / 2 - centerX) * (1 - focus),
        height / 2 - lerp(centerY, focusY, focus), width, height);
      visible.forEach((card, index) => {
        const { mesh, uniforms } = card;
        const relative = euclideanModulo(index - motion.position + count / 2, count) - count / 2;
        const amount = Math.abs(relative);
        if (amount < 1.85) load(card);
        mesh.visible = card.loaded && amount < 1.98;
        if (!mesh.visible) return;
        const side = Math.min(1, amount);
        // Max ~18deg (0.31 rad) tilt so neighboring card titles remain legible.
        const angle = Math.sign(relative) * side * 0.31;
        // Keep the inside edge of each wing near its neighbor while the outer edge recedes.
        mesh.position.set(relative * stride - Math.sign(relative) * (1 - Math.cos(angle)) * WIDTH / 2,
          0, -0.32 * side * side - card.push);
        mesh.rotation.y = angle;
        mesh.renderOrder = 10 - amount;
        uniforms.uVelocity.value = motion.velocity;
        uniforms.uLight.value = lerp(1, 0.5, side);
      });
      renderer.render(scene, camera);
      if (!ready && visible[centered].loaded) {
        ready = true;
        onReady();
      }
      if (changing) invalidate();
    };

    filter();
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    observer.observe(slot);
    observer.observe(preview);
    window.addEventListener("resize", resize);
    const unsubscribe = store.subscribe((state, previous) => {
      if (state.activeFilter !== previous.activeFilter) filter();
      else if (state.activeIndex !== previous.activeIndex || state.selectedProjectId !== previous.selectedProjectId) {
        if (!publishing) motion.goTo(state.activeIndex, visible.length);
        palette(state.activeIndex);
      }
      if (state.selectedProjectId !== previous.selectedProjectId) inspect(state.selectedProjectId);
    });
    if (store.getState().selectedProjectId) inspect(store.getState().selectedProjectId);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      unsubscribe();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", fail);
      motion.dispose();
      entrance?.kill();
      flight?.kill();
      cards.forEach(({ uniforms, mesh }) => {
        gsap.killTweensOf(uniforms.uHover);
        uniforms.uImage.value?.dispose();
        mesh.material.dispose();
      });
      geometry.dispose();
      scene.clear();
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
      canvas.remove();
    };
  }, [galleryArea, focusArea, onReady, onUnavailable]);

  return <div className={styles.canvas} ref={mount} aria-hidden="true" />;
}
