import { createFlight } from "./flight.js";
import * as T from "three";
import {
  CSS3DObject,
  CSS3DRenderer,
} from "three/addons/renderers/CSS3DRenderer.js";

// Match Three.js world space to CSS pixels. Subpixel gaps between the front
// and back planes otherwise become unreliable on downscaled mobile views.
const pixels = 200;
function plane(parent, cls, w, h, x, y, z, rx = 0, ry = 0) {
  const surface = document.createElement("div");
  surface.className = "surface " + cls;
  surface.style.width = w * pixels + "px";
  surface.style.height = h * pixels + "px";
  const obj = new CSS3DObject(surface);
  obj.scale.setScalar(1 / pixels);
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, 0);
  parent.add(obj);
  return surface;
}
function laptop(screenArt) {
  const pc = new T.Group(),
    lid = new T.Group();
  pc.add(lid);
  lid.position.set(0, -1.17, -1.02);
  const front = plane(lid, "lid", 4.34, 2.82, 0, 1.41, 0.036);
  front.append(screenArt);
  plane(lid, "metal backplate", 4.34, 2.82, 0, 1.41, -0.035, 0, Math.PI);
  plane(lid, "edge", 4.24, 0.08, 0, 2.812, 0, -Math.PI / 2);
  for (const sign of [-1, 1])
    plane(
      lid,
      "edge",
      0.076,
      2.71,
      2.165 * sign,
      1.41,
      0,
      0,
      (sign * Math.PI) / 2,
    );
  const deck = plane(pc, "deck", 4.34, 2.65, 0, -1.17, 0.3, -Math.PI / 2);
  const keys = document.createElement("div");
  keys.className = "keys";
  const legends = [
    "esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 – +",
    "~ 1 2 3 4 5 6 7 8 9 0 - = ← del",
    "⇥ Q W E R T Y U I O P [ ] | ↵",
    '⇪ A S D F G H J K L : " { } ↵',
    "⇧ Z X C V B N M , . / < ↑ > ⇧",
    "fn ctrl alt ⌘ _ ⌘ alt ← ↓ →",
  ];
  for (const legend of legends.join(" ").split(" ")) {
    const key = document.createElement("i");
    key.textContent = legend === "_" ? "" : legend;
    keys.append(key);
  }
  deck.append(keys);
  plane(pc, "edge lip", 4.34, 0.125, 0, -1.23, 1.625);
  // The camera always stays above the keyboard, even during the spin.
  // Omit the hidden underside so it cannot paint over the deck on Android.
  plane(pc, "edge hinge", 4.34, 0.125, 0, -1.23, -1.025, 0, Math.PI);
  for (const s of [-1, 1])
    plane(
      pc,
      "edge ports",
      2.65,
      0.125,
      2.168 * s,
      -1.23,
      0.3,
      0,
      (s * Math.PI) / 2,
    );
  return { pc, lid };
}
function mobile(screenArt) {
  const phone = new T.Group();
  plane(phone, "handset", 2.2, 4.5, 0, 0, 0.132).append(screenArt);
  const back = plane(
    phone,
    "metal shell",
    2.19,
    4.49,
    0,
    0,
    -0.132,
    0,
    Math.PI,
  );
  for (let i = 0; i < 3; i++) back.append(document.createElement("b"));
  for (const s of [-1, 1]) {
    plane(
      phone,
      "edge side",
      0.26,
      3.97,
      1.096 * s,
      0,
      0,
      0,
      (s * Math.PI) / 2,
    );
    plane(phone, "edge", 1.67, 0.26, 0, 2.248 * s, 0, (-s * Math.PI) / 2);
    for (const t of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const a = ((k + 0.5) * Math.PI) / 10;
        const corner = plane(
          phone,
          "edge",
          0.087,
          0.266,
          s * (0.83 + 0.266 * Math.cos(a)),
          t * (1.98 + 0.266 * Math.sin(a)),
          0,
        );
        corner.style.transformStyle = "preserve-3d";
        phone.children
          .at(-1)
          .rotation.set(
            -Math.PI / 2,
            0,
            -s * t * (Math.PI / 2 - a) + (t === 1 ? 0 : Math.PI),
            "ZXY",
          );
      }
    }
  }
  return phone;
}
export async function create(host, reduced) {
  // Use pre-rendered screen art so Android can composite the moving surfaces.
  const web = new Image(), app = new Image();
  web.src = "summit.webp";
  web.alt = "Summit trekking website";
  app.src = "pace.webp";
  app.alt = "Pace activity dashboard";
  await Promise.all([web.decode(), app.decode()]);
  const example = (which) => (which ? web : app).cloneNode();
  const { pc, lid } = laptop(web);
  const phone = mobile(app);
  const views = [pc, phone].map((model, index) => {
    const mount = host[index];
    const renderer = new CSS3DRenderer();
    mount.append(renderer.domElement);
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(37, 1, 1, 100 * pixels);
    scene.scale.setScalar(pixels);
    scene.add(model);
    camera.position.set(0, 0.14 * pixels, (index ? 8.32 : 9.55) * pixels);
    camera.lookAt(0, 0, 0);
    const flight =
      index === 0
        ? createFlight(mount, renderer, camera, pc, lid, reduced, pixels)
        : null;
    let rotation = 0,
      drag = null,
      target = 0,
      frame = 0,
      progress = null,
      goal = 0,
      changed = 0,
      last = 0;
    // CSS3DObject faces point along their local +Z. Cull back faces explicitly
    // before compositing, including the ports on the far edge of the laptop.
    const surfaces = [];
    model.traverse((part) => {
      if (part.isCSS3DObject) surfaces.push(part);
    });
    const normal = new T.Vector3(),
      toEye = new T.Vector3();
    function draw() {
      if (flight) {
        if (!flight.pose(progress ?? goal, rotation)) return;
      } else {
        const t = reduced.matches
          ? 0
          : Math.min(1, Math.max(0, (1.94 - goal) / 0.88));
        phone.rotation.set(
          0.045,
          -0.32 + t * t * (3 - 2 * t) * 0.86 + rotation,
          -0.105,
        );
      }
      scene.updateMatrixWorld();
      for (const face of surfaces) {
        normal.setFromMatrixColumn(face.matrixWorld, 2);
        toEye.setFromMatrixPosition(face.matrixWorld).sub(camera.position);
        face.visible = normal.dot(toEye) < 0;
      }
      renderer.render(scene, camera);
    }
    function tick(now) {
      frame = 0;
      const dt = last ? Math.min(120, now - last) : 16;
      last = now;
      const damping = 1 - Math.exp(-dt / 51);
      rotation += (target - rotation) * damping;
      if (Math.abs(rotation - target) < 0.001) rotation = target;
      if (progress === null || reduced.matches || !flight) progress = goal;
      else {
        // Keep fast flicks legible without accumulating independent timelines.
        const step = (goal - progress) * damping;
        progress += Math.max(-dt * 0.0035, Math.min(dt * 0.0035, step));
        if (
          Math.abs(progress - goal) < 0.0002 ||
          (now - changed > 530 && Math.abs(progress - goal) < 0.008)
        )
          progress = goal;
      }
      draw();
      if (rotation !== target || progress !== goal)
        frame = requestAnimationFrame(tick);
      else last = 0;
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function turn(angle) {
      target = angle;
      request();
    }
    function resize() {
      if (flight) flight.measure();
      else renderer.setSize(mount.clientWidth, mount.clientHeight);
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    if (flight) observer.observe(flight.layer);
    reduced.addEventListener("change", resize);
    resize();
    // A vertical gesture is always owned by the browser.
    mount.onpointerdown = (e) => {
      if (!reduced.matches && e.isPrimary && e.button === 0)
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, locked: false };
    };
    mount.onpointermove = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y;
      if (!drag.locked) {
        if (Math.hypot(x, y) < 10) return;
        if (Math.abs(x) < 1.5 * Math.abs(y)) {
          drag = null;
          return;
        }
        drag.locked = true;
        mount.setPointerCapture(e.pointerId);
      }
      turn(Math.max(-0.85, Math.min(0.85, x * 0.008)));
    };
    function release(e) {
      if (drag?.id !== e.pointerId) return;
      if (drag.locked) turn(0);
      drag = null;
    }
    mount.onlostpointercapture =
      mount.onpointercancel =
      mount.onpointerup =
        release;
    mount.onpointerleave = (e) => {
      if (!drag?.locked) release(e);
    };
    mount.style.cursor = "grab";
    return (p) => {
      if (goal === p && progress !== null) return;
      goal = p;
      changed = performance.now();
      if (!flight && p > 2 && progress > 2) return;
      request();
    };
  });
  return {
    example,
    move(p) {
      for (const update of views) update(p);
    },
  };
}
