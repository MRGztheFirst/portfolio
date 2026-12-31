(() => {
  const parede = document.querySelector('.ferramentas')
  const arrumar = parede.querySelector('.arrumar')
  const aviso = document.querySelector('#aviso-adesivos')
  const itens = [...parede.querySelectorAll('.adesivos li')]
  const lugar = new Map(itens.map((item) => [item, { x: 0, y: 0 }]))
  const passo = 24
  const textos = document.documentElement.lang === 'en'
    ? { colado: 'stuck down', mao: 'picked up', devolvido: 'put back', arrumados: 'Stickers tidied up' }
    : { colado: 'colado', mao: 'na mão', devolvido: 'devolvido', arrumados: 'Adesivos arrumados' }
  let gesto = null
  let camada = 1
  let largura = innerWidth

  const mover = (item, x, y) => {
    lugar.set(item, { x, y })
    item.style.translate = x || y ? `${x}px ${y}px` : ''
  }

  const limites = (item) => {
    const { x, y } = lugar.get(item)
    const muro = parede.getBoundingClientRect()
    let esquerda = item.offsetLeft
    let topo = item.offsetTop
    for (let pai = item.offsetParent; pai; pai = pai.offsetParent) {
      esquerda += pai.offsetLeft
      topo += pai.offsetTop
    }
    const muroX = muro.left + scrollX
    const muroY = muro.top + scrollY
    return {
      x,
      y,
      minX: muroX - esquerda,
      maxX: muroX + muro.width - esquerda - item.offsetWidth,
      minY: muroY - topo,
      maxY: muroY + muro.height - topo - item.offsetHeight
    }
  }

  const caber = (valor, minimo, maximo) => Math.max(minimo, Math.min(maximo, valor))

  const levantar = (item) => {
    camada += 1
    item.style.zIndex = camada
    item.classList.add('pegando')
  }

  const colar = (item) => {
    item.classList.remove('pegando')
    item.style.setProperty('--torto', `${(Math.random() * 8 - 4).toFixed(1)}deg`)
    arrumar.classList.add('visivel')
  }

  const pegar = () => {
    const { item, id } = gesto
    gesto.ativo = true
    gesto.limite = limites(item)
    levantar(item)
    item.setPointerCapture(id)
  }

  const soltar = () => {
    if (!gesto) return
    clearTimeout(gesto.espera)
    if (gesto.ativo) {
      const { item } = gesto
      colar(item)
      item.dataset.arrastou = ''
      setTimeout(() => delete item.dataset.arrastou)
    }
    gesto = null
  }

  const devolver = () => {
    for (const item of itens) {
      mover(item, 0, 0)
      item.style.zIndex = ''
      item.style.removeProperty('--torto')
      item.classList.remove('pegando')
    }
    camada = 1
    arrumar.classList.remove('visivel')
  }

  const botoes = itens.map((item, indice) => {
    const botao = document.createElement('button')
    botao.type = 'button'
    botao.className = 'pegar'
    botao.tabIndex = indice ? -1 : 0
    botao.textContent = item.firstChild.textContent.trim()
    botao.setAttribute('aria-describedby', 'ajuda-adesivos')
    botao.setAttribute('aria-pressed', 'false')
    item.firstChild.replaceWith(botao)
    return botao
  })

  const focar = (indice) => {
    const alvo = botoes[(indice + botoes.length) % botoes.length]
    for (const botao of botoes) botao.tabIndex = botao === alvo ? 0 : -1
    alvo.focus()
  }

  const setas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

  itens.forEach((item, indice) => {
    const botao = botoes[indice]
    let antes = null

    const largar = (texto) => {
      antes = null
      botao.setAttribute('aria-pressed', 'false')
      colar(item)
      aviso.textContent = `${botao.textContent} ${texto}`
    }

    item.addEventListener('pointerdown', (evento) => {
      if (gesto || evento.button || !evento.isPrimary) return
      gesto = { item, id: evento.pointerId, x: evento.pageX, y: evento.pageY, ativo: false, toque: evento.pointerType === 'touch' }
      if (gesto.toque) gesto.espera = setTimeout(() => {
        pegar()
        navigator.vibrate?.(12)
      }, 280)
    })

    item.addEventListener('touchmove', (evento) => {
      if (gesto?.ativo && evento.cancelable) evento.preventDefault()
    }, { passive: false })

    item.addEventListener('contextmenu', (evento) => {
      if (gesto?.toque) evento.preventDefault()
    })

    item.addEventListener('dragstart', (evento) => evento.preventDefault())

    item.addEventListener('click', (evento) => {
      if (!('arrastou' in item.dataset)) return
      evento.preventDefault()
      evento.stopPropagation()
    }, true)

    botao.addEventListener('keydown', (evento) => {
      const seta = setas[evento.key]
      if (evento.key === 'Enter' || evento.key === ' ') {
        evento.preventDefault()
        if (evento.repeat) return
        if (antes) return largar(textos.colado)
        antes = { ...lugar.get(item) }
        botao.setAttribute('aria-pressed', 'true')
        levantar(item)
        aviso.textContent = `${botao.textContent} ${textos.mao}`
      } else if (evento.key === 'Escape' && antes) {
        mover(item, antes.x, antes.y)
        largar(textos.devolvido)
      } else if (seta) {
        evento.preventDefault()
        if (!antes) return focar(indice + (seta[0] || seta[1]))
        const limite = limites(item)
        mover(item, caber(limite.x + seta[0] * passo, limite.minX, limite.maxX), caber(limite.y + seta[1] * passo, limite.minY, limite.maxY))
      }
    })

    botao.addEventListener('blur', () => {
      if (antes) largar(textos.colado)
    })
  })

  addEventListener('pointermove', (evento) => {
    if (!gesto || gesto.id !== evento.pointerId) return
    const x = evento.pageX - gesto.x
    const y = evento.pageY - gesto.y
    if (!gesto.ativo) {
      if (Math.hypot(x, y) < (gesto.toque ? 10 : 5)) return
      if (gesto.toque) return soltar()
      pegar()
    }
    const { item, limite } = gesto
    mover(item, caber(limite.x + x, limite.minX, limite.maxX), caber(limite.y + y, limite.minY, limite.maxY))
  })
  addEventListener('pointerup', soltar)
  addEventListener('pointercancel', soltar)
  addEventListener('resize', () => {
    if (innerWidth === largura) return
    largura = innerWidth
    devolver()
  })

  arrumar.addEventListener('click', () => {
    devolver()
    aviso.textContent = textos.arrumados
    focar(0)
  })

  parede.classList.add('arrastavel')
})()
