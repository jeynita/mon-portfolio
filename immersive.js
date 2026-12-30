const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const $$ = q => [...document.querySelectorAll(q)]
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.remove('off'); io.unobserve(e.target) }
}))
if (!calm) $$('.rv,.event,.timeline li').forEach(el => { el.classList.add('off'); io.observe(el) })

const nav = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id))
}), { rootMargin: '-45% 0px -45%' })
$$('main section').forEach(s => nav.observe(s))

$$('.skill').forEach(b => b.onclick = () => {
  $$('.skill').forEach(x => x.setAttribute('aria-pressed', x === b))
  document.getElementById('proof').textContent = b.textContent + (b.dataset.proof ? ' : ' + b.dataset.proof : '')
})

if (!calm && matchMedia('(pointer: fine)').matches) {
  const c = document.querySelector('.cursor')
  addEventListener('pointermove', e => {
    c.style.opacity = 1
    c.style.translate = `${e.clientX}px ${e.clientY}px`
    c.classList.toggle('big', !!e.target.closest('a,button'))
  })
  $$('.art').forEach(el => {
    el.onpointermove = e => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--x', (e.clientX - r.left) / r.width - .5)
      el.style.setProperty('--y', (e.clientY - r.top) / r.height - .5)
    }
    el.onpointerleave = () => { el.style.setProperty('--x', 0); el.style.setProperty('--y', 0) }
  })
  $$('.links a, .card-links a').forEach(a => {
    a.onpointermove = e => {
      const r = a.getBoundingClientRect()
      a.style.translate = `${(e.clientX - r.left - r.width / 2) * .2}px ${(e.clientY - r.top - r.height / 2) * .3}px`
    }
    a.onpointerleave = () => a.style.translate = ''
  })
}

async function sculpture() {
  const THREE = await import('three')
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js')
  const canvas = document.getElementById('gl')
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const small = matchMedia('(max-width: 800px)').matches
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .1, 50)
  camera.position.z = 8
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture
  const time = { value: 0 }
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xd9b4e8, metalness: 1, roughness: .12, iridescence: 1, iridescenceIOR: 1.6 })
  mat.onBeforeCompile = s => {
    s.uniforms.t = time
    s.vertexShader = 'uniform float t;\n' + s.vertexShader.replace('#include <begin_vertex>',
      'vec3 transformed = position * (1. + .16*sin(position.x*2.6+t)*sin(position.y*3.1+t*.8) + .1*sin(position.z*4.+t*1.3));')
  }
  const group = new THREE.Group()
  group.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, small ? 32 : 64), mat))
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, .018, 8, 200), new THREE.MeshBasicMaterial({ color: 0xe9a178 }))
  ring.rotation.x = 1.3
  group.add(ring)
  const pts = new Float32Array(900).map(() => (Math.random() - .5) * 12)
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pts, 3)),
    new THREE.PointsMaterial({ color: 0xf2a7c8, size: .02 }))
  scene.add(group, dust)
  const key = new THREE.DirectionalLight(0xff7ab8, 4)
  key.position.set(-4, 2, 3)
  scene.add(key)
  let mx = 0, my = 0, seen = true
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 })
  const draw = ms => {
    time.value = ms / 1400
    group.rotation.y += (mx * 1.2 + ms / 9000 - group.rotation.y) * .05
    group.rotation.x += (my * .7 - group.rotation.x) * .05
    dust.rotation.y = ms / 40000
    renderer.render(scene, camera)
  }
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const wide = w > 800
    group.position.set(wide ? 2.5 : 0, wide ? .6 : 1.1, 0)
    group.scale.setScalar(wide ? 1 : .6)
    if (calm) draw(2000)
  }
  addEventListener('resize', size)
  size()
  if (calm) return
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(canvas)
  renderer.setAnimationLoop(ms => seen && draw(ms))
}
sculpture().catch(() => document.getElementById('accueil').classList.add('nogl'))
