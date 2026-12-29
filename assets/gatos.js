(() => {
  const raiz = document.documentElement
  const aviso = document.querySelector('.achados')
  const premio = document.querySelector('.premio')
  const lugares = [...document.querySelectorAll('.mascote')]
  const nomes = lugares.map((lugar) => lugar.dataset.gato)
  const ler = () => {
    try {
      const salvo = JSON.parse(localStorage.getItem('gatos'))
      return Array.isArray(salvo) ? salvo.filter((nome) => nomes.includes(nome)) : []
    } catch { return [] }
  }
  const guardar = (achados) => {
    try { localStorage.setItem('gatos', JSON.stringify([...achados])) } catch {}
  }
  const achados = new Set(ler())
  const completo = () => achados.size === nomes.length
  let relogio

  const avisar = (texto) => {
    aviso.textContent = texto
    aviso.classList.add('visivel')
    clearTimeout(relogio)
    relogio = setTimeout(() => aviso.classList.remove('visivel'), 2600)
  }

  const reagir = (botao) => {
    const imagem = botao.querySelector('img')
    botao.classList.remove('reagindo')
    void botao.offsetWidth
    botao.classList.add('reagindo')
    if (botao.classList.contains('soneca')) {
      imagem.src = '/assets/img/acordado.svg'
      clearTimeout(botao.sono)
      botao.sono = setTimeout(() => { imagem.src = '/assets/img/dormindo.svg' }, 2600)
    }
  }

  const achar = (botao) => {
    const nome = botao.dataset.gato
    const novo = !achados.has(nome)
    reagir(botao)
    if (novo) {
      achados.add(nome)
      guardar(achados)
    }
    if (novo && completo()) {
      aviso.classList.remove('visivel')
      setTimeout(() => premio.showModal(), 650)
      return
    }
    if (completo()) avisar('Miau! Os quatro já são seus')
    else avisar(novo ? `Miau! Gato ${achados.size} de ${nomes.length}` : `Esse você já achou, ${achados.size} de ${nomes.length}`)
  }

  for (const lugar of lugares) {
    const botao = document.createElement('button')
    botao.type = 'button'
    botao.className = lugar.className
    botao.dataset.gato = lugar.dataset.gato
    botao.setAttribute('aria-label', lugar.dataset.gato)
    botao.append(...lugar.childNodes)
    botao.addEventListener('click', () => achar(botao))
    lugar.replaceWith(botao)
  }

  premio.querySelector('button').addEventListener('click', () => premio.close())
  premio.addEventListener('close', () => {
    raiz.classList.add('com-adesivo')
    scrollTo({ top: 0 })
  })
  if (completo()) raiz.classList.add('com-adesivo')
})()
