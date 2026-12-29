import * as T from "three";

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
    render(view, time, x, y) {
      const p = view.travel;
      camera.position.set(x * 0.22, y * 0.15, 5.8 - p * 0.64);
      motes.rotation.z = p * 0.12 + time * 0.005;
      motes.position.y = Math.sin(time * 0.23) * 0.16 + p * 0.23;
      motes.material.opacity = Math.max(0, 1 - Math.max(0, p - 2) / 2) * (0.64 - view.shade * 0.45);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
