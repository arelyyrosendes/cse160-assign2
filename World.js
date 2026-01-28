// ===== Globals =====
let g_globalX = 0;
let g_globalY = 0;

// Joint controls (front-left leg chain)
let g_flHip = 0;
let g_flKnee = 0;
let g_flAnkle = 0;

// Animation
let g_animate = false;
let g_seconds = 0;

// Poke animation
let g_poke = false;
let g_pokeStart = 0;

// FPS timing
let g_last = performance.now();

// ===== Main =====
function main() {
  const canvas = document.getElementById("webgl");
  const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
  if (!gl) {
    console.log("WebGL not supported");
    return;
  }

  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.95, 0.95, 0.95, 1.0);

  // Init shaders
  const ok = initShaders(gl, VSHADER_SOURCE, FSHADER_SOURCE);
  if (!ok || !gl.program) {
    console.log("initShaders failed");
    return;
  }

  // Locations
  const a_Position = gl.getAttribLocation(gl.program, "a_Position");
  const u_ModelMatrix = gl.getUniformLocation(gl.program, "u_ModelMatrix");
  const u_GlobalRotation = gl.getUniformLocation(gl.program, "u_GlobalRotation");
  const u_FragColor = gl.getUniformLocation(gl.program, "u_FragColor");

  if (a_Position < 0 || !u_ModelMatrix || !u_GlobalRotation || !u_FragColor) {
    console.log("Failed to get shader variable locations", {
      a_Position, u_ModelMatrix, u_GlobalRotation, u_FragColor
    });
    return;
  }

  // Init cube once
  initCubeBuffer(gl);

  // UI + Mouse
  setupUI(gl, a_Position, u_ModelMatrix, u_GlobalRotation, u_FragColor);
  setupMouse(canvas);

  // First render immediately (so you see something even with animation off)
  render(gl, a_Position, u_ModelMatrix, u_GlobalRotation, u_FragColor);

  // Start loop
  requestAnimationFrame(() =>
    tick(gl, a_Position, u_ModelMatrix, u_GlobalRotation, u_FragColor)
  );
}

// ===== UI (FIXED: uses getElementById, not implicit globals) =====
function setupUI(gl, a, uM, uG, uC) {
  const globalYEl = document.getElementById("globalY");
  const globalXEl = document.getElementById("globalX");
  const flHipEl   = document.getElementById("flHip");
  const flKneeEl  = document.getElementById("flKnee");
  const animOnEl  = document.getElementById("animOn");
  const animOffEl = document.getElementById("animOff");

  const rerender = () => render(gl, a, uM, uG, uC);

  globalYEl.addEventListener("input", (e) => { g_globalY = Number(e.target.value); rerender(); });
  globalXEl.addEventListener("input", (e) => { g_globalX = Number(e.target.value); rerender(); });
  flHipEl.addEventListener("input",   (e) => { g_flHip   = Number(e.target.value); rerender(); });
  flKneeEl.addEventListener("input",  (e) => { g_flKnee  = Number(e.target.value); rerender(); });

  animOnEl.onclick  = () => { g_animate = true; };
  animOffEl.onclick = () => { g_animate = false; };
}

// ===== Mouse (Shift+Click poke) =====
function setupMouse(canvas) {
  canvas.onmousedown = (ev) => {
    if (ev.shiftKey) {
      g_poke = true;
      g_pokeStart = g_seconds;
    }
  };
}

// ===== Animation =====
function updateAnimationAngles() {
  // basic walk motion
  g_flHip = 25 * Math.sin(g_seconds * 3.0);
  g_flKnee = -35 + 20 * Math.sin(g_seconds * 3.0 + 1.2);
  g_flAnkle = 10 * Math.sin(g_seconds * 3.0 + 2.0);

  // poke sequence override (short special animation)
  if (g_poke) {
    const t = g_seconds - g_pokeStart;
    if (t < 0.5) {
      g_flHip = 60;
      g_flKnee = -80;
    } else if (t < 1.0) {
      g_flHip = -40;
      g_flKnee = 10;
    } else {
      g_poke = false;
    }
  }
}

// ===== Tick =====
function tick(gl, a, uM, uG, uC) {
  const now = performance.now();
  const dt = (now - g_last) / 1000.0;
  g_last = now;
  g_seconds += dt;

  if (g_animate) updateAnimationAngles();

  // FPS display
  const fpsEl = document.getElementById("fps");
  if (fpsEl) {
    const fps = (1.0 / Math.max(dt, 1e-6)).toFixed(1);
    fpsEl.textContent = `FPS: ${fps}`;
  }

  render(gl, a, uM, uG, uC);
  requestAnimationFrame(() => tick(gl, a, uM, uG, uC));
}

// ===== Render (draw the pig) =====
function render(gl, a_Position, u_ModelMatrix, u_GlobalRotation, u_FragColor) {
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  // Global rotation
  const GR = new Matrix4();
  GR.rotate(g_globalY, 0, 1, 0);
  GR.rotate(g_globalX, 1, 0, 0);
  gl.uniformMatrix4fv(u_GlobalRotation, false, GR.elements);

  // Colors
  const PINK  = [1.0, 0.70, 0.80, 1.0];
  const DARK  = [0.20, 0.20, 0.20, 1.0];
  const SNOUT = [1.0, 0.55, 0.70, 1.0];

  // ===== BODY =====
  let body = new Matrix4();
  body.translate(0, -0.05, 0);
  body.scale(0.9, 0.45, 0.55);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, body, PINK);

  // Body frame (for attachments)
  const bodyFrame = new Matrix4();
  bodyFrame.translate(0, -0.05, 0);

  // ===== HEAD =====
  let head = new Matrix4(bodyFrame);
  head.translate(0.55, 0.20, 0);
  head.scale(0.35, 0.30, 0.30);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, head, PINK);

  // ===== SNOUT =====
  let snout = new Matrix4(bodyFrame);
  snout.translate(0.78, 0.12, 0);
  snout.scale(0.18, 0.18, 0.22);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, snout, SNOUT);

  // ===== EARS =====
  let earL = new Matrix4(bodyFrame);
  earL.translate(0.50, 0.38, 0.16);
  earL.rotate(20, 0, 0, 1);
  earL.scale(0.12, 0.12, 0.10);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, earL, PINK);

  let earR = new Matrix4(bodyFrame);
  earR.translate(0.50, 0.38, -0.16);
  earR.rotate(20, 0, 0, 1);
  earR.scale(0.12, 0.12, 0.10);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, earR, PINK);

  // ===== SIMPLE LEGS (3 single-part legs) =====
  let bl = new Matrix4(bodyFrame);
  bl.translate(-0.35, -0.35, 0.22);
  bl.scale(0.12, 0.30, 0.12);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, bl, DARK);

  let br = new Matrix4(bodyFrame);
  br.translate(-0.35, -0.35, -0.22);
  br.scale(0.12, 0.30, 0.12);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, br, DARK);

  let fr = new Matrix4(bodyFrame);
  fr.translate(0.30, -0.35, -0.22);
  fr.scale(0.12, 0.30, 0.12);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, fr, DARK);

  // ===== FRONT-LEFT LEG (3-level chain: thigh -> calf -> hoof) =====
  // Hip anchor
  let hip = new Matrix4(bodyFrame);
  hip.translate(0.30, -0.12, 0.22);

  // Thigh (upper)
  let thigh = new Matrix4(hip);
  thigh.rotate(g_flHip, 0, 0, 1);
  thigh.translate(0, -0.18, 0);

  let thighShape = new Matrix4(thigh);
  thighShape.scale(0.12, 0.22, 0.12);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, thighShape, DARK);

  // Calf (lower)
  let calf = new Matrix4(thigh);
  calf.translate(0, -0.22, 0);
  calf.rotate(g_flKnee, 0, 0, 1);
  calf.translate(0, -0.16, 0);

  let calfShape = new Matrix4(calf);
  calfShape.scale(0.10, 0.20, 0.10);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, calfShape, DARK);

  // Hoof (foot)
  let hoof = new Matrix4(calf);
  hoof.translate(0.05, -0.20, 0);
  hoof.rotate(g_flAnkle, 0, 0, 1);
  hoof.scale(0.14, 0.08, 0.14);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, hoof, DARK);

  // ===== TAIL (extra parts) =====
  let tailBase = new Matrix4(bodyFrame);
  tailBase.translate(-0.55, 0.10, 0);
  tailBase.rotate(20, 0, 0, 1);
  tailBase.scale(0.12, 0.08, 0.08);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, tailBase, SNOUT);

  let tailTip = new Matrix4(bodyFrame);
  tailTip.translate(-0.65, 0.16, 0);
  tailTip.rotate(-20, 0, 0, 1);
  tailTip.scale(0.10, 0.06, 0.06);
  drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, tailTip, SNOUT);
}
