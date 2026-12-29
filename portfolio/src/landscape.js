import * as T from "three";

// Translucent orbital glass, with a narrow key light moving along its edge.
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
  const ring = new T.Group();
  scene.add(ring);
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      phase: { value: 0 },
      amount: { value: 1 },
      tint: { value: new T.Color() },
    },
    vertexShader: `varying vec3 n; varying vec3 eye; varying float arc;
  void main(){vec4 pos=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;eye=-pos.xyz;arc=uv.x*6.283185;gl_Position=projectionMatrix*pos;}`,
    fragmentShader: `varying vec3 n;varying vec3 eye;varying float arc;
  uniform float phase; uniform float amount;uniform vec3 tint;
  void main(){float edge=pow(1.-abs(dot(normalize(n),normalize(eye))),1.8);
  float highlight=pow(max(0.,cos(arc*3.+phase)),18.);
  float light=.34+.28*sin(arc*4.-phase)+.34*highlight;
  gl_FragColor=vec4(mix(tint,vec3(1.),edge+highlight*.32),amount*(.05+edge*.86+light*.36));}`,
  });
  ring.add(new T.Mesh(new T.TorusGeometry(1, 0.047, 20, 160), glass));
  const fine = new T.MeshBasicMaterial({
    color: 0xffedcf,
    transparent: true,
    opacity: 0.46,
  });
  ring.add(new T.Mesh(new T.TorusGeometry(1.12, 0.0025, 5, 144), fine));
  const jewel = new T.Mesh(
    new T.OctahedronGeometry(0.064),
    new T.MeshStandardMaterial({
      color: 0xffba6e,
      emissive: 0xa44313,
      metalness: 0.32,
      roughness: 0.19,
    }),
  );
  jewel.position.x = 1.12;
  ring.add(jewel);
  const light = new T.DirectionalLight(0xfff2d9, 4);
  light.position.set(3, 4, 6);
  scene.add(light, new T.AmbientLight(0xffdcac, 1.25));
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
      size: 0.036,
      color: 0xffbe75,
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
      const sweep = Math.sin(p * Math.PI);
      camera.position.set(x * 0.19, y * 0.13, 5.8 - p * 0.68);
      const depth = 5.8 + Math.sin(p * 3.12) * 1.6;
      const height = depth * 2 * Math.tan((23 * Math.PI) / 180);
      const anchor = w < 760 ? 0.78 : 0.69;
      const sunX =
        0.681 * Math.max(w, (h * 16) / 9) -
        (Math.max(w, (h * 16) / 9) - w) * anchor;
      const sunY =
        0.31 * Math.max(h, (w * 9) / 16) -
        (Math.max(h, (w * 9) / 16) - h) * 0.5;
      const start = Math.max(0, 1 - p * 1.65);
      const nx =
        (start * sunX) / w + (1 - start) * (0.5 + 0.31 * Math.cos(p * Math.PI));
      const ny =
        (start * sunY) / h + (1 - start) * (0.49 + 0.22 * Math.sin(p * 2.25));
      ring.position.set(
        (nx - 0.5) * height * camera.aspect,
        (0.5 - ny) * height,
        camera.position.z - depth,
      );
      const scale =
        height *
        Math.min(0.13, (w / h) * 0.16) *
        (1 + Math.pow(Math.abs(sweep), 5) * 4.4);
      ring.scale.setScalar(scale);
      ring.rotation.set(
        0.14 + Math.sin(p * 3.5) * 0.67 + y * 0.06,
        0.26 + Math.sin(p * 4.5) * 1.14 + x * 0.08,
        time * 0.13 + p * 3.5,
      );
      jewel.rotation.set(time * 0.7, p * 3, time * 0.21);
      const fade = 1 - view.shade * 0.9;
      glass.uniforms.amount.value = fade;
      glass.uniforms.phase.value = time * 0.45 + p * 3;
      glass.uniforms.tint.value.setRGB(
        1 - view.night * 0.32,
        0.79,
        0.55 + view.night * 0.45,
      );
      fine.opacity = 0.49 * fade;
      motes.rotation.z = p * 0.34 + time * 0.012;
      motes.position.y = 0.32 * Math.sin(time * 0.31) + sweep;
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
