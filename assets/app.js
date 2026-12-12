'use strict';
const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');
function closeMenu() { navigation.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); }
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
});
document.addEventListener('keydown', event => { if (event.key === 'Escape' && navigation.classList.contains('open')) { closeMenu(); menuButton.focus(); } });
navigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
window.addEventListener('resize', () => { if (window.innerWidth > 620) closeMenu(); });
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(element => { element.classList.add('ready'); observer.observe(element); });
}
const isEn = document.documentElement.lang === 'en';
const L = isEn ? {
  names: ['Light', 'Standard', 'Premium'], locale: 'en-US', yen: n => `¥${n}`, free: 'No extra charge', extra: '+¥500', freeTag: ' (free allowance)',
  custom: 'Custom quote', unpriced: 'Custom-quote items are not included in the total. "From" prices are minimum reference prices.',
  variable: '"From" items are calculated at the minimum reference price. Actual costs such as custom domains are separate.', generic: 'The price may change depending on specifications and workload.',
  head: 'IROHA MINTO estimate (tax incl.)', total: 'Estimated production cost', monthly: 'Optional monthly support', perMonth: '/ month',
  note: 'Free allowance for standard features applied. Custom-quote items and actual costs are not included. This is not a formal estimate or contract price. Requests are not open yet.',
  copied: 'Estimate copied.', copyFail: 'Could not copy. Please select and copy the text below.', copyLabel: 'Estimate text to copy',
  pc: 'The PC screen is shown. Use the buttons to open a preview at each screen size.', shown: label => `Showing at the ${label} screen size. Scroll inside the preview to look around.`,
  loading: 'Loading the live site. If it does not appear, use "Open the live site (new tab)".'
} : {
  names: ['ライト', 'スタンダード', 'プレミアム'], locale: 'ja-JP', yen: n => `${n}円`, free: '追加料金なし', extra: '追加500円', freeTag: '（制作時無料枠）',
  custom: '個別見積もり', unpriced: '「個別見積もり」の費用は合計に含まれていません。「〜」は最低参考価格です。',
  variable: '「〜」の項目は最低参考価格で計算しています。独自ドメイン等の実費は別途必要です。', generic: '詳細な仕様・作業量により金額が変わる場合があります。',
  head: 'イロハミント 概算見積もり（税込）', total: '制作費目安', monthly: '任意の月額サポート', perMonth: '/ 月',
  note: '制作時の標準追加機能は無料枠を適用。個別見積もりと実費は合計に含みません。正式見積もり・契約金額ではありません。受付準備中。',
  copied: '見積もりをコピーしました。', copyFail: 'コピーできませんでした。下の文章を選択してコピーしてください。', copyLabel: 'コピーする見積もり文',
  pc: 'PCの画面サイズで表示中です。ボタンで各画面サイズのプレビューに切り替えられます。', shown: label => `${label}の画面サイズで表示中です。プレビュー内をスクロールしてご覧ください。`,
  loading: '実際のサイトを読み込んでいます。表示されない場合は「別タブでサイトを開く」をご利用ください。'
};
const estimateForm = document.querySelector('#estimate-form');
if (estimateForm) {
  const prices = [1900, 4900, 9800];
  const names = L.names;
  const plan = document.querySelector('#plan');
  const support = document.querySelector('#support');
  const options = [...estimateForm.querySelectorAll('input[name="option"]')];
  const format = number => number.toLocaleString(L.locale);
  const queryPlan = new URLSearchParams(window.location.search).get('plan');
  if (['0', '1', '2'].includes(queryPlan)) plan.value = queryPlan;
  const planChoices = document.querySelector('#plan-choices');
  if (planChoices) {
    const radios = [...planChoices.querySelectorAll('input[name="plan-choice"]')];
    radios.forEach(radio => {
      radio.checked = radio.value === plan.value;
      radio.addEventListener('change', () => { if (radio.checked) plan.value = radio.value; });
    });
    document.querySelector('#plan-select-fallback').hidden = true;
    planChoices.hidden = false;
  }
  let summaryText = '';
  function calculate() {
    const index = Number(plan.value);
    const selected = options.filter(option => option.checked);
    const freeCounts = [4, 6, Infinity];
    const freeEligible = selected.filter(option => option.dataset.standard === 'true');
    const freeSet = new Set(freeEligible.slice(0, freeCounts[index]));
    options.filter(option => option.dataset.standard === 'true').forEach(option => {
      const included = freeSet.has(option) || (!option.checked && freeEligible.length < freeCounts[index]);
      option.closest('label').querySelector('strong').textContent = included ? L.free : L.extra;
    });
    const rows = [[names[index], prices[index]], ...selected.map(option => {
      if (freeSet.has(option)) return [option.dataset.label + L.freeTag, 0];
      return [option.dataset.label, option.value === '' ? null : Number(option.value)];
    })];
    const total = rows.reduce((sum, [, amount]) => sum + (amount ?? 0), 0);
    const hasUnpriced = rows.some(([, amount]) => amount === null);
    const displayAmount = amount => amount === null ? L.custom : L.yen(format(amount));
    document.querySelector('#total').textContent = format(total);
    document.querySelector('#monthly').textContent = format(Number(support.value));
    const breakdown = document.querySelector('#estimate-breakdown');
    breakdown.replaceChildren();
    rows.forEach(([label, amount]) => {
      const row = document.createElement('div'); row.className = 'breakdown-row';
      const name = document.createElement('span'); name.textContent = label;
      const value = document.createElement('span'); value.textContent = displayAmount(amount);
      row.append(name, value); breakdown.append(row);
    });
    const variable = selected.some(option => !freeSet.has(option) && option.dataset.variable === 'true');
    document.querySelector('#estimate-variable').textContent = hasUnpriced ? L.unpriced : variable ? L.variable : L.generic;
    document.querySelector('#copy-status').textContent = '';
    summaryText = [L.head, ...rows.map(([label, value]) => `${label}: ${displayAmount(value)}`), `${L.total}: ${L.yen(format(total))}`, `${L.monthly}: ${L.yen(format(Number(support.value)))} ${L.perMonth}`, L.note].join('\n');
  }
  estimateForm.addEventListener('change', calculate);
  estimateForm.addEventListener('submit', event => event.preventDefault());
  document.querySelector('#copy-estimate').addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(summaryText);
      status.textContent = L.copied;
    } catch {
      status.textContent = L.copyFail;
      const fallback = document.createElement('textarea');
      fallback.value = summaryText; fallback.readOnly = true; fallback.rows = 10;
      fallback.style.width = '100%'; fallback.setAttribute('aria-label', L.copyLabel);
      status.append(fallback); fallback.focus(); fallback.select();
    }
  });
  calculate();
}

// Lazy, real-site device previews. Each iframe receives the selected viewport width.
document.querySelectorAll('.device-preview').forEach(preview => {
  const buttons = [...preview.querySelectorAll('[data-device][data-width]')];
  const stage = preview.querySelector('.preview-stage');
  const device = preview.querySelector('.preview-device');
  const frame = preview.querySelector('iframe');
  const status = preview.querySelector('.preview-status');
  let selected = buttons.find(button => button.dataset.device === 'pc');
  let started = false;
  let loaded = false;
  const closeButton = preview.querySelector('.preview-close');
  function stop() {
    if (!started) return;
    started = false;
    loaded = false;
    frame.removeAttribute('src');
    preview.querySelector('.preview-static').hidden = false;
    preview.querySelector('.preview-live').hidden = true;
    closeButton.hidden = true;
    selected = buttons.find(button => button.dataset.device === 'pc');
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
    status.textContent = L.pc;
  }
  closeButton.addEventListener('click', stop);
  document.addEventListener('iroha-preview-start', event => { if (event.detail !== preview) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  function layout() {
    if (!started) return;
    const width = Number(selected.dataset.width);
    const height = Number(selected.dataset.height);
    const border = selected.dataset.device === 'phone' ? 10 : selected.dataset.device === 'pc' ? 6 : 9;
    const scale = Math.min(1, Math.max(0.1, (stage.clientWidth - 36) / (width + border * 2)));
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
    device.style.width = `${width}px`;
    device.style.height = `${height}px`;
    device.dataset.device = selected.dataset.device;
    device.style.transform = `translateX(-${(width + border * 2) * scale / 2}px) scale(${scale})`;
    stage.style.height = `${(height + border * 2) * scale + 40}px`;
  }
  function announce() {
    status.textContent = loaded ? L.shown(selected.textContent) : L.loading;
  }
  frame.addEventListener('load', () => { if (started) { loaded = true; announce(); } });
  buttons.forEach(button => button.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('iroha-preview-start', { detail: preview }));
    selected = button;
    closeButton.hidden = false;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    preview.querySelector('.preview-static').hidden = true;
    preview.querySelector('.preview-live').hidden = false;
    if (!started) {
      started = true;
      frame.src = preview.dataset.site;
      frame.loading = 'eager';
    }
    layout();
    announce();
  }));
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(stage);
  else window.addEventListener('resize', layout);
});

// Keep plan details open on larger screens and compact on phones.
const planDetails = [...document.querySelectorAll('.plan-inclusions')];
if (planDetails.length) {
  const phonePlans = window.matchMedia('(max-width: 620px)');
  const syncPlanDetails = () => { planDetails.forEach(detail => { detail.open = !phonePlans.matches; }); };
  syncPlanDetails();
  phonePlans.addEventListener?.('change', syncPlanDetails);
}
