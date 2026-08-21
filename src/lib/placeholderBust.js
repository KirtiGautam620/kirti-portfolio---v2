/* Fallback subject for the hero plate: a generic bust, drawn with gradients,
   used until public/profile.jpg loads (or the visitor drops in an image).
   Nothing paints the background — the canvas stays transparent so the plate
   cuts it away and only the bust is decoded into glyphs. */
export default function placeholderBust(ctx, w, h) {
  const sh = ctx.createLinearGradient(w * 0.2, h * 0.82, w * 0.9, h);
  sh.addColorStop(0, "#8d8d8d");
  sh.addColorStop(0.6, "#3a3a3a");
  sh.addColorStop(1, "#1a1a1a");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 1.04, w * 0.46, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2a2a2a"; // hair
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.4, w * 0.29, h * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#4c4c4c"; // neck
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.745, w * 0.095, h * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();

  const f = ctx.createRadialGradient(w * 0.41, h * 0.34, w * 0.02, w * 0.5, h * 0.45, w * 0.34);
  f.addColorStop(0, "#ffffff");
  f.addColorStop(0.32, "#dcdcdc");
  f.addColorStop(0.66, "#868686");
  f.addColorStop(1, "#2e2e2e");
  ctx.fillStyle = f;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.44, w * 0.2, h * 0.255, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.beginPath();
  ctx.ellipse(w * 0.434, h * 0.428, w * 0.04, h * 0.019, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.566, h * 0.428, w * 0.04, h * 0.019, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = Math.max(1, w * 0.017);
  ctx.beginPath();
  ctx.moveTo(w * 0.515, h * 0.412);
  ctx.quadraticCurveTo(w * 0.53, h * 0.497, w * 0.505, h * 0.528);
  ctx.moveTo(w * 0.457, h * 0.582);
  ctx.quadraticCurveTo(w * 0.5, h * 0.597, w * 0.547, h * 0.58);
  ctx.stroke();
}
