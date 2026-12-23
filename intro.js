// Kirish: logotip 10 000 bo'lakdan aylanib yig'iladi, keyin bosh sahifadagi o'rniga boradi.
// Bo'laklarni videokarta (WebGL) harakatlantiradi, shuning uchun son ko'p bo'lsa ham telefon qiynalmaydi.
const box = document.getElementById('intro');
const target = document.getElementById('logo');
const GRID = 114; // 114 x 114 dan bo'sh burchaklar chiqarilsa, 10 000 ga yaqin bo'lak qoladi
const BUILD = 700, MOVE = 600; // yig'ilish, keyin aylanib o'rniga borish
const TURNS = 2;
const ease = t => 1 - (1 - t) ** 3;
const clamp = t => Math.min(1, Math.max(0, t));

function finish() { box.remove(); target.style.visibility = ''; }

const VERTEX = `
attribute vec2 cell;   // logotipdagi o'rni, 0..1
attribute vec4 chance; // yo'nalish, balandlik, uzoqlik, kechikish
uniform vec2 screen, center;
uniform float size, time, point, spin;
varying vec2 uv;
varying float shown;
void main() {
  float t = clamp((time - chance.w * .3) / .7, 0., 1.);
  float e = 1. - pow(1. - t, 3.);
  vec2 home = (cell - .5) * size;
  // Bo'laklar ekran chetlaridan uchib keladi, butun rasm esa tekis aylanadi.
  float a = chance.x * 6.283, far = length(screen) * (.35 + chance.z * .25);
  vec2 p = mix(vec2(cos(a), sin(a)) * far, home, e);
  vec2 at = center + vec2(p.x * cos(spin) - p.y * sin(spin), p.x * sin(spin) + p.y * cos(spin));
  gl_Position = vec4(at.x / screen.x * 2. - 1., 1. - at.y / screen.y * 2., 0., 1.);
  gl_PointSize = point * mix(.6, 1., e);
  uv = cell;
  shown = .35 + .65 * e;
}`;
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D logo;
uniform float piece, turn;
varying vec2 uv;
varying float shown;
void main() {
  vec2 d = (gl_PointCoord - .5) * piece;
  gl_FragColor = texture2D(logo, uv + vec2(d.x * cos(turn) + d.y * sin(turn), d.y * cos(turn) - d.x * sin(turn))) * shown;
}`;

function program(gl) {
  const p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  return p;
}

async function play() {
  const image = new Image();
  image.src = target.currentSrc || target.src;
  let stopped = false;
  const stop = () => { stopped = true; finish(); };
  box.addEventListener('click', stop);
  // Internet sekin bo'lsa odam logotipni kutib qolmaydi.
  const slow = setTimeout(stop, 1500);
  await image.decode();
  clearTimeout(slow);
  if (stopped) return;
  setTimeout(stop, BUILD + MOVE + 3000);

  const back = box.querySelector('i');
  const canvas = box.querySelector('canvas');
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight;
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  const gl = canvas.getContext('webgl', { antialias: false, depth: false });
  if (!gl) return stop(); // juda eski telefon: sayt kirishsiz ochiladi

  // Logotipning bo'sh burchaklariga bo'lak kerak emas.
  const probe = document.createElement('canvas');
  probe.width = probe.height = GRID;
  const small = probe.getContext('2d');
  small.drawImage(image, 0, 0, GRID, GRID);
  const alpha = small.getImageData(0, 0, GRID, GRID).data;
  const data = [];
  for (let row = 0; row < GRID; row++) for (let col = 0; col < GRID; col++) {
    if (alpha[(row * GRID + col) * 4 + 3]) data.push((col + 0.5) / GRID, (row + 0.5) / GRID, Math.random(), Math.random(), Math.random(), Math.random());
  }
  const count = data.length / 6;
  box.dataset.bolaklar = count;

  const p = program(gl);
  const at = name => gl.getUniformLocation(p, name);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  for (const [name, length, offset] of [['cell', 2, 0], ['chance', 4, 8]]) {
    const place = gl.getAttribLocation(p, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, length, gl.FLOAT, false, 24, offset);
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform2f(at('screen'), W, H);
  const uniform = { center: at('center'), size: at('size'), time: at('time'), point: at('point'), piece: at('piece'), spin: at('spin'), turn: at('turn') };

  const size = Math.min(W * 0.86, H * 0.7, 520);
  const place = target.getBoundingClientRect();
  const to = place.width ? { x: place.left + place.width / 2, y: place.top + place.height / 2, size: place.width } : { x: W / 2, y: H / 2, size };
  target.style.visibility = 'hidden';

  let last, time = 0;
  requestAnimationFrame(function frame(now) {
    if (stopped) return;
    // Telefon band bo'lib qolsa, bo'laklar sakrab ketmaydi.
    time += Math.min(34, now - (last ?? now));
    last = now;
    const move = ease(clamp((time - BUILD) / MOVE));
    const spin = (ease(clamp(time / (BUILD + MOVE))) - 1) * TURNS * 2 * Math.PI;
    if (move === 1) { stop(); return; }
    const width = size + (to.size - size) * move;
    // Bo'lak biroz katta olinadi, aylanayotgan logotipda tirqish ko'rinmaydi.
    const point = Math.ceil(width / GRID * ratio * 1.42) + 1;
    gl.uniform2f(uniform.center, W / 2 + (to.x - W / 2) * move, H / 2 + (to.y - H / 2) * move);
    gl.uniform1f(uniform.size, width);
    gl.uniform1f(uniform.time, clamp(time / BUILD));
    gl.uniform1f(uniform.point, point);
    gl.uniform1f(uniform.piece, point / (width * ratio));
    gl.uniform1f(uniform.spin, spin);
    gl.uniform1f(uniform.turn, spin);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
    back.style.opacity = 1 - move;
    requestAnimationFrame(frame);
  });
}

// Mas'ul sahifasidan qaytganda takrorlanmaydi.
const inside = document.referrer.startsWith(new URL('.', location.href).href);
if (inside || matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
else play().catch(finish);
