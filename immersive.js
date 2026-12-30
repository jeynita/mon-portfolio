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
  scene.background = null
  scene.fog = new THREE.Fog(0x101117, 8, 34)

  // Une étape par espace : chaque section et chaque projet
  const stops = $$('#accueil, #a-propos, .project, #competences, #engagement, #contact')
  const GAP = 14
  const skies = [0x101117, 0x131620, 0x171419, 0x1a1615, 0x101a1c, 0x111724, 0x191419, 0x14141f, 0x191720, 0x1f1816].map(c => new THREE.Color(c))
  const tints = [0xe8dcd2, 0xd6a99a, 0xc9a97e, 0x8aa9ad, 0xb9b0c9, 0xe8dcd2, 0xd6a99a, 0x8aa9ad, 0xc9a97e, 0xd6a99a]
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
    const v = (x, y) => new THREE.Vector3(x, y, 0)
    const top = Array.from({ length: 23 }, (_, k) => v(-5 * Math.cos((k + 1) * Math.PI / 24), 1 + 5 * Math.sin((k + 1) * Math.PI / 24)))
    const curve = new THREE.CatmullRomCurve3([v(-5, -6), v(-5, -2.5), v(-5, 1), ...top, v(5, 1), v(5, -2.5), v(5, -6)])
    const arch = new THREE.Group()
    ;[1, 1.12].forEach((s, k) => {
      const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, k ? .012 : .035, 8), new THREE.MeshBasicMaterial({ color: tints[i % 10], transparent: true, opacity: .35 }))
      m.scale.setScalar(s)
      arch.add(m)
    })
    arch.position.z = -4
    scene.add(g, arch)
    arch.position.z += -i * GAP
    return { g, spin: 0 }
  })

  const depth = stops.length * GAP
  const shards = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xf3e9df, metalness: .9, roughness: .15 }), small ? 160 : 360)
  const o = new THREE.Object3D()
  for (let i = 0; i < shards.count; i++) {
    o.position.set((Math.random() - .5) * 22, (Math.random() - .5) * 14, 8 - Math.random() * depth)
    o.rotation.set(Math.random() * 6, Math.random() * 6, 0)
    o.scale.setScalar(Math.random() + .3)
    o.updateMatrix()
    shards.setMatrixAt(i, o.matrix)
  }
  const lamp = new THREE.PointLight(0xe8c3ad, 60, 20)
  scene.add(lamp)
  const sea = new THREE.Points(new THREE.PlaneGeometry(30, depth + 20, small ? 50 : 90, small ? 220 : 400).rotateX(-Math.PI / 2),
    new THREE.PointsMaterial({ color: 0x8aa9ad, size: .035, transparent: true, opacity: .65 }))
  sea.position.set(0, -5, -depth / 2)
  sea.material.onBeforeCompile = s => {
    s.uniforms.t = time
    s.vertexShader = 'uniform float t;\n' + s.vertexShader.replace('#include <begin_vertex>',
      'vec3 transformed = position; transformed.y += sin(position.x*.7+t)*.35 + sin(position.z*.45+t*1.3)*.35;')
  }
  scene.add(sea)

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
    lamp.position.set(mx * 8, -my * 6, 3 - at * GAP)
    const wide = innerWidth > 800
    pieces.forEach((p, n) => {
      const side = n % 2 ? -1 : 1
      p.g.position.set(side * (wide ? 4 : 1.4), (wide ? .6 : 2.6) + (calm ? 0 : Math.sin(ms / 1500 + n) * .25), -n * GAP)
      p.g.visible = n === 0
      p.g.scale.setScalar(wide ? .72 : .38)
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
  const open = () => { const z = zoom.querySelector('img'); z.src = img.src; z.alt = img.alt; zoom.showModal() }
  img.onclick = e => { e.stopPropagation(); open() }
  img.onkeydown = e => { if (e.key === 'Enter') open() }
})
zoom.onclick = () => zoom.close()

if (window.gsap && window.ScrollTrigger && !calm) {
  gsap.registerPlugin(ScrollTrigger)
  const scrub = (el, from, to, end = 'center center') =>
    gsap.fromTo(el, from, { ...to, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end, scrub: 1 } })
  $$('.project .art').forEach((el, i) => scrub(el, { rotateY: i % 2 ? -32 : 32, z: -260, opacity: .2 }, { rotateY: 0, z: 0, opacity: 1 }))
  $$('.dakar .door').forEach(el => {
    scrub(el, { y: 120, rotateX: 18, transformPerspective: 900 }, { y: 0, rotateX: 0 })
    scrub(el.firstElementChild, { yPercent: -5, scale: 1.14 }, { yPercent: 0, scale: 1.04 }, 'bottom top')
  })
  $$('h2').forEach(el => scrub(el, { x: -70, opacity: 0 }, { x: 0, opacity: 1 }, 'top 55%'))
  addEventListener('load', () => ScrollTrigger.refresh())
}

// La ville : un lieu réel par section, on y entre par une porte
const shots = $$('.city img'), place = document.querySelector('.place')
shots.forEach(img => {
  const fallback = () => { img.onerror = () => img.remove(); img.src = img.dataset.remote }
  img.onerror = fallback
  if (img.complete && !img.naturalWidth) fallback()
})
let current, depth = 1
function enter(id) {
  const img = shots.find(s => s.dataset.s === id)
  if (!img || img === current) return
  current = img
  img.style.zIndex = ++depth
  place.textContent = document.querySelector(`nav a[href="#${id}"] span`)?.textContent || ''
  if (window.gsap && !calm) {
    gsap.fromTo(img, { opacity: 1, clipPath: 'inset(45% 40% 0% 40% round 50vw 50vw 0px 0px)', scale: 1.3 },
      { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0px 0px)', scale: 1.08, duration: 1.5, ease: 'expo.inOut', overwrite: true })
    gsap.fromTo(place, { y: 30, opacity: 0 }, { y: 0, opacity: 1, delay: .6 })
  } else img.style.opacity = 1
}
enter('accueil')
const walk = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && enter({ formation: 'a-propos', experiences: 'a-propos', studio: 'contact' }[e.target.id] || e.target.id)), { rootMargin: '-50% 0px -50%' })
$$('main section').forEach(s => walk.observe(s))
if (!calm) addEventListener('pointermove', e => {
  document.querySelector('.city').style.translate = `${(e.clientX / innerWidth - .5) * -18}px ${(e.clientY / innerHeight - .5) * -12}px`
})
if (window.gsap && !calm) {
  if (window.ScrollTrigger) gsap.to('.city', { yPercent: -4, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } })
  gsap.to('.gate', { clipPath: 'inset(0% 50% 0% 50%)', duration: 1.1, delay: .5, ease: 'expo.inOut', onComplete: () => document.querySelector('.gate').remove() })
} else document.querySelector('.gate').remove()

// Demande de devis : envoi réel par e-mail (FormSubmit), avec repli sur la messagerie
const MAIL = 'dieynababalde362@gmail.com'
const form = document.getElementById('devis'), status = document.getElementById('status'), fallback = document.getElementById('fallback')
const contact = form.elements.Contact
contact.oninput = () => contact.setCustomValidity('')
form.onsubmit = async e => {
  e.preventDefault()
  const v = contact.value.trim()
  const isMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
  const isPhone = /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 8
  if (!isMail && !isPhone) { contact.setCustomValidity('Indiquez un e-mail ou un numéro de téléphone valide.'); contact.reportValidity(); return }
  const data = Object.fromEntries(new FormData(form))
  const body = ['Nom', 'Contact', 'Type', 'Besoin', 'Budget'].map(k => `${k} : ${data[k] || '-'}`).join('\n')
  const button = form.querySelector('button')
  button.disabled = true
  fallback.hidden = true
  status.textContent = 'Envoi en cours…'
  try {
    const r = await fetch(`https://formsubmit.co/ajax/${MAIL}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...data, _subject: 'Demande de devis - Jeenabou Boddo', ...(isMail && { _replyto: v }) }),
      signal: AbortSignal.timeout(15000)
    })
    const res = await r.json()
    if (!r.ok || String(res.success) !== 'true') throw new Error(res.message)
    form.reset()
    status.textContent = 'Merci, votre demande est bien partie. Je vous répondrai dès que possible.'
  } catch {
    status.textContent = 'L’envoi n’a pas abouti. Votre texte est conservé : envoyez-le avec votre messagerie.'
    fallback.href = `mailto:${MAIL}?subject=${encodeURIComponent('Demande de devis')}&body=${encodeURIComponent(body)}`
    fallback.hidden = false
  }
  button.disabled = false
}

// Le formulaire reste replié jusqu'au clic
const opener = document.getElementById('open-devis')
opener.onclick = () => {
  form.hidden = !form.hidden
  opener.setAttribute('aria-expanded', !form.hidden)
  window.ScrollTrigger?.refresh()
  if (!form.hidden) form.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
}
