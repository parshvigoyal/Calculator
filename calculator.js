// Calculator: parses the expression itself (no eval), keyboard support, history.
(() => {
  const exprEl = document.getElementById('expr');
  const resEl = document.getElementById('result');
  const HKEY = 'calc-history';
  const OPS = '+-*/';
  const SHOW = { '*': '×', '/': '÷', '-': '−' };
  let expr = '';
  let justEvaluated = false;
  let history = [];
  try { history = JSON.parse(localStorage.getItem(HKEY)) || []; } catch {}

  // --- tiny parser: expr := term (('+'|'-') term)* ; term := factor (('*'|'/') factor)* ; factor := '-'? number '%'?
  function evaluate(src) {
    const toks = src.match(/\d*\.?\d+(?:e[+-]?\d+)?|[-+*/%]/g) || [];
    let i = 0;
    const peek = () => toks[i];
    function factor() {
      let sign = 1;
      while (peek() === '-' || peek() === '+') { if (toks[i++] === '-') sign = -sign; }
      const t = toks[i++];
      if (t === undefined || isNaN(t)) throw new Error('Incomplete');
      let v = parseFloat(t) * sign;
      while (peek() === '%') { i++; v /= 100; }
      return v;
    }
    function term() {
      let v = factor();
      while (peek() === '*' || peek() === '/') {
        const op = toks[i++]; const r = factor();
        if (op === '/' && r === 0) throw new Error("Can't divide by zero");
        v = op === '*' ? v * r : v / r;
      }
      return v;
    }
    let v = term();
    while (peek() === '+' || peek() === '-') { const op = toks[i++]; const r = term(); v = op === '+' ? v + r : v - r; }
    if (i < toks.length) throw new Error('Incomplete');
    return v;
  }
  function fmt(n) {
    if (!isFinite(n)) throw new Error('Too big');
    const r = parseFloat(n.toPrecision(12));
    if (Math.abs(r) >= 1e15 || (r !== 0 && Math.abs(r) < 1e-9)) return r.toExponential(6).replace(/\.?0+e/, 'e');
    return String(r);
  }
  // binary operators get spaces; a unary minus (at the start or after an operator) stays attached
  const pretty = (s) => s
    .replace(/(^|[-+*/])-/g, '$1\u2212')
    .replace(/(\de)\u2212/g, '$1-')
    .replace(/[*/+-]/g, (c) => ` ${SHOW[c] || c} `)
    .replace(/e - /g, 'e-').replace(/e \+ /g, 'e+');
  const withCommas = (s) => s.replace(/^(-?)(\d+)/, (_, m, d) => m + Number(d).toLocaleString('en-IN'));

  function lastNumber() { return expr.split(/[-+*/]/).pop(); }
  function preview() {
    try { return expr && /[\d%]$/.test(expr) ? fmt(evaluate(expr)) : null; } catch { return null; }
  }
  function render(errorMsg) {
    exprEl.textContent = pretty(expr) || ' ';
    resEl.classList.toggle('err', !!errorMsg);
    if (errorMsg) { resEl.textContent = errorMsg; return; }
    const p = preview();
    resEl.textContent = withCommas(justEvaluated ? expr : p ?? (lastNumber() || '0'));
    document.querySelectorAll('.op').forEach((b) => b.classList.toggle('on', expr.slice(-1) === b.dataset.k));
  }

  function press(k) {
    if (/^\d$/.test(k)) {
      if (justEvaluated) { expr = ''; justEvaluated = false; }
      if (lastNumber() === '0') expr = expr.slice(0, -1);
      if (lastNumber().replace('.', '').length >= 15) return;
      expr += k;
    } else if (k === '.') {
      if (justEvaluated) { expr = ''; justEvaluated = false; }
      if (lastNumber().includes('.')) return;
      expr += /\d$/.test(expr) ? '.' : '0.';
    } else if (OPS.includes(k)) {
      justEvaluated = false;
      if (!expr) { if (k === '-') expr = '-'; render(); return; }
      if (OPS.includes(expr.slice(-1))) {
        if (k === '-' && /[*/]$/.test(expr)) expr += '-';          // allow 5 × −2
        else expr = expr.replace(/[-+*/]+$/, '') + k;               // replace operator
      } else if (expr.slice(-1) === '.') expr = expr.slice(0, -1) + k;
      else expr += k;
    } else if (k === '%') {
      if (/[\d]$/.test(expr)) { expr += '%'; justEvaluated = false; }
    } else if (k === '±') {
      const n = lastNumber();
      if (!n) return;
      const head = expr.slice(0, expr.length - n.length);
      if (/(^|[-+*/])-$/.test(head)) expr = head.slice(0, -1) + n;
      else if (head.endsWith('+')) expr = head.slice(0, -1) + '-' + n;
      else if (head.endsWith('-')) expr = head.slice(0, -1) + '+' + n;
      else expr = head + '-' + n;
      justEvaluated = false;
    } else if (k === 'Backspace') {
      if (justEvaluated) { expr = ''; justEvaluated = false; } else expr = expr.slice(0, -1);
    } else if (k === 'C') {
      expr = ''; justEvaluated = false;
    } else if (k === '=') {
      if (!expr || justEvaluated) return;
      try {
        const clean = expr.replace(/[-+*/.]+$/, '');
        const value = fmt(evaluate(clean));
        history.unshift({ e: clean, r: value });
        history = history.slice(0, 20);
        try { localStorage.setItem(HKEY, JSON.stringify(history)); } catch {}
        exprEl.textContent = pretty(clean) + ' =';
        expr = value; justEvaluated = true;
        renderHistory();
        resEl.classList.remove('err');
        resEl.textContent = withCommas(value);
        return;
      } catch (e) { render(e.message); expr = ''; return; }
    }
    render();
  }

  function renderHistory() {
    const ul = document.getElementById('history');
    document.getElementById('hcount').textContent = history.length ? `(${history.length})` : '';
    ul.innerHTML = history.length
      ? history.map((h, i) => `<li><button type="button" data-i="${i}">${pretty(h.e)} =<b>${withCommas(h.r)}</b></button></li>`).join('')
      : '<li class="none">Your calculations will show up here.</li>';
    document.getElementById('clear-h').hidden = !history.length;
  }

  document.getElementById('keys').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (b) press(b.dataset.k);
  });
  document.getElementById('history').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]'); if (!b) return;
    expr = history[b.dataset.i].r; justEvaluated = true; render();
  });
  document.getElementById('clear-h').addEventListener('click', () => {
    history = []; try { localStorage.removeItem(HKEY); } catch {} renderHistory();
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    let k = e.key;
    if (k === 'Enter') k = '=';
    if (k === 'Escape' || k === 'Delete') k = 'C';
    if (k === 'x' || k === 'X') k = '*';
    if (!/^[\d.%=+\-*/]$|^Backspace$|^C$/.test(k)) return;
    if (k === '=' && document.activeElement?.tagName === 'BUTTON' && e.key === 'Enter') { e.preventDefault(); }
    e.preventDefault();
    press(k);
    const btn = document.querySelector(`[data-k="${CSS.escape(k)}"]`);
    if (btn) { btn.classList.add('press'); setTimeout(() => btn.classList.remove('press'), 100); }
  });

  renderHistory();
  render();
})();
