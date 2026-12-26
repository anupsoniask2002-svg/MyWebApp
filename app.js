const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const sections = $$("main section");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const money = (n) => "₹" + n.toLocaleString("en-IN");
const services = [
  ["Landing page", 2999, "Single page", "Contact form", "Mobile layout"],
  ["Business website", 6999, "Up to 5 pages", "Enquiry form", "Search setup"],
  ["Online store", 24999, "Product catalog", "Cart", "Checkout"],
  ["Portfolio", 3999],
  ["Animated website", 11999],
  ["3D website", 19999],
  ["Android starter", 7999, "Up to 3 screens", "Offline data", "Android build"],
  ["Connected app", 24999, "Sign in", "Database", "User profiles"],
  ["Shopping app", 39999, "Product search", "Cart", "Order history"],
  ["Business app", 14999],
  ["Custom AI app", 49999],
];
const el = (tag, value, cls) => {
  const node = document.createElement(tag);
  if (value != null) node.textContent = value;
  if (cls) node.className = cls;
  return node;
};
let tab = "web";
function plans(type) {
  tab = type;
  $$(".switch button").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.tab === tab),
  );
  $("#plans").replaceChildren();
  const start = tab === "web" ? 0 : 6;
  services.slice(start, start + 3).forEach(([name, price, ...features], i) => {
    const card = el("article"),
      list = el("ul"),
      button = el("button", "Start project", i === 1 ? "primary" : "secondary");
    button.setAttribute("aria-label", "Start project — " + name);
    button.onclick = () => brief(start + i);
    features.forEach((f) => list.append(el("li", f)));
    card.append(el("h3", name), el("strong", money(price)), list, button);
    $("#plans").append(card);
  });
}
$$("[data-tab]").forEach((b) => (b.onclick = () => plans(b.dataset.tab)));
plans(tab);

const modal = $("#modal");
const service = $("#service");
services.forEach(([name, price], i) => {
  service.add(new Option(name + " · " + money(price), i));
  const btn = el("button", name);
  btn.append(el("strong", money(price) + " ↗"));
  btn.onclick = () => brief(i);
  $("#catalog").append(btn);
});
function show(id, title, mode = "Studio demo") {
  for (const panel of modal.querySelectorAll(
    ":scope > div[id]:not(#mode),form",
  ))
    panel.hidden = panel.id !== id;
  $("#mode").textContent = mode;
  $("#title").textContent = title;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("#title").tabIndex = -1;
  $("#title").focus({ preventScroll: true });
}
function brief(i) {
  service.value = i;
  show("brief", "Start a project");
}
$("#all").onclick = () =>
  show("catalog", "All services", "Starting prices · INR");
$$("[data-start]").forEach(
  (btn) => (btn.onclick = () => brief(btn.dataset.plan || 0)),
);
$(".close").onclick = () => modal.close();
modal.onclose = () => {
  $("#brief").reset();
  $("#idea").setCustomValidity("");
  $("#summary").textContent = "";
};
$("#idea").oninput = (e) =>
  e.target.setCustomValidity(
    e.target.value.trim() ? "" : "Describe your project in a few words.",
  );
function estimate() {
  const [name, price] = services[service.value];
  $("#summary").textContent = name + "\n" + $("#idea").value.trim();
  $("#total").textContent = money(price);
  $("#deposit").textContent = money(Math.ceil(price / 2));
  show("review", "Project estimate");
}
$("#brief").onsubmit = (e) => {
  e.preventDefault();
  estimate();
};
$("#edit").onclick = () => brief(service.value);
$("#checkout").onclick = () =>
  show("pay", "Deposit of " + $("#deposit").textContent, "Demo checkout");
$("#simulate").onclick = () =>
  show("success", "Demo payment successful", "Simulation only");
$("#return").onclick = estimate;
$("#done").onclick = () => {
  modal.close();
  sections[0].scrollIntoView();
};

const menu = $(".menu");
function openNav(open) {
  $("#nav").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.onclick = () => openNav(!$("#nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) openNav(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") openNav(false);
});

for (let i = 0; i < (innerWidth < 650 ? 43 : 100); i++) {
  const star = el("i", null, i % 8 ? "" : "bright");
  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";
  star.style.opacity = Math.random() * 0.65 + 0.28;
  star.style.animationDelay = -Math.random() * 4 + "s";
  $(".sky").append(star);
}
let active = -1,
  progress = 0,
  offsets = [],
  viewer,
  loading;
const links = $$("nav a");
const devices = $$(".device");
const clamp = (x) => Math.min(1, Math.max(0, x));
function load() {
  if (!loading)
    loading = import("./devices.js").then(async (lib) => {
      viewer = await lib.create(devices, reduced);
      update();
    });
  return loading;
}
function update() {
  const y = window.scrollY;
  progress = 0;
  for (let i = 1; i < offsets.length; i++)
    progress += clamp((y - offsets[i - 1]) / (offsets[i] - offsets[i - 1]));
  const next = Math.round(progress);
  if (active !== next) {
    active = next;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    $("#steps b").textContent = "0" + (active + 1);
    $("#scroll span").textContent =
      active === 4 ? "Back to top" : "Scroll to explore";
    $("#scroll").classList.toggle("top", active === 4);
  }
  $("#steps").style.setProperty("--percent", (progress + 1) * 20 + "%");
  // Native scroll supplies the flight timeline in either direction.
  viewer?.move(progress);
}
let pending = false;
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    update();
  });
}
function layout() {
  offsets = sections.map((s) => s.offsetTop);
  schedule();
}
const observer = new ResizeObserver(layout);
sections.forEach((s) => observer.observe(s));
addEventListener("scroll", schedule, { passive: true });
observer.observe($("main"));
reduced.onchange = layout;
$("#scroll").onclick = () =>
  sections[(active + 1) % sections.length].scrollIntoView();
layout();
load();
$$("[data-example]").forEach(
  (b) =>
    (b.onclick = async () => {
      await load();
      const web = b.dataset.example === "web";
      const canvas = viewer.example(web);
      $("#screen").replaceChildren(canvas);
      $("#description").textContent = web
        ? "A trekking site that brings routes, trip dates and a booking enquiry together."
        : "A fitness dashboard for checking daily steps, distance and weekly activity.";
      $("#concept button").dataset.plan = web ? 1 : 7;
      show(
        "concept",
        web ? "Summit trekking" : "Pace tracker",
        "Concept project",
      );
    }),
);

let audio, timer;
const sound = $("#sound");
sound.onclick = async () => {
  if (audio) {
    clearInterval(timer);
    audio.close();
    audio = null;
  } else {
    const ctx = (audio = new AudioContext());
    const notes = [
      146.83, 220, 293.66, 369.99, 440, 329.63, 246.94, 220, 196, 293.66, 392,
      493.88, 440, 369.99, 329.63, 220,
    ];
    let step = 0;
    function play() {
      const t = ctx.currentTime;
      for (const ratio of [1, 1.002, 2]) {
        const osc = ctx.createOscillator(),
          vol = ctx.createGain();
        osc.frequency.value = notes[step] * ratio;
        vol.gain.setValueAtTime(0, t);
        vol.gain.linearRampToValueAtTime(ratio === 2 ? 0.008 : 0.033, t + 0.3);
        vol.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);
        osc.connect(vol).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 4.5);
      }
      step = (step + 1) % notes.length;
    }
    play();
    timer = setInterval(play, 875);
  }
  sound.setAttribute("aria-pressed", !!audio);
  $("#sound span").textContent = audio ? "Sound on" : "Sound off";
};
document.addEventListener("visibilitychange", () => {
  if (audio) document.hidden ? audio.suspend() : audio.resume();
});
