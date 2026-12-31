(() => {
  const video = document.querySelector('video')
  const botao = document.querySelector('.pausa')
  const calmo = matchMedia('(prefers-reduced-motion: reduce)')
  const textos = document.documentElement.lang === 'en'
    ? { tocar: 'Play video', pausar: 'Pause video' }
    : { tocar: 'Tocar vídeo', pausar: 'Pausar vídeo' }
  let querTocar = !calmo.matches && !navigator.connection?.saveData
  let visivel = false
  let carga

  const baixar = async () => {
    const av1 = video.canPlayType('video/mp4; codecs="av01.0.05M.08"')
    const resposta = await fetch(`${video.dataset.video}${av1 ? '-av1' : ''}.mp4`)
    if (!resposta.ok) throw new Error(resposta.status)
    video.src = URL.createObjectURL(await resposta.blob())
  }

  const carregar = () => {
    carga ??= baixar().catch((erro) => {
      carga = null
      throw erro
    })
    return carga
  }

  const ajustar = async () => {
    if (!querTocar || !visivel) return video.pause()
    try {
      await carregar()
      if (querTocar && visivel) await video.play()
    } catch {}
  }

  const nomear = () => {
    botao.textContent = video.paused ? textos.tocar : textos.pausar
  }

  video.addEventListener('play', nomear)
  video.addEventListener('pause', nomear)
  botao.addEventListener('click', () => {
    querTocar = video.paused
    ajustar()
  })
  calmo.addEventListener('change', () => {
    querTocar = !calmo.matches
    ajustar()
  })
  new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting
    ajustar()
  }, { threshold: 0.35 }).observe(video)

  nomear()
  botao.hidden = false
})()
