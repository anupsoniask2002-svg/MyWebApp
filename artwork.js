export function artwork(web, image) {
  const canvas = document.createElement("canvas");
  const w = (canvas.width = web ? 1440 : 720),
    h = (canvas.height = web ? 900 : 1500);
  const c = canvas.getContext("2d");
  const text = (title, x, y, size, color = "#fff", bold = 700) => {
    c.fillStyle = color;
    c.font = bold + " " + size + "px Space, sans-serif";
    c.fillText(title, x, y);
  };
  const rect = (x, y, w, h, r, color) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
  };
  rect(0, 0, w, h, 0, "#111628");
  if (web) {
    c.drawImage(image, -120, 0, 1600, h);
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#061020ba");
    g.addColorStop(0.84, "#0711250a");
    rect(0, 0, w, h, 0, g);
    text("△ Summit", 73, 92, 44);
    text("Destinations         Our story         Guides", 567, 85, 25);
    rect(1166, 38, 202, 70, 35, "#fff");
    text("Plan a trip  ↗", 1188, 84, 26, "#141a27");
    text("N E P A L    /    2 0 2 7", 84, 296, 22);
    text("Above the", 76, 427, 128);
    text("clouds.", 76, 551, 128);
    rect(80, 626, 290, 85, 44, "#ff9147");
    text("Explore treks   →", 114, 679, 28, "#141a27");
    rect(80, 809, 1260, 2, 0, "#ffffff77");
    text("01    —    04", 80, 860, 26);
    text("Annapurna Circuit     •     14 days", 907, 860, 26);
  } else {
    const lime = "#c2fe78",
      grey = "#b2bacc";
    text("9:41", 59, 59, 25);
    text("5G  ▰", 573, 59, 25);
    text("Pace.", 50, 181, 65, lime);
    text("Today", 560, 175, 32);
    rect(40, 240, 640, 690, 62, "#1d2539");
    const ring = (ratio, color) => {
      c.beginPath();
      c.arc(360, 531, 205, -Math.PI / 2, Math.PI * (ratio * 2 - 0.5));
      c.strokeStyle = color;
      c.lineWidth = 40;
      c.lineCap = "round";
      c.stroke();
    };
    ring(1, "#343e54");
    ring(0.824, lime);
    text("8,246", 222, 555, 101);
    text("of 10,000 steps", 244, 614, 31, grey, 500);
    text("5.9 km", 125, 821, 45);
    text("362 kcal", 418, 821, 45);
    text("Distance", 132, 865, 28, grey);
    text("Energy", 457, 865, 28, grey);
    text("This week", 53, 1023, 44);
    [88, 151, 125, 196, 159, 50, 48].forEach((v, i) => {
      rect(60 + i * 89, 1270 - v, 59, v, 29, i === 4 ? lime : "#404d69");
      text("MTWTFSS"[i], 78 + i * 89, 1315, 26, grey);
    });
    text("Activity", 73, 1412, 30, lime);
    text("Goals", 312, 1412, 30);
    text("Profile", 525, 1412, 30);
    rect(232, 1463, 256, 8, 4, "white");
  }
  return canvas;
}

