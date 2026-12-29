import * as T from "three";

import { createDebris, createGate, createTrails } from "./gate";

export function createLandscape(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const camera = new T.PerspectiveCamera(46, 1, 0.1, 80);
  const scene = new T.Scene();
  const gate = createGate();
  const trails = createTrails();
  const debris = createDebris();
  scene.add(gate, trails, debris.group);
  const dust = new T.BufferGeometry();
  const points = [];
  for (let i = 0; i < 350; i++)
    points.push(
      Math.sin(i * 73.4) * 10,
      Math.cos(i * 45.28) * 5,
      -Math.abs(Math.sin(i * 4.96)) * 12,
    );
  dust.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.022,
      color: 0xcde5ff,
      transparent: true,
      opacity: 0.66,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(motes);
  let w, h;
  function resize() {
    w = canvas.clientWidth || 1;
    h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  return {
    resize,
    render(view, portal, time, x, y) {
      const p = view.travel;
      const inside = portal && portal.radius > 4 && portal.t < 1;
      gate.visible = trails.visible = Boolean(inside);
      const pulse = inside ? Math.sin(portal.t * Math.PI) : 0;
      const cx = inside ? portal.x : w / 2;
      const cy = inside ? portal.y : h / 2;
      const focal = h / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
      camera.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h);
      camera.position.z = inside ? focal / portal.radius : 0;
      debris.update(p, time, x, y, camera.position.z, pulse);
      if (inside) {
        const { t, side, hero } = portal;
        const power = (hero ? 1 : 0.66) * Math.min(1, t * 6, (1 - t) * 12);
        const uniforms = gate.material.uniforms;
        uniforms.phase.value = time * 1.5 + t * 6;
        uniforms.energy.value = power;
        uniforms.hue.value = side * 1.3 + Math.floor(p) * 0.72;
        trails.material.uniforms.energy.value = power * pulse * 0.87;
        trails.rotation.z = side * t * 0.45 + time * 0.025;
        trails.position.z = -1.3;
      }
      motes.position.set(
        (w / 2 - cx) * 8 / focal - x * 0.22,
        (cy - h / 2) * 8 / focal + Math.sin(time * 0.23) * 0.16 + p * 0.23 - y * 0.15,
        camera.position.z - 5.8 + p * 0.64 + pulse * 1.7,
      );
      motes.rotation.z = p * 0.12 + time * 0.005;
      motes.material.opacity = Math.max(0, 1 - Math.max(0, p - 2) / 2) * (0.64 - view.shade * 0.45);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
