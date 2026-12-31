(() => {
  const raiz = document.documentElement
  const nomes = raiz.lang === 'en' ? { claro: 'Light theme', escuro: 'Dark theme' } : { claro: 'Tema claro', escuro: 'Tema escuro' }
  const sistema = matchMedia('(prefers-color-scheme: dark)')
  const ler = () => {
    try { return localStorage.getItem('tema') } catch { return null }
  }
  const guardar = (tema) => {
    try { localStorage.setItem('tema', tema) } catch {}
  }
  const atual = () => {
    const salvo = ler()
    if (salvo === 'claro' || salvo === 'escuro') return salvo
    return sistema.matches ? 'escuro' : 'claro'
  }
  const aplicar = (tema) => {
    raiz.dataset.tema = tema
    document.querySelector('meta[name="theme-color"]').content = tema === 'escuro' ? '#1a1630' : '#c3cadb'
    const botao = document.querySelector('.tema')
    if (botao) botao.textContent = tema === 'escuro' ? nomes.claro : nomes.escuro
  }

  aplicar(atual())
  sistema.addEventListener('change', () => aplicar(atual()))
  document.addEventListener('DOMContentLoaded', () => {
    const botao = document.querySelector('.tema')
    botao.hidden = false
    aplicar(atual())
    botao.addEventListener('click', () => {
      const novo = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro'
      guardar(novo)
      aplicar(novo)
    })
  })
})()
