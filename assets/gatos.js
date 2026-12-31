(() => {
  const aviso = document.querySelector('.achados')
  const premio = document.querySelector('.premio')
  const placar = document.querySelector('.placar')
  const marca = document.querySelector('.marca')
  const calmo = matchMedia('(prefers-reduced-motion: reduce)')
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
  const textos = document.documentElement.lang === 'en'
    ? {
        todos: 'Meow! All four are already yours',
        novo: (quantos, total) => `Meow! Cat ${quantos} of ${total}`,
        repetido: (quantos, total) => `You already found this one, ${quantos} of ${total}`
      }
    : {
        todos: 'Miau! Os quatro já são seus',
        novo: (quantos, total) => `Miau! Gato ${quantos} de ${total}`,
        repetido: (quantos, total) => `Esse você já achou, ${quantos} de ${total}`
      }
  const achados = new Set(ler())
  const completo = () => achados.size === nomes.length
  let relogio

  const marcar = () => {
    placar.classList.toggle('visivel', achados.size > 0 && !completo())
    ;[...placar.children].forEach((rosto, indice) => rosto.classList.toggle('achado', indice < achados.size))
  }

  const conquistar = () => {
    if (marca.querySelector('.conquista')) return
    const conquista = document.createElement('span')
    conquista.className = 'conquista'
    conquista.append(premio.querySelector('.rosto').cloneNode(true))
    for (const imagem of conquista.querySelectorAll('img')) imagem.loading = 'eager'
    marca.append(conquista)
    return conquista
  }

  const voar = (origem) => {
    const conquista = conquistar()
    if (!conquista || calmo.matches) return
    const destino = conquista.getBoundingClientRect()
    const adesivo = premio.querySelector('.adesivo').cloneNode(true)
    const deX = origem.left + origem.width / 2
    const deY = origem.top + origem.height / 2
    const ateX = destino.left + destino.width / 2
    const ateY = destino.top + scrollY + destino.height / 2
    const escala = destino.width / origem.width
    adesivo.classList.add('voando')
    adesivo.setAttribute('aria-hidden', 'true')
    conquista.classList.add('esperando')
    document.body.append(adesivo)
    const ponto = (x, y, tamanho, giro) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${tamanho}) rotate(${giro}deg)`
    const voo = adesivo.animate([
      { transform: ponto(deX, deY, 1, -5) },
      { transform: ponto(deX + (ateX - deX) * 0.25, deY + 30, 0.9, 14), offset: 0.3 },
      { transform: ponto(ateX, ateY, escala, -6) }
    ], { duration: 950, easing: 'cubic-bezier(0.5, 0, 0.3, 1)', fill: 'both' })
    const pousar = () => {
      adesivo.remove()
      conquista.classList.remove('esperando')
      conquista.classList.add('pousou')
    }
    voo.finished.then(pousar, pousar)
  }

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
      marcar()
    }
    if (novo && completo()) {
      aviso.classList.remove('visivel')
      setTimeout(() => premio.showModal(), 650)
      return
    }
    if (completo()) avisar(textos.todos)
    else avisar(textos[novo ? 'novo' : 'repetido'](achados.size, nomes.length))
  }

  for (const lugar of lugares) {
    const botao = document.createElement('button')
    botao.type = 'button'
    botao.className = lugar.className
    botao.dataset.gato = lugar.dataset.gato
    botao.setAttribute('aria-label', lugar.dataset.nome ?? lugar.dataset.gato)
    botao.append(...lugar.childNodes)
    botao.addEventListener('click', () => achar(botao))
    lugar.replaceWith(botao)
  }

  for (const _ of nomes) {
    const rosto = document.createElement('img')
    rosto.src = '/assets/img/gato.svg'
    rosto.alt = ''
    placar.append(rosto)
  }

  let origem
  premio.querySelector('button').addEventListener('click', () => {
    origem = premio.querySelector('.adesivo').getBoundingClientRect()
    premio.close()
  })
  premio.addEventListener('cancel', () => {
    origem = premio.querySelector('.adesivo').getBoundingClientRect()
  })
  premio.addEventListener('close', () => {
    voar(origem)
    scrollTo({ top: 0 })
  })
  marcar()
  if (completo()) conquistar()
})()
