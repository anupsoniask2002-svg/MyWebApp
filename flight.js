// The flight stays on its own layer. The browser scrolls all reading content.
const clamp = (n) => Math.max(0, Math.min(n, 1));
const ease = (n) => n * n * (3 - 2 * n);

export function createFlight(
  dock,
  renderer,
  camera,
  model,
  lid,
  reduced,
  pixels,
) {
  const layer = document.createElement("div");
  layer.className = "flight";
  layer.setAttribute("aria-hidden", "true");
  const rig = document.createElement("div");
  rig.className = "device aircraft";
  rig.append(renderer.domElement);
  layer.append(rig);
  document.body.append(layer);
  const studio = document.querySelector("#studio .room");
  let track, width, height, side, stationary;
  function measure() {
    stationary = reduced.matches;
    const parent = stationary ? dock : rig;
    if (renderer.domElement.parentElement !== parent)
      parent.append(renderer.domElement);
    layer.hidden = stationary;
    if (stationary) {
      renderer.setSize(dock.clientWidth, dock.clientHeight);
      return;
    }
    width = layer.clientWidth;
    height = layer.clientHeight;
    side = Math.ceil(Math.min(width * 1.09, height * 1.08));
    rig.style.width = side + "px";
    rig.style.height = side + "px";
    renderer.setSize(side, side);
    const rect = dock.getBoundingClientRect();
    const base = studio.getBoundingClientRect();
    const dockX = (rect.left + rect.width / 2) / width;
    const dockY =
      (rect.top +
        scrollY -
        dock.closest("section").offsetTop +
        rect.height / 2) /
      height;
    const deskX = (base.left + base.width * 0.48) / width;
    const deskY = (base.top + scrollY + base.height * 0.39) / height;
    const portrait = dockX < 0.6;
    const x = portrait ? 0.5 : dockX;
    const bank = portrait ? 0.85 : 0.76;
    const rest = rect.width / side;
    // chapter, viewport x/y, apparent size, pitch/yaw/roll, hinge, opacity.
    // Continuous angles keep the same trajectory on a direction reversal.
    const turn = Math.PI * 2;
    track = [
      [0, deskX, deskY, 0.14, 0.34, 0.22, 0.01, 0.1, 0],
      [0.085, deskX, deskY - 0.095, 0.28, 0.44, 0.52, -0.12, 0.49, 1],
      [0.26, portrait ? 0.41 : 0.63, 0.44, 0.75, 0.58, 0.86, -0.24, 0.7, 1],
      [0.49, 0.5, 0.5, 1, 0.12, -0.34, 0.13, -0.25, 1],
      [0.64, 0.61, portrait ? 0.33 : 0.43, 0.8, 0.26, -1.02, 0.24, -0.15, 1],
      [
        0.77,
        bank,
        portrait ? 0.46 : 0.49,
        portrait ? 0.35 : 0.68,
        0.43,
        -1.39,
        0.38,
        0.15,
        portrait ? 0.3 : 1,
      ],
      [0.91, x + 0.05, dockY + 0.08, rest * 0.81, 0.3, -0.77, 0.17, -0.08, 1],
      [1, dockX, dockY, rest, 0.17, -0.31, 0.025, -0.15, 1],
      [1.22, portrait ? 0.4 : 0.63, 0.46, 0.78, 0.43, 0.51, -0.23, 0.1, 1],
      [1.4, 0.43, 0.5, 0.94, 0.4, 2.32, -0.37, 0.36, 1],
      [1.55, 0.54, 0.42, 0.93, 0.32, 4.45, 0.17, 0.13, 1],
      [
        1.7,
        portrait ? 0.61 : 0.68,
        portrait ? 0.27 : 0.43,
        0.69,
        0.16,
        turn - 0.55,
        0.24,
        -0.26,
        1,
      ],
      [
        1.91,
        bank,
        portrait ? 0.14 : 0.36,
        0.28,
        0.55,
        turn + 0.63,
        0.32,
        0.9,
        0.82,
      ],
      [
        2,
        bank + 0.08,
        portrait ? 0.07 : 0.26,
        0.12,
        0.59,
        turn + 0.91,
        0.54,
        1.43,
        0,
      ],
      [
        2.13,
        bank,
        portrait ? 0.69 : 0.59,
        0.29,
        0.65,
        turn + 0.94,
        0.46,
        1.1,
        0.85,
      ],
      [2.32, 0.58, 0.52, 0.72, 0.55, turn + 0.62, 0.25, 0.58, 1],
      [2.5, 0.47, 0.48, 0.98, 0.17, turn - 0.37, -0.08, -0.23, 1],
      [2.69, 0.3, 0.27, 0.59, 0.44, turn - 1.09, -0.41, 0.27, 1],
      [2.88, 0.12, 0.12, 0.31, 0.63, turn - 1.58, -0.5, 0.95, 0.48],
      [3, 0.04, 0.06, 0.12, 0.76, turn - 1.75, -0.53, 1.32, 0],
      [3.13, 0.17, 0.84, 0.3, 0.74, turn - 1.28, -0.32, 1.12, 0.68],
      [3.31, 0.34, 0.69, 0.69, 0.53, turn - 0.86, -0.19, 0.35, 1],
      [3.49, 0.5, 0.52, 0.97, 0.12, turn + 0.28, 0.09, -0.22, 1],
      [
        3.67,
        0.65,
        portrait ? 0.35 : 0.46,
        0.66,
        0.32,
        turn + 1.02,
        0.23,
        -0.11,
        1,
      ],
      [
        3.8,
        bank,
        portrait ? 0.58 : 0.52,
        0.36,
        0.49,
        turn + 1.43,
        0.19,
        0.12,
        portrait ? 0.4 : 1,
      ],
      [
        3.94,
        deskX + 0.07,
        deskY + 0.045,
        0.23,
        0.4,
        turn + 0.4,
        0.05,
        0.22,
        0.9,
      ],
      [4, deskX, deskY, 0.14, 0.34, turn + 0.22, 0.01, 0.1, 0],
    ];
  }
  function pose(p, rotation) {
    if (stationary) {
      camera.position.z = 9.55 * pixels;
      camera.lookAt(0, 0, 0);
      model.rotation.set(0.17, -0.31 + rotation, 0.025);
      lid.rotation.x = -0.15;
      return true;
    }
    const i = track.findIndex((frame) => frame[0] >= p);
    const b = track[Math.max(1, i)],
      a = track[Math.max(0, i - 1)];
    const t = clamp((p - a[0]) / (b[0] - a[0]));
    const before = track[Math.max(0, i - 2)],
      after = track[Math.min(track.length - 1, Math.max(i, 1) + 1)];
    // Cubic interpolation with flat tangents at reversals avoids jerky corners.
    const read = (k) => {
      const d = b[k] - a[k];
      const tangent = (v, w) => (v * w > 0 ? (2 * v * w) / (v + w) : 0);
      return (
        a[k] +
        d * ease(t) +
        t *
          (1 - t) *
          ((1 - t) * tangent(a[k] - before[k], d) -
            t * tangent(d, after[k] - b[k]))
      );
    };
    const alpha = read(8);
    rig.style.opacity = alpha;
    const tx = width * read(1) - side / 2,
      ty = height * read(2) - side / 2;
    rig.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
    camera.position.z = (9.55 * pixels) / read(3);
    camera.lookAt(0, 0, 0);
    model.rotation.set(read(4), read(5) + rotation, read(6), "ZXY");
    lid.rotation.x = read(7);
    return true;
  }
  return { measure, pose, layer };
}
