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

// Captures SamaCommande et Jangeen : affichées dès que le fichier existe
$$('img[data-slot]').forEach(img => {
  const drop = () => { const sc = img.parentElement; img.remove(); sc.classList.add('empty') }
  if (img.complete && !img.naturalWidth) drop(); else img.onerror = drop
})

const zoom = document.getElementById('zoom')
$$('.scene img, .portal img').forEach(img => {
  img.tabIndex = 0
  img.setAttribute('role', 'button')
  const open = () => { const big = zoom.querySelector('img'); big.src = img.src; big.alt = img.alt; zoom.showModal() }
  img.onclick = open
  img.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open() } }
})
zoom.onclick = e => { if (e.target === zoom) zoom.close() }

async function city() {
  const THREE = await import('three')
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true })
  const small = matchMedia('(max-width: 800px)').matches
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1 : 1.5))
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, .1, 220)
  const paint = (w, h, fn) => {
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    fn(c.getContext('2d'))
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  scene.background = paint(8, 256, g => {
    const s = g.createLinearGradient(0, 0, 0, 256)
    ;[[0, '#1c1650'], [.3, '#6d2a6a'], [.5, '#e0684a'], [.6, '#f4b45a'], [1, '#7a2f24']].forEach(k => s.addColorStop(...k))
    g.fillStyle = s; g.fillRect(0, 0, 8, 256)
  })
  scene.fog = new THREE.Fog(0xb75a55, 30, 130)
  scene.add(new THREE.HemisphereLight(0xffe3b0, 0x3a2060, 2))
  const sunlight = new THREE.DirectionalLight(0xffb060, 2.2)
  sunlight.position.set(-6, 8, 4)
  scene.add(sunlight)
  const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: .7, ...extra })
  const hues = ['#c4492f', '#e8a33d', '#1f7a8c', '#efe0c2', '#5b3b8c', '#d9697a']

  // Façades : portes en arc, volets et frise géométrique
  const fronts = hues.map((c, n) => paint(256, 384, g => {
    g.fillStyle = c; g.fillRect(0, 0, 256, 384)
    const ink = n === 3 ? '#1f5f8c' : '#f7eedc'
    g.fillStyle = ink
    for (let x = 0; x < 256; x += 32) {
      g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 16, 8); g.lineTo(x + 32, 34); g.fill()
      g.fillRect(x + 10, 46, 12, 12)
    }
    for (let y = 90; y < 270; y += 90) for (let x = 28; x < 230; x += 76) {
      g.fillStyle = '#201a4a'; g.fillRect(x, y, 48, 58)
      g.fillStyle = hues[(n + 2) % 6]; g.fillRect(x + 3, y + 3, 20, 52); g.fillRect(x + 25, y + 3, 20, 52)
    }
    g.fillStyle = '#201a4a'; g.beginPath(); g.arc(128, 322, 36, Math.PI, 0); g.lineTo(164, 384); g.lineTo(92, 384); g.fill()
    g.strokeStyle = ink; g.lineWidth = 7; g.stroke()
  }))

  const stops = $$('#accueil, #a-propos, .project, #competences, #engagement, #contact')
  const GAP = 16, length = stops.length * GAP + 60
  const box = new THREE.BoxGeometry(1, 1, 1)
  for (let z = 6, i = 0; z > -length; z -= 6.4, i++) for (const side of [-1, 1]) {
    const k = (i * 5 + (side > 0 ? 2 : 0)) % 6, h = 5 + ((i * 7 + side + 9) % 5) * 1.3
    const wall = mat(hues[k]), face = mat('#fff', { map: fronts[k] })
    const sides = [wall, wall, wall, wall, wall, wall]
    sides[side < 0 ? 0 : 1] = face
    const b = new THREE.Mesh(box, sides)
    const x = side * (small ? 8 : 11.5)
    b.scale.set(5, h, 5.8); b.position.set(x, h / 2, z)
    const roof = new THREE.Mesh(box, mat(hues[(k + 1) % 6]))
    roof.scale.set(5.4, .35, 6.1); roof.position.set(x, h + .17, z)
    scene.add(b, roof)
  }

  const tiles = paint(128, 128, g => {
    g.fillStyle = '#8c3f2c'; g.fillRect(0, 0, 128, 128)
    g.strokeStyle = '#e8a33d55'; g.lineWidth = 4
    g.beginPath(); g.moveTo(64, 4); g.lineTo(124, 64); g.lineTo(64, 124); g.lineTo(4, 64); g.closePath(); g.stroke()
  })
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping
  tiles.repeat.set(9, length / 3)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, length + 40), mat('#fff', { map: tiles }))
  ground.rotation.x = -Math.PI / 2; ground.position.z = -length / 2
  scene.add(ground)

  // Monuments : totems abstraits et portes monumentales au fil de la rue
  const forms = [new THREE.SphereGeometry(.8, 32, 24), new THREE.ConeGeometry(.9, 1.3, 4), new THREE.TorusGeometry(.7, .28, 16, 48), new THREE.CylinderGeometry(.9, .5, 1, 6)]
  const gold = mat('#e8a33d', { metalness: .65, roughness: .3 }), night = mat('#201a4a', { metalness: .4, roughness: .35 })
  const living = []
  stops.forEach((_, n) => {
    const z = -n * GAP - 6, totem = new THREE.Group()
    for (let k = 0; k < 6; k++) {
      const m = new THREE.Mesh(forms[(n + k) % 4], k % 3 === 0 ? gold : k % 3 === 1 ? mat(hues[(n + k) % 6]) : night)
      m.position.y = .7 + k * 1.15
      m.scale.setScalar(1 - k * .07)
      totem.add(m); living.push(m)
    }
    totem.position.set((n % 2 ? -1 : 1) * (small ? 3.6 : 6), 0, z)
    const arch = new THREE.Mesh(new THREE.TorusGeometry(small ? 5 : 7.5, .45, 6, 48, Math.PI), mat(hues[n % 6]))
    arch.position.set(0, 1, z - GAP / 2)
    scene.add(totem, arch)
    const flag = new THREE.PlaneGeometry(.8, 1.1)
    for (let f = -6; f <= 6; f++) {
      const p = new THREE.Mesh(flag, mat(hues[(f + n + 12) % 6], { side: THREE.DoubleSide }))
      p.position.set(f * 1.05, 7.4 + f * f * .045, z + 3)
      scene.add(p); living.push(p)
    }
  })

  const sun = new THREE.Group()
  sun.add(new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshBasicMaterial({ color: 0xffd27a, fog: false })))
  for (let r = 11; r < 18; r += 2.5) sun.add(new THREE.Mesh(new THREE.RingGeometry(r, r + .25, 96), new THREE.MeshBasicMaterial({ color: 0xffb45a, fog: false })))
  scene.add(sun)

  const progress = () => {
    const tops = stops.map(e => e.getBoundingClientRect().top)
    let i = 0
    while (i < tops.length - 1 && tops[i + 1] < innerHeight / 2) i++
    const next = tops[i + 1] ?? tops[i] + innerHeight
    return i + Math.min(1, Math.max(0, -tops[i] / Math.max(1, next - tops[i])))
  }
  let mx = 0, my = 0, at = 0, last = 0
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 })
  const draw = ms => {
    const dt = Math.min(.05, (ms - last) / 1000)
    last = ms
    at = calm ? progress() : at + (progress() - at) * Math.min(1, dt * 3.5)
    const z = 9 - at * GAP, walk = calm ? 0 : Math.sin(at * 12) * .08
    camera.position.set(mx * 1.6, 3.4 - my + walk, z)
    camera.lookAt(mx * 3 + Math.sin(at * Math.PI) * 2, 4.2 - my * 2, z - 14)
    sun.position.set(0, 14, z - 150)
    if (!calm) living.forEach((m, n) => {
      if (m.geometry.type === 'PlaneGeometry') m.rotation.x = Math.sin(ms / 500 + n) * .25
      else m.rotation.y = ms / 2400 * (n % 2 ? 1 : -1) + n
    })
    renderer.render(scene, camera)
  }
  const size = () => {
    const h = document.getElementById('gl').clientHeight
    renderer.setSize(innerWidth, h, false)
    camera.aspect = innerWidth / h
    camera.updateProjectionMatrix()
    if (calm) draw(0)
  }
  addEventListener('resize', size)
  size()
  if (calm) addEventListener('scroll', () => draw(0), { passive: true })
  else renderer.setAnimationLoop(draw)
}
city().catch(() => document.body.classList.add('nogl'))
