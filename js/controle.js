// Celular: conecta na sala da TV, escolhe o nome e mostra só a forma de responder. Ver CONTRATO.md.
(() => {
  'use strict';
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const arr = a => Array.isArray(a) ? a : [];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const tela = $('#tela'), pe = $('#pe'), ir = $('#ir'), sec = $('#sec'), nota = $('#nota'), corpo = document.body;
  const ICO = {
    check: '<path d="m5 13 4 4L19 7"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', up: '<path d="M12 19V5M5 12l7-7 7 7"/>', down: '<path d="M12 5v14M5 12l7 7 7-7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', pause: '<path d="M8 5v14M16 5v14"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    menos: '<path d="M5 12h14"/>', mais: '<path d="M12 5v14M5 12h14"/>', tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>', next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    pega: '<path d="M8 6h.01M16 6h.01M8 12h.01M16 12h.01M8 18h.01M16 18h.01"/>', mundo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', gente: '<circle cx="9" cy="8" r="3.500"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .7 3 2.500 3 5.500"/>',
    igual: '<path d="M6 9h12M6 15h12"/>', vazio: '<circle cx="12" cy="12" r="8"/>',
  };
  const ico = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n] || ''}</svg>`;
  // o desenho do jogador vem da rede: só passam formas simples, sem script, sem on...= e sem links
  const forma = s => typeof s === 'string' && s.length < 900 && !/script|\bon\w*\s*=|href|url\s*\(|&/i.test(s) && !/<(?!\/?(circle|path|rect|polygon|polyline|ellipse|line|g)\b)/i.test(s) ? s : '<circle cx="12" cy="12" r="9"/>';
  const cor = (c, d) => typeof c === 'string' && /^(#[0-9a-f]{3,8}|rgba?\([\d.,\s%]+\))$/i.test(c) ? c : d;
  const tok = j => `<svg class="tok" viewBox="0 0 24 24" fill="${cor(j && j.c, '#21142b')}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">${forma(j && j.s)}</svg>`;
  const vibra = p => { try { navigator.vibrate && navigator.vibrate(p) } catch (e) { } };
  const fala = t => { $('#aviso').textContent = t };
  const nomes = f => Array.isArray(f) ? (f.length < 2 ? (f[0] || '') : f.slice(0, -1).join(', ') + ' e ' + f[f.length - 1]) : String(f || '');
  const liso = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const mostra = (e, v) => { if (e.hidden === !!v) e.hidden = !v };
  const poe = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h } }; // só mexe na tela se mudou
  const treme = e => { if (e && !calmo.matches && e.animate) e.animate([0, -9, 9, -7, 7, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380 }) };
  function festa(e) {
    vibra([30, 50, 70]); if (!e || calmo.matches || !e.animate) return; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    for (let i = 0; i < 18; i++) {
      const c = document.createElement('i'), a = i / 18 * 6.283, d = 60 + Math.random() * 90; c.className = 'conf'; c.style.cssText = `left:${x}px;top:${y}px;background:${['#ffc928', '#fff', '#2f7df6', '#ff4470', '#0fa88a', '#8a4be0'][i % 6]}`; corpo.append(c);
      c.animate([{ transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 20}px) rotate(${200 + i * 30}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d + 70}px) rotate(${400 + i * 30}deg)`, opacity: 0 }], { duration: 950, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => c.remove();
    }
  }

  /* ---------- área visível: tudo cabe acima do teclado, sem rolar ---------- */
  const vv = window.visualViewport;
  function mede() {
    const z = vv ? vv.scale || 1 : 1, H = window.innerHeight, h = vv ? Math.round(vv.height * z) : H, folga = Math.max(0, document.documentElement.clientHeight - h), t = vv ? Math.min(Math.max(0, vv.offsetTop), folga) : 0, st = document.documentElement.style;
    st.setProperty('--h', h + 'px'); st.setProperty('--t', t + 'px'); const cl = corpo.classList;
    mede.max = Math.max(mede.larg === window.innerWidth ? mede.max || 0 : 0, h, H); mede.larg = window.innerWidth;
    cl.toggle('mini', h < 430); cl.toggle('baixa', h < 610); cl.toggle('teclado', mede.max - h > 120);
    if (Mapa.mapa) Mapa.mapa.invalidateSize({ animate: false }); if (T && T.cabe && (T === TIPOS.desenho || T === TIPOS.ordem && !T.arr)) T.cabe();
  }
  const remede = () => { mede(); setTimeout(mede, 120); setTimeout(mede, 400) };
  if (vv) { vv.addEventListener('resize', mede); vv.addEventListener('scroll', mede) }
  addEventListener('resize', mede); addEventListener('orientationchange', remede);
  document.addEventListener('focusin', remede);
  document.addEventListener('focusout', () => { rascunha(true); setTimeout(() => { if (!campoAtivo()) window.scrollTo(0, 0); mede() }, 80); remede() });
  document.addEventListener('touchmove', e => { if (!(e.target.closest && e.target.closest('input'))) e.preventDefault() }, { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
  // tocar num botão não fecha o teclado
  document.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault() });
  const campoAtivo = () => { const a = document.activeElement; return a && a.tagName === 'INPUT' ? a : null };
  const foca = (el, fim) => { if (!el || campoAtivo() && campoAtivo() !== el) return; try { el.focus({ preventScroll: true }); if (fim) { const n = el.value.length; el.setSelectionRange(n, n) } } catch (e) { } };

  /* ---------- tela acesa ---------- */
  let luz = null, quer = false;
  async function acende() { if (!quer || document.hidden || luz || !navigator.wakeLock) return; try { luz = await navigator.wakeLock.request('screen'); luz.addEventListener('release', () => { luz = null }) } catch (e) { luz = null } }

  /* ---------- quem sou eu ---------- */
  const sala = (() => { try { return decodeURIComponent(location.hash.slice(1)) } catch (e) { return location.hash.slice(1) } })();
  const loc = /^local-([0-3])$/.exec(sala), LP = loc ? +loc[1] : null;
  const guarda = { le: (k, s = localStorage) => { try { return s.getItem(k) } catch (e) { return null } }, poe: (k, v, s = localStorage) => { try { v == null ? s.removeItem(k) : s.setItem(k, v) } catch (e) { } } };
  const id = loc ? 'local-' + LP : (() => { let x = guarda.le('ndj-id'); if (!x) { x = 'a' + Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(36)).join('').slice(0, 20); guarda.poe('ndj-id', x) } return x })();
  const PK = 'ndj-p:' + sala;
  let eu = loc ? LP : (x => x != null && /^[0-3]$/.test(x) ? +x : null)(guarda.le(PK)), ps = [], trocando = false, entrou = 0;

  /* ---------- ligação com a TV ---------- */
  const Rede = (() => {
    let peer = null, con = null, ligado = !!loc, ja = false, vivo = Date.now(), nt = 0, tm = 0, prazo = 0, ult = Date.now(), pn = 0, erro = '', velho = 0;
    function manda(m) {
      if (loc) { parent.postMessage({ ndj: 1, p: LP, m }, location.origin); return true }
      if (ligado && con && con.open) try { con.send(m); return true } catch (e) { cai() } return false;
    }
    const oi = forca => { entrou = Date.now(); manda({ t: 'oi', p: eu, id, forca: !!forca }) };
    function chegou() { ligado = ja = true; nt = 0; erro = ''; vivo = Date.now(); clearTimeout(prazo); clearTimeout(tm); clearTimeout(velho); $('#queda').hidden = true; manda({ t: 'ola', id }); if (eu != null) { reentra = true; oi() } else if (!V) espera(); T && T.pinta(); setTimeout(Mapa.traz, 2500) }
    function solta() { const c = con; con = null; if (c) try { c.close() } catch (e) { } }
    function liga() {
      const c = con = peer.connect(sala, { reliable: true, serialization: 'json' }); if (!c) return cai();
      c.on('open', () => c === con && chegou()); c.on('data', m => { if (c === con) { vivo = Date.now(); recebe(m) } });
      c.on('close', () => c === con && cai()); c.on('error', () => c === con && cai());
    }
    function tenta() {
      clearTimeout(tm); clearTimeout(prazo); solta(); nt++; prazo = setTimeout(cai, 9000);
      if (typeof Peer !== 'function') return cai();
      if (nt < 2 && peer && peer.open && !peer.destroyed && !peer.disconnected) return liga();
      const v = peer; peer = null; try { v && v.destroy() } catch (e) { }
      const q = new URLSearchParams(location.search).get('peer'), p = peer = q ? new Peer({ host: location.hostname, port: +q, path: '/', secure: false }) : new Peer();
      p.on('open', () => p === peer && !ligado && liga());
      p.on('error', e => { if (p !== peer || ligado) return; erro = e && e.type || ''; cai() });
    }
    function cai() {
      const era = ligado; ligado = false; clearTimeout(prazo); clearTimeout(tm); solta(); tm = setTimeout(tenta, 1000 * Math.min(3, Math.max(1, nt)));
      if (era) { clearTimeout(velho); velho = setTimeout(() => { if (!ligado && ja) $('#queda').hidden = false }, 500); T && T.pinta() } else if (!ja) procura(erro);
    }
    const ping = () => manda({ t: 'ping', n: ++pn });
    function volta() { if (loc) return ping(); if (!ligado) { nt = 0; tenta() } else { vivo = Math.max(vivo, Date.now() - 5000); ping(); setTimeout(bate, 2300) } }
    function bate() {
      const a = Date.now(); if (loc) { if (a - ult > 2900) { ult = a; V ? ping() : (manda({ t: 'ola', id }), oi(true)) } return }
      if (a - ult > 4500) { vivo = Math.max(vivo, a - 5000); ping() } ult = a; // acordou agora: dá uma chance antes de desistir
      if (ligado && a - vivo > 7000) return cai();
      if (ligado && bate.n++ % 3 === 0) ping();
      if (ligado && eu != null && !V && a - entrou > 2500) oi();
    } bate.n = 0;
    return {
      manda, oi, volta, get on() { return ligado }, get ja() { return ja },
      comeca() {
        if (loc) { ja = true; manda({ t: 'ola', id }); oi(true); setTimeout(Mapa.traz, 2500) } else if (!sala) return semSala(); else { procura(''); tenta() }
        setInterval(bate, 1000);
      },
    };
  })();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { rascunha(true); luz = null } else { acende(); relogio(); Rede.volta() } });
  addEventListener('pageshow', e => e.persisted && Rede.volta()); addEventListener('online', () => Rede.on || Rede.volta()); addEventListener('pagehide', () => rascunha(true));
  addEventListener('hashchange', () => location.reload());

  /* ---------- mensagens ---------- */
  let V = null, E = null, T = null, reentra = false, restaurou = false;
  if (loc) addEventListener('message', e => { if (e.origin === location.origin && e.source === parent && e.data && e.data.ndj === 1 && e.data.m) recebe(e.data.m) });
  function recebe(m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'sala') { ps = arr(m.ps).slice(0, 4); if (loc) return; if (eu == null && !trocando && m.eu != null && ps[m.eu]) return entra(m.eu); if (eu == null || trocando) escolha() }
    else if (m.t === 'ocupado') { if (loc) return Rede.oi(true); const p = +m.p; eu = null; V = null; guarda.poe(PK, null); escolha(); pergunta(p) }
    else if (m.t === 'saiu') { if (loc) return; eu = null; guarda.poe(PK, null); escolha('Outro celular entrou com o seu nome.'); Rede.manda({ t: 'ola', id }) }
    else if (m.t === 'pong') { if (typeof m.seg === 'number' && V && typeof V.seg === 'number') hora(m.seg, V.pausa, true) }
    else if (m.t === 'v' && m.v && typeof m.v === 'object' && eu != null && !trocando) vista(m.v);
  }
  function entra(p, forca) { eu = p; trocando = false; V = null; guarda.poe(PK, p); fechaCaixa(); tela.className = ''; tela.innerHTML = '<div class="roda"></div><h2>Entrando…</h2>'; T = null; pe.hidden = true; Rede.oi(forca) }

  /* ---------- telas antes do jogo ---------- */
  function neutra(h, c = '') { V = null; T = null; E = null; pintaCor('#d3163a', '#fff'); $('#topo').hidden = $('#tempo').hidden = pe.hidden = true; tela.className = c; tela._h = null; poe(tela, h) }
  function procura(erro) { if (procura.t0 == null) procura.t0 = Date.now(); const lento = Date.now() - procura.t0 > 7000 || erro === 'peer-unavailable'; neutra(`<h1>Noite de Jogos</h1><div class="roda"></div><p class="det" role="status">${lento ? 'Ainda procurando a TV…' : 'Procurando a TV…'}</p>${lento ? '<p class="det">Confira se o jogo está aberto na TV e se o celular está com internet. Se ele pedir acesso à rede local, toque em Permitir.</p>' : ''}`) }
  function espera() { neutra('<h1>Noite de Jogos</h1><div class="roda"></div><p class="det">Conectado! Só um instante…</p>') }
  function semSala() { neutra(`<h1>Noite de Jogos</h1>${ico('tv', 'gigante')}<p class="det">Aponte a câmera do celular para o código que aparece na TV.</p>`) }
  function escolha(av = '') {
    if (av) escolha.av = av; const h = `<h1>Quem é você?</h1>${escolha.av ? `<p class="det">${esc(escolha.av)}</p>` : ''}<div class="nomes">${ps.map((j, p) => { const u = j.on && !(trocando && p === eu); return `<button type="button" class="nome ${u ? 'usado' : ''}" data-p="${p}" style="--c:${cor(j.c, '#21142b')}">${tok(j)}<span>${esc(j.n)}</span>${u ? `<small>${ico('lock')}já entrou</small>` : trocando && p === eu ? '<small>você agora</small>' : ''}</button>` }).join('')}</div>`;
    if (tela.className !== 'escolhe') { neutra(h, 'escolhe') } else poe(tela, h);
  }
  function pergunta(p) {
    const c = $('#caixa'); c.hidden = false; c.innerHTML = `<div class="carta" role="dialog" aria-modal="true"><h2>${esc((ps[p] || {}).n || 'Este nome')} já está em outro celular</h2><p>Entrar no lugar?</p><button type="button" class="btn go" data-forca="${p}">Entrar no lugar</button><button type="button" class="btn" data-fecha>Voltar</button></div>`;
  }
  const fechaCaixa = () => { $('#caixa').hidden = true };

  /* ---------- tempo ---------- */
  let fimT = null, parado = null, acabou = false;
  const resta = () => parado != null ? parado : fimT == null ? null : Math.max(0, (fimT - Date.now()) / 1000);
  function hora(seg, pausa, suave) {
    if (typeof seg !== 'number' || !isFinite(seg)) { fimT = parado = null } else if (pausa) { parado = Math.max(0, seg) } else { const novo = Date.now() + seg * 1000; if (!suave || parado != null || fimT == null || Math.abs(novo - fimT) > 500) fimT = novo; parado = null }
    relogio();
  }
  function relogio() {
    const r = resta(), t = $('#tempo'); mostra(t, V && r != null); if (!V || r == null) { if (acabou) { acabou = false; T && T.pinta() } return }
    const n = Math.ceil(r - .02), resp = T && T.resp, q = $('b', t), dur = Number(V.dur) > 0 ? V.dur : Math.max(r, 1);
    $('i', t).style.transform = `scaleX(${Math.max(0, Math.min(1, r / dur))})`;
    t.classList.toggle('hot', !!resp && r > 0 && r <= 5 && !V.pausa); t.classList.toggle('zero', r <= 0);
    poe(q, V.pausa ? ico('pause') + Math.max(0, n) : r <= 0 && resp ? 'Tempo!' : (resp && r <= 5 && r > 0 ? ico('clock') : '') + Math.max(0, n));
    if (resp && r > 0 && r <= 5 && !V.pausa && relogio.n !== n) { relogio.n = n; if (n <= 3 && !(E && E.env != null)) vibra(25) }
    if (resp && r <= 0 && !acabou) { T.fecha && T.fecha(); rascunha(true); acabou = true; vibra(120); fala('Tempo!'); T.pinta() } else if (acabou && r > .4) { acabou = false; T && T.pinta() }
  }
  setInterval(relogio, 100);

  /* ---------- rascunho e envio ---------- */
  let dT = 0;
  function muda(v) { if (!E) return; E.val = v; E.sujo = true; lembra(); clearTimeout(dT); const r = resta(); dT = setTimeout(rascunha, r != null && r < 1.5 ? 60 : 250) }
  function rascunha(ja) { clearTimeout(dT); if (!E || !V || !E.sujo) return; const v = T.rasc ? T.rasc() : E.val; if (v == null) return; if (Rede.manda({ t: 'd', k: V.k, v })) E.sujo = false }
  function envia(v) { if (!V || !E) return; clearTimeout(dT); E.env = v; E.mud = false; E.sujo = false; E.em = Date.now(); E.foi = Rede.manda({ t: 'r', k: V.k, v }); lembra(); vibra(35); T.pinta() }
  function lembra() { if (E && V) guarda.poe('ndj-r', JSON.stringify({ sala, eu, k: V.k, tipo: V.tipo, val: E.val, env: E.env, ano: E.ano }), sessionStorage) }
  const podeR = () => !acabou && !(V && V.pausa) && !!E && (E.env == null || E.mud);
  const podeE = () => !acabou && !!E && (E.env == null || E.mud); // na pausa dá para escrever, só não envia
  function mudar() { if (!E || acabou || V.pausa) return; E.mud = true; T.pinta(); const q = $('#q'); q && foca(q, true) }
  function pronto() { if (!E || E.feito) return; E.feito = true; E.em = Date.now(); Rede.manda({ t: 'b', k: V.k, a: 'pronto' }); vibra(25); T.pinta() }

  /* ---------- botão de baixo ---------- */
  let aoIr = null, aoSec = null;
  function base({ rot = '', cls = '', on = null, sec: s = null, aoS = null, nt = '' }) {
    pe.hidden = false; mostra($('#bts'), rot); poe(ir, rot); const c = 'btn go ' + cls; if (ir.className !== c) ir.className = c; ir.disabled = !on; aoIr = on; mostra(sec, s); if (s) poe(sec, s); aoSec = aoS; mostra(nota, nt); if (nt) poe(nota, nt);
  }
  ir.addEventListener('click', () => aoIr && aoIr()); sec.addEventListener('click', () => aoSec && aoSec());
  const fechado = ok => base({ rot: ico('clock') + 'Tempo!', cls: 'tempo', nt: E.env != null ? 'Sua resposta foi enviada.' : ok || 'Sem resposta desta vez.' });
  // estado do botão para quem responde e confirma: amarelo = falta enviar, verde = enviado
  function peEnvio({ rot = 'Enviar', off = '', vai, passo, ok = '', nt = '' }) {
    if (acabou) return fechado(ok); const mud = E.env != null && E.mud;
    if (E.env != null && !E.mud) return base({ rot: Rede.on ? ico('check') + (E.env === '' ? 'Passou' : 'Enviado') : 'Enviando…', cls: Rede.on ? 'ok' : 'indo', sec: V.pausa ? null : 'Mudar resposta', aoS: mudar });
    if (V.pausa) return base({ rot: ico('pause') + 'Pausa', cls: 'off' });
    base({ rot: off || (mud ? 'Enviar de novo' : rot), cls: off ? 'off' : '', on: off ? null : vai, sec: passo ? 'Passo' : null, aoS: passo, nt: mud ? 'Por enquanto vale a que você já enviou.' : nt });
  }
  // para quem responde com um toque só
  function peToque(antes, curto) {
    if (acabou) return fechado(); if (V.pausa) return base({ rot: ico('pause') + 'Pausa', cls: 'off' });
    if (E.env == null) return base({ rot: antes, cls: 'off', nt: curto ? '' : 'Um toque já envia' }); base({ rot: Rede.on ? ico('check') + (E.env === 'P' ? 'Você pulou' : curto ? 'Enviado. Pode mudar' : 'Enviado') : 'Enviando…', cls: Rede.on ? 'ok' : 'indo', nt: curto ? '' : 'Quer mudar? É só tocar em outra.' });
  }
  function pePronto(rot) {
    if (!rot) return base({ nt: 'Olhe para a TV' }); const f = E.feito, q = nomes(V.falta), es = V.esp === 1 && !f;
    base({ rot: f ? ico('check') + 'Pronto' : esc(rot), cls: f ? 'ok' : '', on: f ? null : pronto, nt: f ? (q ? 'Esperando ' + esc(q) : 'Já vai…') : V.esp === 2 ? 'Sem pressa, podem conversar.' : '', sec: es ? ico('pause') + 'Esperar' : null, aoS: () => { Rede.manda({ t: 'b', k: V.k, a: 'espera' }); vibra(25) } });
  }

  /* ---------- pedaços ---------- */
  const OFF = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" data-1p-ignore data-lpignore="true"';
  const campo = (o = '', q = 'q') => `<div class="campo"><input id="${q}" ${OFF} ${o}><span class="cad">${ico('lock')}</span></div>`;
  const enter = (el, f) => el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); if (!e.repeat) f() } });
  // segurar o botão anda rápido
  function segura(b, f) {
    let t = 0; const para = () => { clearTimeout(t); t = 0 }; b.addEventListener('pointerdown', e => { if (e.button) return; try { b.setPointerCapture(e.pointerId) } catch (x) { } para(); f(); let n = 0; const vai = () => { n++; f(n > 25 ? 5 : 1); t = setTimeout(vai, 95) }; t = setTimeout(vai, 420) });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => b.addEventListener(k, para)); b.addEventListener('click', e => { if (e.detail === 0) f() }); b.addEventListener('contextmenu', e => e.preventDefault());
  }
  function estiloCampo(q, livre) { q.readOnly = !livre; q.parentNode.classList.toggle('foi', E.env != null && !E.mud) }

  /* ---------- um desenho por tipo de vista ---------- */
  // o link só aparece fora dos jogos, para ninguém trocar de nome sem querer; o desenho no topo serve sempre
  const linkTroca = v => !v.sub && /^noite de jogos$/i.test(v.tit || '') ? `<button type="button" class="link" data-troca>Não sou ${esc((v.eu || {}).n || 'eu')}</button>` : '';
  const TIPOS = {
    espera: { monta: v => tela.innerHTML = `${ico('tv', 'gigante')}<h1>${esc(v.txt || 'Olhe para a TV')}</h1>${v.det ? `<p class="det">${esc(v.det)}</p>` : ''}${linkTroca(v)}`, pinta(a) { if (a) { $('h1', tela).textContent = V.txt || 'Olhe para a TV'; const d = $('.det', tela); if (d) d.textContent = V.det || '' } pe.hidden = true } },
    pronto: { monta: v => tela.innerHTML = `<h1>${esc(v.txt)}</h1>${v.det ? `<p class="det">${esc(v.det)}</p>` : ''}${linkTroca(v)}`, pinta(a) { if (a) { $('h1', tela).textContent = V.txt || ''; const d = $('.det', tela); if (d) d.textContent = V.det || '' } pePronto(V.bt || 'Estou pronto') } },
    texto: {
      resp: true, monta(v) {
        tela.innerHTML = `${v.lab ? `<label class="lab" for="q">${esc(v.lab)}</label>` : ''}${campo(`type="text" maxlength="${+v.max || 60}" placeholder="${esc(v.ph || 'Toque e escreva')}"`)}`;
        const q = $('#q'); q.value = E.val ?? E.env ?? ''; q.addEventListener('input', () => { if (podeE()) { muda(q.value); this.pinta() } else q.value = E.val ?? E.env ?? '' }); enter(q, () => this.vai()); q.addEventListener('click', () => { if (E.env != null && !E.mud) mudar() });
      },
      vai() { const t = $('#q').value.trim(); if (!podeR()) return; if (!t) return treme($('.campo', tela)); envia(t); $('#q').blur() },
      passa() { if (!podeR()) return; $('#q').value = ''; E.val = ''; envia(''); $('#q').blur() },
      pinta() {
        const q = $('#q'), livre = !acabou && (E.env == null || E.mud); estiloCampo(q, livre); if (E.env != null && !E.mud && q.value !== E.env) q.value = E.val = E.env;
        peEnvio({ off: q.value.trim() ? '' : 'Escreva para enviar', vai: () => this.vai(), passo: V.passo && !q.value.trim() ? () => this.passa() : null, ok: q.value.trim() ? 'Valeu o que estava escrito.' : '' });
      }, foco: () => E.env == null && foca($('#q')),
    },
    numero: {
      resp: true, monta(v) {
        const R = arr(v.rapidos); tela.innerHTML = `<label class="lab" for="q">${esc(v.lab || 'Seu número')}</label><div class="passos"><button type="button" class="pm" data-d="-1" aria-label="Menos">${ico('menos')}</button>${campo('type="text" inputmode="numeric" pattern="[0-9]*" maxlength="9" placeholder="0"')}<button type="button" class="pm" data-d="1" aria-label="Mais">${ico('mais')}</button></div>${v.unid ? `<p class="unid">${esc(v.unid)}</p>` : ''}${R.length ? `<div class="chips">${R.slice(0, 6).map(n => `<button type="button" class="chip" data-r="${esc(n)}">${esc(typeof n === 'number' ? n.toLocaleString('pt-BR') : n)}</button>`).join('')}</div>` : ''}`;
        const q = $('#q'); q.value = E.val ?? E.env ?? ''; const poeN = n => { q.value = n; muda(n); this.pinta() };
        q.addEventListener('input', () => { if (!podeE()) { q.value = E.val ?? E.env ?? ''; return } const neg = +V.min < 0 && /^-/.test(q.value), t = q.value.replace(/\D/g, ''); q.value = (neg ? '-' : '') + t; muda(t === '' ? null : +q.value); this.pinta() });
        enter(q, () => this.vai()); q.addEventListener('click', () => { if (E.env != null && !E.mud) mudar() });
        $$('.pm', tela).forEach(b => segura(b, (p = 1) => { if (podeR()) poeN(this.cabe(q.value === '' ? (+V.min || 0) + (+b.dataset.d > 0 && !(+V.min > 0) ? 1 : 0) : +q.value + b.dataset.d * p)) }));
        $$('.chip', tela).forEach(b => b.addEventListener('click', () => { if (E.env != null && !E.mud) mudar(); if (!podeR()) return; const r = b.dataset.r; vibra(10); poeN(this.cabe(/^[+]/.test(r) ? (+q.value || 0) + +r : +r)) }));
      },
      cabe: n => Math.max(V.min == null ? -Infinity : +V.min, Math.min(V.max == null ? Infinity : +V.max, n)),
      ruim() { const t = $('#q').value, n = +t; return t === '' || t === '-' ? 'Escolha um número' : V.min != null && n < +V.min ? 'O mínimo é ' + V.min : V.max != null && n > +V.max ? 'O máximo é ' + V.max : '' },
      vai() { if (!podeR()) return; if (this.ruim()) return treme($('.campo', tela)); E.val = +$('#q').value; envia(E.val); $('#q').blur() },
      rasc() { return E.val == null || this.ruim() ? null : +E.val },
      pinta() {
        const q = $('#q'), livre = !acabou && (E.env == null || E.mud); estiloCampo(q, livre); if (E.env != null && !E.mud && q.value !== String(E.env)) q.value = E.val = E.env;
        $$('.chip', tela).forEach(b => b.classList.toggle('sel', q.value !== '' && b.dataset.r === q.value)); peEnvio({ off: this.ruim(), vai: () => this.vai(), ok: this.ruim() ? '' : 'Valeu o número que estava aí.' });
      }, foco: () => E.env == null && foca($('#q')),
    },
    chute: {
      resp: true, monta(v) {
        E.oks = arr(v.chk).map(c => !!c.ok); E.tinhaFim = !!v.fim; E.ultV = v.ult ?? null; E.trv = !!v.trava;
        tela.innerHTML = `<div class="selos">${arr(v.chk).map(c => `<span class="ck"><i></i>${esc(c.n)}</span>`).join('')}<span class="vale" hidden></span></div><div class="fimc carta" hidden></div><div class="zona">${v.lab ? `<label class="lab" for="q">${esc(v.lab)}</label>` : ''}${campo(`type="text" maxlength="${+v.max || 70}" placeholder="${esc(v.ph || 'Seu palpite')}"`)}</div><div class="ret" role="status"></div>
        ${v.ano ? `<div class="ano"><div class="rot"></div><div class="passos"><button type="button" class="pm" data-d="-1" aria-label="Ano anterior">${ico('menos')}</button>${campo('type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="Ano" aria-label="Ano"', 'qa')}<button type="button" class="pm" data-d="1" aria-label="Próximo ano">${ico('mais')}</button></div></div>` : ''}`;
        const q = $('#q'); q.value = E.val && !v.trava ? E.val : ''; q.addEventListener('input', () => { if (V.trava || V.fim) { q.value = ''; return } if (q.value) E.ret = null; muda(q.value); this.pinta() }); enter(q, () => this.vai());
        if (v.ano) {
          const a = $('#qa'); E.anoEnv = v.ano.env ?? null; a.value = E.ano ?? E.anoEnv ?? ''; if (E.ano != null && E.anoEnv == null) this.anoLogo();
          a.addEventListener('input', () => { a.value = a.value.replace(/\D/g, ''); if (acabou) return; E.ano = a.value; lembra(); this.anoLogo(); this.pinta() }); enter(a, () => { this.anoVai(true); if (!V.fim) { a.blur(); foca(q) } else a.blur() }); a.addEventListener('blur', () => this.anoVai());
          $$('.ano .pm', tela).forEach(b => segura(b, (p = 1) => { if (acabou || V.pausa) return; const mi = +V.ano.min || 1950, ma = +V.ano.max || 2030; a.value = /^\d{4}$/.test(a.value) ? Math.max(mi, Math.min(ma, +a.value + b.dataset.d * p)) : Math.round((mi + ma) / 10) * 5; E.ano = a.value; lembra(); this.anoLogo(); this.pinta() }));
        }
      },
      anoBom() { const a = $('#qa'); if (!a || !/^\d{4}$/.test(a.value)) return null; const n = +a.value; return n >= (+V.ano.min || 0) && n <= (+V.ano.max || 9999) ? n : null },
      anoLogo() { clearTimeout(this.tA); const r = resta(); this.tA = setTimeout(() => this.anoVai(), r != null && r < 2 ? 90 : 650) },
      anoVai(forca) { clearTimeout(this.tA); if (T !== this || !V.ano || acabou || V.pausa) return; const n = this.anoBom(); if (n == null) { if (forca) treme($('.ano', tela)); return } if (n === E.anoEnv && E.anoFoi !== false) return; E.anoEnv = n; E.anoEm = Date.now(); E.anoFoi = Rede.manda({ t: 'r', k: V.k, v: { ano: n } }); vibra(20); this.pinta() },
      fecha() { this.anoVai() },
      vai() {
        const q = $('#q'), g = q.value.trim(); if (acabou || V.pausa || V.trava || V.fim || E.pend) return; if (!g) { treme($('.campo', tela)); return foca(q) }
        clearTimeout(dT); E.sujo = false; E.pend = { g, em: Date.now() }; E.ret = null; Rede.manda({ t: 'r', k: V.k, v: { g } }); vibra(20); this.pinta(); setTimeout(() => { if (T === this && E.pend && Rede.on && Date.now() - E.pend.em > 1300) { if (arr(V.chk).some(c => c.ok)) { E.ret = '<span>Esse você já acertou</span>'; this.limpa(E.pend.g) } E.pend = null; this.pinta() } }, 1400);
      },
      rasc: () => E.pend || V.trava || V.fim || !String(E.val || '').trim() ? null : { g: String(E.val).trim() },
      volta() { if (E.pend) { E.pend.em = Date.now(); Rede.manda({ t: 'r', k: V.k, v: { g: E.pend.g } }) } if (V.ano && E.anoEnv != null && V.ano.env == null) { E.anoFoi = false; this.anoVai() } },
      limpa(g) { const q = $('#q'); if (g == null || q.value.trim() === g) { q.value = ''; E.val = ''; E.sujo = false; lembra() } },
      pinta() {
        const lb = $('.lab', tela); if (lb && V.lab) lb.textContent = V.lab; const q = $('#q'), ck = arr(V.chk), S = $$('.ck', tela), novo = ck.findIndex((c, i) => c.ok && !E.oks[i]), g = E.pend && E.pend.g; let bom = null;
        ck.forEach((c, i) => { if (!S[i]) return; S[i].classList.toggle('ok', !!c.ok); poe($('i', S[i]), ico(c.ok ? 'check' : 'vazio')); E.oks[i] = !!c.ok });
        if (novo >= 0) { bom = S[novo]; E.ret = `<span class="bom">${ico('check')} ${esc(ck[novo].n)}: certo!</span>`; E.pend = null; this.limpa(g) }
        if (V.fim && !E.tinhaFim) { E.tinhaFim = true; E.pend = null; this.limpa(); bom = $('.fimc', tela); if (campoAtivo() === q) q.blur() } if (!V.fim) E.tinhaFim = false;
        const ult = V.ult ?? null, errou = !bom && !V.fim && (E.pend ? !!V.trava || ult != null && liso(ult) === liso(g) : (V.trava && !E.trv) || ult != null && ult !== E.ultV);
        if (errou) { E.pend = null; this.limpa(g); E.ret = ult != null && ult !== '' ? `<span>${ico('x')} “${esc(ult)}” não é</span>` : null; treme($('.zona', tela)); vibra([60, 40, 60]); fala(V.trava || 'Não é') } E.ultV = ult;
        const abriu = E.trv && !V.trava; E.trv = !!V.trava; if (abriu) { E.ret = null; vibra(30) }
        const vl = $('.vale', tela); mostra(vl, V.vale != null && V.vale !== ''); vl.textContent = typeof V.vale === 'number' || /^\d+$/.test(V.vale) ? `Vale ${V.vale}` : V.vale || '';
        const fc = $('.fimc', tela); mostra(fc, V.fim); if (V.fim) poe(fc, `<span class="bola sim">${ico('check')}</span><h2>${esc(V.fim)}</h2>`); mostra($('.zona', tela), !V.fim);
        if (!acabou) E.zero = 0; else if (!E.zero) { E.zero = Date.now(); setTimeout(() => T === this && this.pinta(), 1600) } const duro = acabou && Date.now() - E.zero > 1500, preso = !!V.trava || duro; $('.campo', tela).classList.toggle('preso', preso); q.readOnly = duro; q.placeholder = V.trava ? 'Espere…' : duro ? '' : V.ph || 'Seu palpite'; if (V.trava && q.value) this.limpa();
        const rt = $('.ret', tela); mostra(rt, !V.fim); poe(rt, V.trava ? (E.ret || '') : E.ret || '');
        if (V.ano) { if (V.ano.env != null && V.ano.env !== E.anoEnv && Date.now() - (E.anoEm || 0) > 1500) { E.anoEnv = V.ano.env; const a = $('#qa'); if (campoAtivo() !== a) a.value = E.ano = String(V.ano.env) } const n = this.anoBom(), ok = n != null && n === E.anoEnv, r = $('.ano .rot', tela), a = $('#qa'); r.classList.toggle('ok', ok); poe(r, ok ? '<b>Ano enviado</b>Pode mudar' : a.value.length === 4 && n == null ? `<b>Que ano é?</b>De ${+V.ano.min} a ${+V.ano.max}` : a.value ? '<b>Que ano é?</b>Escolhendo…' : `<b>Que ano é?</b>${acabou ? 'Sem resposta' : 'Envia sozinho'}`); a.readOnly = acabou; a.parentNode.classList.toggle('foi', ok) }
        if (acabou) base({ rot: ico('clock') + 'Tempo!', cls: 'tempo' }); else if (V.fim) base({ nt: V.ano && E.anoEnv == null ? 'Falta só o ano' : 'Olhe para a TV' }); else if (V.pausa) base({ rot: ico('pause') + 'Pausa', cls: 'off' });
        else if (V.trava) base({ rot: ico('lock') + 'Espere', cls: 'off', nt: esc(V.trava) }); else if (E.pend) base({ rot: Rede.on ? 'Conferindo…' : 'Enviando…', cls: 'indo' }); else base({ rot: q.value.trim() ? 'Enviar' : 'Escreva para enviar', cls: q.value.trim() ? '' : 'off', on: q.value.trim() ? () => this.vai() : null, nt: V.nao === 'ok' ? esc(V.naoTxt || '') : '', sec: V.nao && V.nao !== 'ok' && !q.value.trim() ? esc(V.nao) : null, aoS: () => { clearTimeout(this.tA); this.anoVai(); Rede.manda({ t: 'r', k: V.k, v: { nao: 1 } }); vibra(20); base({ rot: 'Enviando…', cls: 'indo' }) } });
        if (bom) festa(bom); if (abriu && !campoAtivo()) foca(q);
      }, foco: () => !V.fim && !V.trava && foca($('#q')),
    },
    ordem: {
      resp: true, monta(v) {
        const its = arr(v.itens), ids = its.map(i => i.id), vale = a => Array.isArray(a) && a.length === ids.length && ids.every(x => a.includes(x)) ? [...a] : null; E.ids = vale(E.val) || vale(E.env) || ids; const M = new Map(its.map(i => [i.id, i]));
        tela.innerHTML = `<p class="ponta">${ico('up')}${esc(v.de || 'Mais antigo')}</p><ol id="ls" style="--n:${its.length}">${E.ids.map(i => `<li><span class="pega">${ico('pega')}</span><span class="tx">${esc(M.get(i).t)}</span><button type="button" class="seta" data-s="-1" aria-label="Subir">${ico('up')}</button><button type="button" class="seta" data-s="1" aria-label="Descer">${ico('down')}</button></li>`).join('')}</ol><p class="ponta">${ico('down')}${esc(v.ate || 'Mais recente')}</p>`;
        const ls = $('#ls'); [...ls.children].forEach((li, i) => li._id = E.ids[i]); ls.addEventListener('pointerdown', e => this.pega(e)); ls.addEventListener('click', e => { const b = e.target.closest('.seta'); if (b && podeR()) this.passo(b.closest('li'), +b.dataset.s) }); ls.addEventListener('contextmenu', e => e.preventDefault());
      },
      cabe() { $$('#ls li').forEach(li => { const x = $('.tx', li); x.style.fontSize = ''; let f = parseFloat(getComputedStyle(x).fontSize); while (f > 11.5 && x.scrollHeight > li.clientHeight - 2) x.style.fontSize = (f -= .5) + 'px' }) },
      passo_(li) { const L = $('#ls').children; return L.length > 1 ? L[1].offsetTop - L[0].offsetTop : li.offsetHeight + 6 },
      passo(li, d) {
        const ls = $('#ls'), o = d < 0 ? li.previousElementSibling : li.nextElementSibling; if (!o || this.arr) return; const h = this.passo_(li); d < 0 ? ls.insertBefore(li, o) : ls.insertBefore(o, li); vibra(10);
        if (!calmo.matches && li.animate) { li.animate([{ transform: `translateY(${-d * h}px)`, zIndex: 3 }, { transform: 'none', zIndex: 3 }], { duration: 170, easing: 'ease-out' }); o.animate([{ transform: `translateY(${d * h}px)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }) } this.grava();
      },
      grava() { E.ids = [...$('#ls').children].map(l => l._id); muda(E.ids); this.pinta() },
      pega(e) {
        const li = e.target.closest('li'); if (!li || e.target.closest('.seta') || this.arr || e.button || !podeR()) return; const ls = $('#ls'), L = [...ls.children], i = L.indexOf(li), h = this.passo_(li), y0 = e.clientY; let j = i, y = 0; e.preventDefault();
        try { li.setPointerCapture(e.pointerId) } catch (x) { } li.classList.add('pego'); vibra(8);
        const poeT = () => { li.style.transform = `translateY(${y}px)${calmo.matches ? '' : ' scale(1.025)'}` }; L.forEach(o => { if (o !== li) o.style.transition = calmo.matches ? '' : 'transform .16s ease-out' });
        const move = ev => { if (ev.pointerId !== e.pointerId) return; y = Math.max(-i * h - 10, Math.min((L.length - 1 - i) * h + 10, ev.clientY - y0)); poeT(); const n = Math.max(0, Math.min(L.length - 1, i + Math.round(y / h))); if (n !== j) { j = n; vibra(8); L.forEach((o, k) => { if (o !== li) o.style.transform = k > i && k <= j ? `translateY(${-h}px)` : k < i && k >= j ? `translateY(${h}px)` : '' }) } };
        const fim = ev => {
          if (ev && ev.pointerId !== e.pointerId) return; li.removeEventListener('pointermove', move); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => li.removeEventListener(k, fim)); this.arr = null; const falta = y - (j - i) * h;
          L.forEach(o => { o.style.transition = ''; o.style.transform = '' }); li.classList.remove('pego'); if (j !== i) { ls.insertBefore(li, j > i ? L[j].nextSibling : L[j]) } if (!calmo.matches && li.animate && Math.abs(falta) > 1) li.animate([{ transform: `translateY(${falta}px)`, zIndex: 4 }, { transform: 'none', zIndex: 4 }], { duration: 140, easing: 'ease-out' }); if (j !== i) this.grava(); else this.pinta();
        };
        this.arr = fim; li.addEventListener('pointermove', move); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => li.addEventListener(k, fim));
      },
      fecha() { if (this.arr) this.arr() },
      vai() { if (podeR()) { this.fecha(); E.val = E.ids; envia([...E.ids]) } },
      pinta() {
        if (this.arr && podeR()) return; const ls = $('#ls'); if (!ls) return; ls.classList.toggle('preso', !podeR()); ls.classList.toggle('foi', E.env != null && !E.mud); [...ls.children].forEach((l, i, L) => { const s = $$('.seta', l); s[0].disabled = !i; s[1].disabled = i === L.length - 1 });
        peEnvio({ vai: () => this.vai(), ok: E.val ? 'Valeu a ordem que está aí.' : '', nt: E.val || corpo.classList.contains('baixa') ? '' : 'Arraste ou use as setas' });
      },
    },
    mapa: {
      resp: true, monta(v) {
        tela.innerHTML = `<div class="vaso"><div class="roda"></div></div>`; const k = V.k;
        Mapa.traz().then(() => { if (!V || V.k !== k || T !== this) return; const vs = $('.vaso', tela); vs.innerHTML = ''; Mapa.poe(vs, V.eu, ll => { if (!podeR()) return false; muda(ll); vibra(12); this.pinta(); return true }, () => podeR()); const p = E.val || E.env; if (p) Mapa.pino(p); this.pinta() }).catch(() => { if (T === this && V.k === k) { $('.vaso', tela).innerHTML = '<p class="det">O mapa não abriu. Tentando de novo…</p>'; setTimeout(() => T === this && V.k === k && this.monta(V), 2000) } });
      },
      vai() { if (podeR() && E.val) envia(E.val) },
      pinta() { Mapa.solto(podeR()); if (E.env != null && !E.mud && Mapa.mapa) Mapa.pino(E.val = E.env); peEnvio({ rot: 'Confirmar', off: E.val ? '' : 'Toque no mapa', vai: () => this.vai(), ok: E.val ? 'Valeu o lugar marcado.' : '' }) },
    },
    letras: {
      resp: true, monta(v) {
        tela.innerHTML = `<p class="info" role="status" hidden></p><div class="ops">${arr(v.ops).map((t, i) => `<button type="button" class="op" data-i="${i}"><span class="lt">${'ABCDEF'[i]}</span><span class="tx">${esc(t)}</span><span class="am" hidden></span><span class="marca">${ico('check')}</span></button>`).join('')}</div>${arr(v.aj).length ? `<div class="ajs">${arr(v.aj).map((a, i) => `<button type="button" class="aj" data-j="${i}">${esc(a.n)}</button>`).join('')}</div>` : ''}`;
        $$('.op', tela).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; if (acabou || V.pausa || arr(V.corte).includes(i) || E.env === i && E.foi !== false) return; envia(i) }));
        $$('.aj', tela).forEach(b => b.addEventListener('click', () => { const a = arr(V.aj)[+b.dataset.j]; if (!a || !a.ok || acabou || V.pausa || E.aj) return; E.aj = Date.now(); Rede.manda({ t: 'r', k: V.k, v: { aj: a.k } }); vibra(25); this.pinta(); setTimeout(() => { if (T === this) { E.aj = 0; this.pinta() } }, 1200) }));
      },
      pinta() {
        const c = arr(V.corte), am = arr(V.amigos); $$('.op', tela).forEach((b, i) => { const s = E.env === i, f = c.includes(i), a = $('.am', b); b.classList.toggle('sel', s); b.classList.toggle('fora', f); b.setAttribute('aria-pressed', s); b.disabled = acabou || !!V.pausa || f; mostra(a, V.amigos); if (V.amigos) poe(a, ico('gente') + (+am[i] || 0)) });
        $$('.aj', tela).forEach((b, i) => { const a = arr(V.aj)[i] || {}; b.disabled = !a.ok || acabou || !!V.pausa || !!E.aj }); const f = $('.info', tela); mostra(f, V.info); f.textContent = V.info || ''; peToque('Toque na resposta');
      },
    },
    // preço em reais: digita à vontade ou soma com os botões (R$ 1.000 já sai formatado)
    'pr-preco': {
      resp: true, monta(v) {
        const curto = n => n >= 1e6 ? n / 1e6 + ' milhão' : n >= 1e3 ? n / 1e3 + ' mil' : String(n);
        tela.innerHTML = `<label class="lab" for="q">${esc(v.lab || 'Seu preço')}</label>${v.sv ? `<p class="pr-sv">${esc(v.sv)}</p>` : ''}${campo('type="text" inputmode="numeric" maxlength="16" placeholder="R$ 0"')}<div class="pr-som">${arr(v.soma).map(n => `<button type="button" class="chip" data-s="${+n}">+${curto(+n)}</button>`).join('')}<button type="button" class="chip pr-zera">Zerar</button></div>`;
        const q = $('#q'); q.value = this.fmt(E.val ?? E.env); const poeN = n => { n = Math.min(+V.max || 1e9, n); q.value = this.fmt(n); muda(n); this.pinta() };
        const abre = () => { if (E.env != null && !E.mud) mudar(); return podeR() };
        q.addEventListener('input', () => { if (!podeE()) { q.value = this.fmt(E.val ?? E.env); return } const t = q.value.replace(/\D/g, '').slice(0, 9); q.value = t === '' ? '' : this.fmt(+t); muda(t === '' ? null : +t); this.pinta(); try { q.setSelectionRange(q.value.length, q.value.length) } catch (e) { } });
        enter(q, () => this.vai()); q.addEventListener('click', () => { if (E.env != null && !E.mud) mudar() });
        $$('[data-s]', tela).forEach(b => b.addEventListener('click', () => { if (!abre()) return; vibra(10); poeN((this.num() || 0) + +b.dataset.s) }));
        $('.pr-zera', tela).addEventListener('click', () => { if (!abre()) return; vibra(10); q.value = ''; muda(null); this.pinta() });
      },
      fmt: n => n == null || n === '' ? '' : 'R$ ' + Number(n).toLocaleString('pt-BR'),
      num() { const t = $('#q').value.replace(/\D/g, ''); return t === '' ? null : +t },
      ruim() { const n = this.num(); return n == null ? 'Dê seu preço' : n < (+V.min || 1) ? 'O mínimo é R$ ' + (+V.min || 1) : '' },
      vai() { if (!podeR()) return; if (this.ruim()) return treme($('.campo', tela)); E.val = this.num(); envia(E.val); $('#q').blur() },
      rasc() { return this.ruim() ? null : this.num() },
      pinta() {
        const q = $('#q'), livre = !acabou && (E.env == null || E.mud); estiloCampo(q, livre); if (E.env != null && !E.mud) { E.val = E.env; if (q.value !== this.fmt(E.env)) q.value = this.fmt(E.env) }
        $$('.chip', tela).forEach(b => b.disabled = acabou || !!V.pausa); peEnvio({ off: this.ruim(), vai: () => this.vai(), ok: this.ruim() ? '' : 'Valeu o preço que estava aí.' });
      },
    },
    duas: {
      resp: true, monta(v) {
        tela.innerHTML = `${v.lab ? `<h2 class="lab">${esc(v.lab)}</h2>` : ''}<div class="ops ${arr(v.ops).some(o => String(o.t).length > 40) ? 'longo' : ''} ${v.uma ? 'uma' : ''}">${arr(v.ops).map((o, i) => `<button type="button" class="op" data-i="${i}">${o.ico && ICO[o.ico] ? ico(o.ico) : ''}<span class="tx">${esc(o.t)}</span><span class="marca">${ico('check')}</span></button>`).join('')}</div>`;
        $$('.op', tela).forEach(b => b.addEventListener('click', () => { const o = arr(V.ops)[+b.dataset.i]; if (!o || acabou || V.pausa || V.uma && E.env != null && !igual(E.env, o.v) || igual(E.env, o.v) && E.foi !== false) return; envia(o.v) }));
      }, pinta() { const um = V.uma && E.env != null; $$('.op', tela).forEach((b, i) => { const s = igual(E.env, (arr(V.ops)[i] || {}).v); b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); b.disabled = acabou || !!V.pausa || um && !s }); if (V.uma && !acabou && !V.pausa) base(um ? { rot: Rede.on ? ico('check') + 'Enviado' : 'Enviando…', cls: Rede.on ? 'ok' : 'indo', nt: 'Voto dado. Agora é torcer.' } : { rot: 'Toque para responder', cls: 'off', nt: 'Um voto só, sem trocar' }); else peToque('Toque para responder') },
    },
    pessoas: {
      resp: true, monta(v) {
        tela.innerHTML = `${v.lab ? `<h2 class="lab">${esc(v.lab)}</h2>` : ''}<div class="gente">${arr(v.ops).map((o, i) => `<button type="button" class="pes" data-i="${i}" style="--c:${cor(o.c, '#21142b')}">${tok(o)}<span class="tx">${esc(o.n)}</span>${o.eu ? '<small>você</small>' : ''}<span class="marca">${ico('check')}</span></button>`).join('')}</div>`;
        $$('.pes', tela).forEach(b => b.addEventListener('click', () => { const o = arr(V.ops)[+b.dataset.i]; if (!o || acabou || V.pausa || igual(E.env, o.v) && E.foi !== false) return; envia(o.v) }));
      }, pinta() { $$('.pes', tela).forEach((b, i) => { const s = igual(E.env, (arr(V.ops)[i] || {}).v); b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); b.disabled = acabou || !!V.pausa }); peToque('Toque em uma pessoa') },
    },
    quadro: {
      resp: true, monta(v) {
        tela.innerHTML = arr(v.cats).map((c, x) => `<div class="cat"><b>${esc(c && c.cat || c)}</b><div>${arr(v.val).map((n, y) => `<button type="button" class="cel" data-c="${x}-${y}">${esc(n)}</button>`).join('')}</div></div>`).join('');
        $$('.cel', tela).forEach(b => b.addEventListener('click', () => { const a = b.dataset.c.split('-').map(Number); if (acabou || V.pausa || (V.ok || {})[b.dataset.c] || igual(E.env, a) && E.foi !== false) return; envia(a) }));
      }, pinta() { $$('.cel', tela).forEach(b => { const k = b.dataset.c, s = E.env != null && String(E.env).replace(',', '-') === k; b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); b.disabled = acabou || !!V.pausa || !!(V.ok || {})[k]; const n = arr(V.val)[+k.split('-')[1]]; poe(b, s ? ico('check') + ' ' + esc(n) : esc(n)) }); peToque('Escolha uma pergunta', true) },
    },
    // palavra secreta: só aparece enquanto o dedo segura
    segredo: {
      monta(v) {
        const g = v.seg_ || {}; tela.innerHTML = `<h1 class="${v.vez ? 'vez' : ''}">${esc(v.txt)}</h1><button type="button" class="cofre" aria-label="Segure para ver a sua palavra"><span class="fecha">${ico('lock')}Segure para ver</span><span class="abre ${g.imp ? 'imp' : ''}">${g.imp ? '<small>Você é o</small><b>Impostor</b>' : `<small>A palavra é</small><b>${esc(g.pal)}</b>`}</span></button><p class="det">Tema: <b>${esc(g.tema)}</b></p>${v.det ? `<p class="det menor">${esc(v.det)}</p>` : ''}`;
        const c = $('.cofre', tela), a = s => { c.classList.toggle('on', s); if (s) { if (!E.viu) { E.viu = true; vibra(20); this.pinta() } } }; c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId) } catch (x) { } a(true) }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => c.addEventListener(k, () => a(false))); c.addEventListener('contextmenu', e => e.preventDefault());
        c.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); a(true) } }); c.addEventListener('keyup', () => a(false)); if (v.vez) vibra([60, 60, 60]);
      },
      pinta() {
        if (!V.bt) return base({ nt: 'Olhe para a TV' });
        if (V.manda != null) return base({ rot: E.env != null ? ico('check') + 'Pronto' : esc(V.bt), cls: E.env != null ? 'ok' : V.pausa ? 'off' : '', on: E.env != null || V.pausa ? null : () => envia(V.manda) });
        if (V.bt === 'Já vi' && !E.viu && !E.feito) return base({ rot: 'Veja a sua palavra', cls: 'off', nt: 'Segure o dedo no cadeado' }); pePronto(V.bt);
      },
    },
    desenho: {
      resp: true, CORES: [['#21142b', 'Preto'], ['#e0243a', 'Vermelho'], ['#1c74d8', 'Azul'], ['#0f9d58', 'Verde'], ['#ffb300', 'Amarelo'], ['#8b5a2b', 'Marrom']],
      monta(v) {
        E.tr = arr(E.val); E.cor = this.CORES[0][0]; E.larg = 12;
        tela.innerHTML = `<p class="lab pald">Desenhe: <b>${esc(v.pal)}</b></p><div class="prancha"><canvas width="1000" height="1000" aria-label="Área de desenho"></canvas></div><div class="tintas">${this.CORES.map(([c, n]) => `<button type="button" class="tinta" data-cor="${c}" style="--c:${c}" aria-label="${n}"></button>`).join('')}<button type="button" class="tinta borr" data-cor="#ffffff" aria-label="Borracha">Borracha</button></div><div class="ferr"><button type="button" class="fe" data-f="larg">Traço grosso</button><button type="button" class="fe" data-f="volta">Desfazer</button><button type="button" class="fe" data-f="limpa">Limpar</button></div>`;
        const cv = $('canvas', tela), cx = cv.getContext('2d'); this.cx = cx; cx.lineCap = cx.lineJoin = 'round'; this.tudo(); requestAnimationFrame(() => T === this && this.cabe()); setTimeout(() => T === this && this.cabe(), 300); let at = null, mandou = 0, tm = 0;
        const pt = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1000, Math.round((e.clientX - r.left) / r.width * 1000))), Math.max(0, Math.min(1000, Math.round((e.clientY - r.top) / r.height * 1000)))] };
        const solta = () => { clearTimeout(tm); tm = 0; if (!at || mandou >= at.p.length) return; if (Rede.manda({ t: 't', k: V.k, i: E.tr.indexOf(at), c: at.c, w: at.w, p: at.p.slice(mandou, mandou + 800) })) mandou += 800; if (mandou < at.p.length) tm = setTimeout(solta, 30); else mandou = at.p.length };
        const poe1 = e => { const [x, y] = pt(e), p = at.p, n = p.length; if (n && Math.hypot(x - p[n - 2], y - p[n - 1]) < 4) return; p.push(x, y); this.risca(at, n); if (!tm) tm = setTimeout(solta, 60) };
        cv.addEventListener('pointerdown', e => { if (acabou || V.pausa || at || e.button) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch (x) { } at = { c: E.cor, w: E.cor === '#ffffff' ? 70 : E.larg, p: [], id: e.pointerId }; mandou = 0; E.tr.push(at); poe1(e) });
        cv.addEventListener('pointermove', e => { if (!at || e.pointerId !== at.id) return; const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L.length ? L : [e]).forEach(poe1) });
        const fim = e => { if (!at || e.pointerId !== at.id) return; solta(); at = null; E.val = E.tr.map(t => ({ c: t.c, w: t.w, p: t.p })); lembra() }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => cv.addEventListener(k, fim));
        $$('.tinta', tela).forEach(b => b.addEventListener('click', () => { E.cor = b.dataset.cor; vibra(8); this.pinta() }));
        $$('.fe', tela).forEach(b => b.addEventListener('click', () => { if (acabou || at) return; const f = b.dataset.f; if (f === 'larg') E.larg = E.larg > 20 ? 12 : 34; else { if (f === 'volta') E.tr.pop(); else E.tr.length = 0; E.val = E.tr.slice(); lembra(); this.tudo(); this.volta() } vibra(8); this.pinta() })); if (E.tr.length) this.volta();
      },
      cabe() { const b = $('.prancha', tela), c = b && $('canvas', b); if (!c) return; const l = Math.floor(Math.min(b.clientWidth, b.clientHeight)); if (l > 40) c.style.width = c.style.height = l + 'px' },
      risca(a, de = 0) { const p = a.p, cx = this.cx; cx.strokeStyle = cx.fillStyle = a.c; cx.lineWidth = a.w; cx.beginPath(); if (p.length === 2) { cx.arc(p[0], p[1], a.w / 2, 0, 7); cx.fill(); return } if (p.length < 2) return; const i = Math.max(0, de - 2); cx.moveTo(p[i], p[i + 1]); for (let j = i + 2; j < p.length; j += 2) cx.lineTo(p[j], p[j + 1]); cx.stroke() },
      tudo() { this.cx.fillStyle = '#fff'; this.cx.fillRect(0, 0, 1000, 1000); E.tr.forEach(a => this.risca(a)) },
      volta() { Rede.manda({ t: 't', k: V.k, tudo: E.tr.map(t => ({ c: t.c, w: t.w, p: t.p })) }) },
      pinta() { $$('.tinta', tela).forEach(b => b.classList.toggle('sel', b.dataset.cor === E.cor)); const l = $('[data-f=larg]', tela); if (l) l.textContent = E.larg > 20 ? 'Traço fino' : 'Traço grosso'; base({ nt: acabou ? 'Tempo! Olhe para a TV.' : V.ac ? `${V.ac} ${V.ac > 1 ? 'pessoas já acertaram' : 'pessoa já acertou'}!` : 'Sem letras nem números' }) },
    },
    fim: {
      monta(v) { tela.innerHTML = '<div class="carta"></div>'; this.pinta(); if (v.ok === true) setTimeout(() => T === this && festa($('.bola', tela)), 220); else if (v.ok === false) vibra(70) },
      pinta() { const v = V; poe($('.carta', tela), `<span class="bola ${v.ok === true ? 'sim' : v.ok === false ? 'nao' : ''}">${ico(v.ok === true ? 'check' : v.ok === false ? 'x' : 'igual')}</span><h2>${esc(v.txt)}</h2>${v.ganho ? `<p class="ganho">${esc(v.ganho)}</p>` : ''}${v.resp !== '' && v.resp != null ? `<p class="linha2"><small>Você respondeu</small>${esc(v.resp)}</p>` : ''}${v.certa ? `<p class="linha2 certa"><small>Resposta</small>${esc(v.certa)}</p>` : ''}`); pePronto(v.prox) },
    },
    placar: {
      monta() { tela.innerHTML = '<h1></h1><ol class="plc"></ol>'; this.pinta() },
      pinta() { $('h1', tela).textContent = V.txt || 'Placar'; poe($('.plc', tela), arr(V.linhas).map(l => `<li class="${l.eu ? 'eu' : ''}"><span class="ps">${esc(l.pos)}º</span>${tok(l)}<span class="no">${esc(l.n)}${l.eu ? '<small>você</small>' : ''}</span><span class="pp">${esc(l.pts)}</span></li>`).join('')); pePronto(V.prox) },
    },
  };
  const igual = (a, b) => a != null && JSON.stringify(a) === JSON.stringify(b);
  function querTrocar() {
    if (loc || !V) return; const n = esc((V.eu || {}).n || ''), c = $('#caixa'); c.hidden = false;
    c.innerHTML = `<div class="carta" role="dialog" aria-modal="true"><h2>Você está como ${n}</h2><button type="button" class="btn go" data-fecha>Continuar como ${n}</button><button type="button" class="btn" data-trocar>Escolher outro nome</button></div>`;
  }
  $('#tk').addEventListener('click', querTrocar);
  // toque que era da tela anterior não vale na tela nova
  document.addEventListener('click', e => { if (V && Date.now() - (nova.em || 0) < 380 && e.isTrusted && e.target.closest('#tela,#pe') && e.detail) { e.stopPropagation(); e.preventDefault() } }, true);
  // tocar no espaço vazio perto do campo também abre o teclado
  tela.addEventListener('click', e => { const t = e.target.closest('[data-troca]'); if (t) return querTrocar(); const n = e.target.closest('.nome'); if (n) { vibra(20); escolha.av = ''; entra(+n.dataset.p); return } if (!e.target.closest('button,input,a')) { const q = $('#q'); if (q && !q.readOnly && T && (T === TIPOS.texto || T === TIPOS.chute)) foca(q) } });
  $('#caixa').addEventListener('click', e => { const f = e.target.closest('[data-forca]'); if (f) entra(+f.dataset.forca, true); else if (e.target.closest('[data-trocar]')) { fechaCaixa(); trocando = true; escolha.av = ''; tela.className = ''; escolha(); Rede.manda({ t: 'ola', id }) } else if (e.target.closest('[data-fecha]') || e.target.id === 'caixa') fechaCaixa() });
  document.addEventListener('pointerup', () => { quer = true; acende() }, { passive: true });

  /* ---------- vista nova ou atualizada ---------- */
  function pintaCor(b, o) {
    const s = document.documentElement.style; b = cor(b, '#d3163a'); s.setProperty('--bg', b); s.setProperty('--on', cor(o, '#fff')); $('meta[name=theme-color]').content = b; const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(b), [r, g, z] = m ? m.slice(1).map(x => parseInt(x, 16)) : [0, 0, 0]; corpo.classList.toggle('sol', r > 215 && g > 165 && z < 120);
  }
  function topo(v) { const e = v.eu || {}; mostra($('#topo'), true); poe($('#tk'), tok(e)); $('#nm').textContent = e.n || ''; $('#jg').textContent = [v.tit, v.sub].filter(Boolean).join(' · '); const p = $('#pt'); mostra(p, e.pts != null && e.pts !== ''); poe(p, esc(e.pts) + (e.pos ? `<small>${esc(e.pos)}${/^\d+$/.test(e.pos) ? 'º' : ''}</small>` : '')) }
  function vista(v) {
    const a = V, mesma = a && T && E && a.k === v.k && a.tipo === v.tipo; V = v; pintaCor(v.cor, v.on); topo(v);
    if (!mesma) { nova(v); hora(v.seg, v.pausa); reentra = false; return }
    if (v.feito != null) { if (v.feito) E.feito = true; else if (E.feito && (reentra || Date.now() - E.em > 1500)) { E.em = Date.now(); Rede.manda({ t: 'b', k: v.k, a: 'pronto' }) } }
    if (v.tipo === 'letras' && E.env != null && v.env == null && arr(v.corte).includes(E.env)) E.env = null;
    if ('env' in v) {
      if (v.env != null) { E.foi = true; if (!igual(v.env, E.env) && !E.mud && Date.now() - (E.em || 0) > 1500) { E.env = v.env; E.val = null } }
      else if (E.env != null && !acabou && !v.pausa && (reentra || Date.now() - (E.em || 0) > 1500)) { E.em = Date.now(); E.foi = Rede.manda({ t: 'r', k: v.k, v: E.env }) } // a TV não recebeu: manda de novo
    }
    if (reentra) { T.volta && T.volta(); if (E.env == null && E.val != null && !acabou) { E.sujo = true; rascunha(true) } reentra = false }
    hora(v.seg, v.pausa); T.pinta(a);
  }
  function nova(v) {
    if (T && T.fecha && T.arr) T.arr = null; clearTimeout(dT); E = { val: null, env: v.env ?? null, mud: false, sujo: false, feito: !!v.feito, em: 0 }; acabou = false; fimT = parado = null; relogio.n = null;
    if (!restaurou) { restaurou = true; try { const r = JSON.parse(guarda.le('ndj-r', sessionStorage)); if (r && r.sala === sala && r.eu === eu && r.k === v.k && r.tipo === v.tipo) { E.val = r.val; E.ano = r.ano; if (E.env == null && r.env != null) { E.env = r.env; Rede.manda({ t: 'r', k: v.k, v: r.env }); E.em = Date.now() } else if (r.val != null) E.sujo = true } } catch (e) { } }
    nova.em = Date.now(); const at = campoAtivo(); if (at) at.blur(); T = TIPOS[v.tipo] || TIPOS.espera; tela._h = null; tela.className = TIPOS[v.tipo] ? v.tipo : 'espera'; nota._h = null; T.monta(v); void tela.offsetWidth; tela.classList.add('entra'); clearTimeout(nova.t); nova.t = setTimeout(() => tela.classList.remove('entra'), 420);
    T.pinta(); if (E.sujo) rascunha(true); if (T === TIPOS.ordem && document.fonts) document.fonts.ready.then(() => T === TIPOS.ordem && T.cabe()); if (T.resp) { vibra(40); T.foco && T.foco() }
    if (!guarda.le('ndj-r', sessionStorage) || T.resp) lembra(); mede();
  }

  /* ---------- mapa-múndi sem nomes (carrega só quando precisa) ---------- */
  function script(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)) }; document.head.append(s) }) }
  const Mapa = {
    mapa: null, el: null, pin: null, vem: null, toque: null, pode: () => true, j: null,
    traz() {
      if (!Mapa.vem) Mapa.vem = (async () => {
        if (!$('link[data-mapa]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'lib/leaflet.css'; l.dataset.mapa = 1; document.head.insertBefore(l, $('link[href="controle.css"]')) }
        await Promise.all([typeof L === 'undefined' && script('lib/leaflet.js'), typeof topojson === 'undefined' && script('lib/topojson.js'), typeof MUNDO === 'undefined' && script('lib/mundo.js'), typeof PAISES === 'undefined' && script('lib/nomes.js')]);
      })().catch(e => { Mapa.vem = null; throw e }); const p = Mapa.vem; p.catch(() => { }); return p;
    },
    geo() { // mesma ideia do mapa da TV: desenrola quem cruza a linha da data
      const un = r => { let o = 0; return r.map(([x, y], i) => { if (i) { const d = x - r[i - 1][0]; if (d > 180) o -= 360; else if (d < -180) o += 360 } return [x + o, y] }) };
      return { type: 'FeatureCollection', features: topojson.feature(MUNDO, MUNDO.objects.countries).features.filter(f => f.id !== '010' && f.geometry).map(f => { const Ps = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates, Q = []; Ps.forEach(pl => { const u = pl.map(un), xs = u[0].map(c => c[0]), s = d => u.map(r => r.map(([x, y]) => [x + d, y])); Q.push(u); if (Math.max(...xs) > 180) Q.push(s(-360)); if (Math.min(...xs) < -180) Q.push(s(360)) }); return { type: 'Feature', id: f.id, properties: {}, geometry: { type: 'MultiPolygon', coordinates: Q } } }) };
    },
    poe(onde, j, f, pode) {
      Mapa.toque = f; Mapa.pode = pode; Mapa.j = j;
      if (!Mapa.mapa) {
        L.Draggable.mergeOptions({ clickTolerance: 9 }); Mapa.el = document.createElement('div'); Mapa.el.id = 'mapa'; onde.append(Mapa.el);
        const m = Mapa.mapa = L.map(Mapa.el, { renderer: L.canvas({ padding: .4 }), zoomSnap: 0, zoomDelta: 1, minZoom: 0, maxZoom: 9, zoomControl: false, attributionControl: false, doubleClickZoom: false, keyboard: false, maxBounds: [[-80, -210], [86, 210]], maxBoundsViscosity: .8 });
        m.setView([20, 0], 0); L.geoJSON(Mapa.geo(), { interactive: false, style: corPais }).addTo(m); rotulosMapa(m, 11.5);
        m.on('click', e => { const p = e.latlng.wrap(); Mapa.larga(p) });
      } else onde.append(Mapa.el);
      if (Mapa.pin) { Mapa.pin.remove(); Mapa.pin = null }
      const z = document.createElement('div'); z.className = 'zooms'; z.innerHTML = `<button type="button" data-z="1" aria-label="Aproximar">${ico('mais')}</button><button type="button" data-z="-1" aria-label="Afastar">${ico('menos')}</button><button type="button" data-z="0" aria-label="Ver o mundo todo">${ico('mundo')}</button>`; onde.append(z);
      z.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.z, m = Mapa.mapa, an = { animate: !calmo.matches }; if (!d) return Mapa.mundo(true); d > 0 && Mapa.pin ? m.setView(Mapa.pin.getLatLng(), Math.min(9, m.getZoom() + 1.500), an) : m.setZoom(m.getZoom() + d * 1.500, an) });
      Mapa.mapa.invalidateSize({ animate: false }); Mapa.mundo();
    },
    mundo(an) { const m = Mapa.mapa; m.setMinZoom(0); m.fitBounds([[-54, -150], [74, 170]], { animate: !!an && !calmo.matches }); const z = m.getBoundsZoom([[-54, -150], [74, 170]]); m.setMinZoom(Math.max(0, z - .3)) },
    larga(p) { const v = [+p.lat.toFixed(4), +p.lng.toFixed(4)]; if (Mapa.toque && Mapa.toque(v) !== false) Mapa.pino(v) },
    pino(v) {
      if (!Mapa.mapa || !Array.isArray(v)) return; if (Mapa.pin) { const a = Mapa.pin.getLatLng(); if (Math.abs(a.lat - v[0]) > 1e-6 || Math.abs(a.lng - v[1]) > 1e-6) Mapa.pin.setLatLng(v); return }
      const c = cor(Mapa.j && Mapa.j.c, '#d3163a'), i = L.divIcon({ className: '', iconSize: [52, 62], iconAnchor: [26, 60], html: `<div class="pino"><svg viewBox="0 0 52 62"><path d="M26 60C22 48 5 39 5 23a21 21 0 0 1 42 0C47 39 30 48 26 60z" fill="${c}" stroke="#fff" stroke-width="3"/><circle cx="26" cy="60" r="2.500" fill="#21142b"/><g transform="translate(14 11)" fill="#fff">${forma(Mapa.j && Mapa.j.s)}</g></svg></div>` });
      Mapa.pin = L.marker(v, { icon: i, draggable: true, autoPan: true, keyboard: false }).addTo(Mapa.mapa); Mapa.pin.on('dragend', () => { const p = Mapa.pin.getLatLng().wrap(); Mapa.pin.setLatLng(p); Mapa.toque && Mapa.toque([+p.lat.toFixed(4), +p.lng.toFixed(4)]) }); Mapa.solto(Mapa.pode());
    },
    solto(s) { if (Mapa.pin && Mapa.pin.dragging) s ? Mapa.pin.dragging.enable() : Mapa.pin.dragging.disable() },
  };

  mede(); Rede.comeca();
})();
