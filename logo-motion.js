// The image stays visible until the first complete WebGL frame.
let meshPromise
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
async function start(orbit, canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true })
  if (!gl) return
  meshPromise ??= fetch(canvas.dataset.src + new URL(import.meta.url).search).then(response => {
    if (!response.ok) throw Error('Missing logo mesh')
    return response.arrayBuffer()
  })
  const mesh = await meshPromise
  const vertices = new Uint32Array(mesh, 0, 1)[0]
  const indices = new Uint16Array(mesh, 4 + vertices * 12)
  const program = gl.createProgram()
  function shader(type, source) {
    const part = gl.createShader(type)
    gl.shaderSource(part, source)
    gl.compileShader(part)
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part))
    gl.attachShader(program, part)
    gl.deleteShader(part)
  }
  shader(gl.VERTEX_SHADER, `
    attribute vec3 position, normal;
    uniform vec3 angle;
    varying vec3 N;
    mat2 turn(float a) {
      return mat2(cos(a),sin(a),-sin(a),cos(a));
    }
    vec3 rotate(vec3 v) {
      v.yz = turn(angle.x)*v.yz;
      v.xz = turn(-angle.y)*v.xz;
      v.xy = turn(angle.z)*v.xy;
      return v;
    }
    void main() {
      vec3 p = rotate(position);
      N = rotate(normal);
      gl_Position = vec4(p.xy * .94, -p.z, 1.0 - p.z * .19);
    }`)
  shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec3 N;
    void main() {
      vec3 n = normalize(N);
      vec3 key = normalize(vec3(-.42,.7,.8));
      float diffuse = max(0., dot(n,key));
      float sheen = pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),6.);
      vec3 blue = vec3(.122,.298,.482);
      vec3 color = blue*(.76+.30*diffuse+.055*n.y)
                 + vec3(.018,.024,.028)*sheen;
      gl_FragColor = vec4(color,1.);
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Int16Array(mesh, 4, vertices * 6), gl.STATIC_DRAW)
  for (const [i, name] of ['position','normal'].entries()) {
    const id = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(id)
    gl.vertexAttribPointer(id, 3, gl.SHORT, true, 12, i * 6)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  const angles = gl.getUniformLocation(program, 'angle')
  let time = 0, previous = 0, frame = 0, visible = true
  let yaw = 0, goal = 0, pitch = 0, lift = 0, bank = 0, speed = 0
  let lastX, touched = -Infinity
  function follow(e) {
    if (e.pointerType === 'touch') return
    const r = orbit.getBoundingClientRect()
    if (orbit.classList.contains('corner-elephant') &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) {
      if (lastX !== undefined) release()
      return
    }
    const x = (e.clientX-r.left)/r.width
    // Relative movement keeps the angle continuous through both poles and re-entry.
    if (lastX !== undefined) goal += (x-lastX)*Math.PI*2
    lastX = x
    lift = ((e.clientY-r.top)/r.height-.5)*1.55
    touched = performance.now()
  }
  function release() { lastX = undefined; touched = -Infinity }
  const target = orbit.classList.contains('corner-elephant') ? document : orbit
  target.addEventListener('pointermove', follow)
  target.addEventListener('pointerleave', release)
  window.addEventListener('blur', release)
  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function draw(now) {
    frame = 0
    const dt = Math.min(.04, (now-previous)/1000)
    previous = now
    const drift = reduced.matches ? .55 : 1
    time += dt * drift
    const idle = Math.min(1, Math.max(0,(now-touched-350)/900))
    // Coast through side views and linger near the face. No modulo or pose reset.
    goal += dt*drift*idle*(.19+.8*Math.sin(yaw)**2)
    const ease = 1-Math.exp(-dt*5)
    speed += (Math.max(-6,Math.min(6,(goal-yaw)*5))-speed)*ease
    yaw += speed*dt
    pitch += (lift*(1-idle)+.28*Math.sin(time*1.31)-pitch)*ease
    bank += (.15*Math.sin(time*.92)+.09*Math.tanh(speed)-bank)*ease
    const width = canvas.clientWidth || orbit.clientWidth * (orbit.matches(".orbit") ? .451 : 1)
    const size = Math.min(720, Math.ceil(width * Math.max(2, devicePixelRatio)))
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = canvas.height = size
      gl.viewport(0,0,size,size)
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(angles, pitch, yaw, bank)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    if (canvas.hidden) canvas.hidden = false
    schedule()
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule() }).observe(orbit)
  new ResizeObserver(schedule).observe(orbit)
  document.addEventListener('visibilitychange', schedule)
  reduced.addEventListener('change', schedule)
  canvas.addEventListener('webglcontextlost', () => {
    visible = false
    cancelAnimationFrame(frame)
    canvas.hidden = true
  })
  schedule()
}
const mark = document.querySelector('.mast nav a:first-child img')
if (mark) {
  const badge = document.createElement('span')
  badge.className = 'corner-elephant'
  const mini = document.createElement('canvas')
  mini.hidden = true
  mini.setAttribute('aria-hidden', 'true')
  mini.dataset.src = 'assets/models/elephant.bin'
  badge.setAttribute('aria-hidden', 'true')
  badge.append(mark.cloneNode(false), mini)
  document.body.append(badge)
}
for (const host of document.querySelectorAll('.orbit, .corner-elephant')) {
  const canvas = host.querySelector('canvas[data-src]')
  if (canvas) start(host, canvas).catch(error => console.warn('Logo fallback', error))
}
