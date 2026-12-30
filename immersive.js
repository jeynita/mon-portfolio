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

async function world() {
  const THREE = await import('three')
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js')
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, alpha: true })
  const small = matchMedia('(max-width: 800px)').matches
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1 : 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, .1, 80)
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture
  
  scene.fog = new THREE.Fog(0x120b1c, 8, 34)

  // Une étape par espace : chaque section et chaque projet
  const stops = $$('#accueil, #a-propos, .project, #competences, #engagement, #contact')
  const GAP = 14
  const skies = [0x150c22, 0x1c0f28, 0x2a0d22, 0x241508, 0x08201d, 0x0b1a2e, 0x250b1e, 0x100c2a, 0x1f1030, 0x2b1220].map(c => new THREE.Color(c))
  const tints = [0xd9b4e8, 0xf2a7c8, 0xff86bd, 0xf0a860, 0x6fe0c4, 0x86b8ff, 0xff8fb0, 0xa79bff, 0xe8b6ff, 0xffc09a]
  const shapes = [
    new THREE.IcosahedronGeometry(1.5, small ? 24 : 48), new THREE.TorusKnotGeometry(1, .3, 160, 20),
    new THREE.TorusGeometry(1.4, .34, 24, 100), new THREE.OctahedronGeometry(1.6), new THREE.DodecahedronGeometry(1.4)
  ]
  const time = { value: 0 }
  const pieces = stops.map((_, i) => {
    const mat = new THREE.MeshPhysicalMaterial({ color: tints[i % 10], metalness: 1, roughness: .12, iridescence: 1 })
    if (i === 0) mat.onBeforeCompile = s => {
      s.uniforms.t = time
      s.vertexShader = 'uniform float t;\n' + s.vertexShader.replace('#include <begin_vertex>',
        'vec3 transformed = position * (1. + .15*sin(position.x*2.6+t)*sin(position.y*3.1+t*.8));')
    }
    const g = new THREE.Group()
    g.add(new THREE.Mesh(shapes[i % shapes.length], mat))
    const arch = new THREE.Mesh(new THREE.TorusGeometry(6, .025, 8, 160), new THREE.MeshBasicMaterial({ color: tints[i % 10] }))
    arch.position.z = -4
    scene.add(g, arch)
    arch.position.z += -i * GAP
    return { g, spin: 0 }
  })

  const depth = stops.length * GAP
  const shards = new THREE.InstancedMesh(new THREE.SphereGeometry(.16, 12, 8).scale(1, 1.7, .15),
    new THREE.MeshStandardMaterial({ color: 0xffb3d1, metalness: .55, roughness: .3 }), small ? 160 : 360)
  const o = new THREE.Object3D()
  for (let i = 0; i < shards.count; i++) {
    o.position.set((Math.random() - .5) * 22, (Math.random() - .5) * 14, 8 - Math.random() * depth)
    o.rotation.set(Math.random() * 6, Math.random() * 6, 0)
    o.scale.set(Math.random() + .2, Math.random() * 2 + .3, .5)
    o.updateMatrix()
    shards.setMatrixAt(i, o.matrix)
  }
  const lamp = new THREE.PointLight(0xff9acb, 60, 20)
  scene.add(shards, lamp)

  const progress = () => {
    const y = scrollY + innerHeight / 2
    const tops = stops.map(e => e.getBoundingClientRect().top + scrollY)
    let i = 0
    while (i < tops.length - 1 && y > tops[i + 1]) i++
    const end = tops[i + 1] ?? document.body.scrollHeight
    return i + Math.min(1, Math.max(0, (y - tops[i] - innerHeight / 2) / Math.max(1, end - tops[i])))
  }
  let mx = 0, my = 0, at = 0, last = 0
  const ray = new THREE.Raycaster()
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 })
  addEventListener('click', e => {
    if (e.target.closest('a,button')) return
    ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, camera)
    pieces.forEach(p => { if (ray.intersectObject(p.g).length) p.spin = .25 })
  })
  const draw = ms => {
    const dt = Math.min(.05, (ms - last) / 1000)
    last = ms
    time.value = ms / 1400
    at = calm ? progress() : at + (progress() - at) * Math.min(1, dt * 4)
    const i = Math.floor(at), f = at - i
    scene.fog.color.lerpColors(skies[i % 10], skies[(i + 1) % 10], f)
    
    camera.position.set(mx * 1.4, -my, 9 - at * GAP)
    camera.lookAt(0, 0, -at * GAP - 4)
    shards.rotation.z = Math.sin(ms / 6000) * .08
    lamp.position.set(mx * 8, -my * 6, 3 - at * GAP)
    const wide = innerWidth > 800
    pieces.forEach((p, n) => {
      const side = n % 2 ? -1 : 1
      p.g.position.set(side * (wide ? 4 : 1.4), (wide ? .6 : 2.6) + (calm ? 0 : Math.sin(ms / 1500 + n) * .25), -n * GAP)
      p.g.scale.setScalar(wide ? 1 : .55)
      if (!calm) { p.g.rotation.y += dt * .25 + p.spin; p.g.rotation.x += dt * .08 }
      p.spin *= .94
    })
    renderer.render(scene, camera)
  }
  const size = () => {
    renderer.setSize(innerWidth, document.getElementById('gl').clientHeight, false)
    camera.aspect = innerWidth / document.getElementById('gl').clientHeight
    camera.updateProjectionMatrix()
    if (calm) draw(0)
  }
  addEventListener('resize', size)
  size()
  if (calm) addEventListener('scroll', () => draw(0), { passive: true })
  else renderer.setAnimationLoop(draw)
}
world().catch(() => document.body.classList.add('nogl'))

const zoom = document.getElementById('zoom')
$$('.scene img, .portal img').forEach(img => {
  img.tabIndex = 0
  img.setAttribute('role', 'button')
  const open = () => { const big = zoom.querySelector('img'); big.src = img.src; big.alt = img.alt; zoom.showModal() }
  img.onclick = open
  img.onkeydown = e => { if (e.key === 'Enter') open() }
})

// Photos de Dakar : une par espace, en fondu et parallaxe
const photos = $$('#dakar img')
photos.forEach(p => p.onerror = () => p.remove())
const spaces = $$('main > section')
const show = i => photos.forEach((p, n) => p.classList.toggle('on', n === i))
show(0)
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && show(spaces.indexOf(e.target))), { rootMargin: '-50% 0px -50%' })
spaces.forEach(s => seen.observe(s))

if (window.gsap && !calm) {
  gsap.registerPlugin(ScrollTrigger)
  gsap.from('h1', { yPercent: 40, rotateX: -60, opacity: 0, duration: 1.6, ease: 'expo.out' })
  gsap.to('#dakar', { yPercent: -6, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } })
  gsap.utils.toArray('h2').forEach(t => gsap.from(t, { x: -80, opacity: 0, skewY: 5, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: t, start: 'top 85%' } }))
  gsap.utils.toArray('.project .art').forEach((a, i) => gsap.from(a, { rotateY: i % 2 ? -35 : 35, z: -200, scale: .85, ease: 'none', scrollTrigger: { trigger: a, start: 'top 95%', end: 'top 35%', scrub: 1 } }))
}
