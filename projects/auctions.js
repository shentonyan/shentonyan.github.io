;(() => {
  // Zero-noise bidding benchmark from BidLab and a single-unit ERC-8469 example.
  window.mountAuctions = (container, slug, zh) => {
    const tender = slug === 'sealed-bid-award-erc'
    if (!tender && slug !== 'auction-gan-lab') return
    const t = (cn, en) => zh ? cn : en
    const lab = document.createElement('section')
    lab.className = 'auction-lab'
    lab.setAttribute('aria-label', t('拍卖规则示意', 'Illustrative auction'))
    const rules = [t('第一价格', 'First-price'), t('第二价格', 'Second-price')]
    let second = tender, sealed = false
    const values = [48, 80, 60, 96, 72, 90]
    const ids = 'ABCDEF'
    const label = tender ? t('预算', 'Budget') : t('竞买人数', 'Bidders')
    lab.innerHTML = `
      <div class="al-head">
        <div class="al-rules" role="group" aria-label="${t('定价规则','Pricing rule')}">
          ${rules.map(name => `<button type="button">${name}</button>`).join('')}
        </div>
        <span>${t('模拟示意', 'Example')}</span>
      </div>
      ${tender ? `
        <button class="al-mail" type="button">
          ${[30, 45].map((bid, i) => `<span class="al-envelope">
            <span class="al-paper">${bid}</span><span class="al-fold">${ids[i]}</span>
          </span>`).join('')}
          <span class="al-action"></span>
        </button>` : `
        <div class="al-bars">
          ${values.map((v, i) => `<div class="al-bid">
            <span class="al-track" style="height:${v}%"><span class="al-fill"><span></span></span></span>
            <span class="al-id">${ids[i]}</span>
          </div>`).join('')}
        </div>`}
      <label class="al-scale"><span>${label} <b></b></span>
        <input type="range" aria-label="${label}" ${tender ? 'min="20" max="55" step="5" value="50"' : 'min="2" max="6" step="1" value="4"'}>
      </label>
      <div class="al-result" role="status" aria-atomic="true"></div>`
    container.replaceChildren(lab)
    const rulesUI = lab.querySelectorAll('.al-rules button')
    const slider = lab.querySelector('input')
    const output = lab.querySelector('.al-result')
    const mail = lab.querySelector('.al-mail')
    const envelopes = lab.querySelectorAll('.al-envelope')
    const columns = lab.querySelectorAll('.al-bid')

    function render() {
      const n = Number(slider.value)
      lab.querySelector('.al-scale b').textContent = n
      rulesUI.forEach((btn, i) => btn.setAttribute('aria-pressed', String(second === !!i)))
      if (tender) {
        const pay = second ? Math.min(n, 45) : 30
        const action = sealed ? t('点击开标', 'Reveal bids') : t('重新密封', 'Seal bids')
        mail.classList.toggle('al-closed', sealed)
        mail.querySelector('.al-action').textContent = action
        mail.setAttribute('aria-label', sealed ? action : 'A 30, B 45. ' + action)
        envelopes[0].classList.toggle('al-win', !sealed && n >= 30)
        output.textContent = sealed ? t('两份报价已密封', 'Two sealed bids')
          : n < 30 ? t('两份报价都超过预算，流标', 'Both bids exceed the budget. No award.')
          : t(`A 中标 · 成交价 ${pay}`, `A wins · Award price ${pay}`)
        return
      }
      const ratio = second ? 1 : (n - 1) / n
      const bids = values.slice(0, n).map(v => Math.round(v * ratio * 10) / 10)
      const ranked = bids.slice().sort((a, b) => b - a)
      const win = bids.indexOf(ranked[0])
      const pay = ranked[second ? 1 : 0]
      columns.forEach((col, i) => {
        col.hidden = i >= n
        if (col.hidden) return
        const fill = col.querySelector('.al-fill')
        col.classList.toggle('al-win', i === win)
        fill.style.height = (ratio * 100) + '%'
        fill.firstElementChild.textContent = bids[i]
        const description = ids[i] + t(` 估值 ${values[i]}，出价 ${bids[i]}`, ` · Value ${values[i]} · Bid ${bids[i]}`)
        col.title = description
        col.setAttribute('role', 'img')
        col.setAttribute('aria-label', description)
      })
      const pct = Math.round(ratio * 1000) / 10
      output.textContent = t(`出价为估值的 ${pct}% · ${ids[win]} 支付 ${pay}`,
        `Bids at ${pct}% of value · ${ids[win]} pays ${pay}`)
    }

    rulesUI.forEach((btn, i) => btn.onclick = () => { second = !!i; render() })
    slider.oninput = render
    if (mail) mail.onclick = () => { sealed = !sealed; render() }
    render()
  }
})()
