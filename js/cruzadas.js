/* ==========================================================
   Palavras cruzadas
   localStorage: botanicaplay:cruzadas = { letras: {"l,c": "A"}, concluido }
   ========================================================== */
(function () {
  'use strict';

  const CHAVE = 'cruzadas';
  const LINHAS = 10;
  const COLUNAS = 13;

  /* Posições conferidas à mão: todos os cruzamentos usam a mesma letra. */
  const PALAVRAS = [
    { resposta: 'AUXINA',   linha: 0, coluna: 11, direcao: 'v', pista: 'Hormônio que faz o caule se curvar em direção à luz.' },
    { resposta: 'COIFA',    linha: 2, coluna: 8,  direcao: 'v', pista: '“Capuz” que protege a ponta da raiz.' },
    { resposta: 'XILEMA',   linha: 4, coluna: 4,  direcao: 'v', pista: 'Vaso que leva água e sais minerais da raiz às folhas.' },
    { resposta: 'ETILENO',  linha: 4, coluna: 6,  direcao: 'h', pista: 'Gás que faz a banana amadurecer mais rápido.' },
    { resposta: 'FLOEMA',   linha: 6, coluna: 3,  direcao: 'h', pista: 'Vaso que distribui a seiva rica em açúcares.' },
    { resposta: 'ESTOMATO', linha: 8, coluna: 0,  direcao: 'h', pista: 'Poro da folha que se abre para as trocas gasosas.' }
  ];

  const grade = document.getElementById('grade');
  const elContagem = document.getElementById('contagem');
  const elVitoria = document.getElementById('vitoria');

  /* ---------- monta o mapa de casas ---------- */
  const mapa = new Map(); // "l,c" -> { resposta, palavras: [i], numero }
  PALAVRAS.slice()
    .sort((a, b) => a.linha - b.linha || a.coluna - b.coluna)
    .forEach((p, i) => { p.numero = i + 1; });

  PALAVRAS.forEach((p, indice) => {
    p.celulas = [];
    for (let k = 0; k < p.resposta.length; k++) {
      const l = p.linha + (p.direcao === 'v' ? k : 0);
      const c = p.coluna + (p.direcao === 'h' ? k : 0);
      const chave = `${l},${c}`;
      p.celulas.push(chave);
      if (!mapa.has(chave)) mapa.set(chave, { resposta: p.resposta[k], palavras: [] });
      const celula = mapa.get(chave);
      celula.palavras.push(indice);
      if (k === 0) celula.numero = p.numero;
    }
  });

  let dados = BP.ler(CHAVE, { letras: {}, concluido: false });
  if (!dados.letras) dados = { letras: {}, concluido: false };

  const entradas = new Map();   // "l,c" -> input
  const botoesPista = [];
  let palavraAtiva = null;
  let celulaAtiva = null;

  /* ---------- grade ---------- */
  for (let l = 0; l < LINHAS; l++) {
    for (let c = 0; c < COLUNAS; c++) {
      const chave = `${l},${c}`;
      const info = mapa.get(chave);
      const div = document.createElement('div');
      if (!info) {
        div.className = 'cc-vazia';
        div.setAttribute('aria-hidden', 'true');
        grade.appendChild(div);
        continue;
      }
      div.className = 'cc-celula';
      if (info.numero) {
        const numero = document.createElement('span');
        numero.className = 'cc-numero';
        numero.textContent = info.numero;
        numero.setAttribute('aria-hidden', 'true');
        div.appendChild(numero);
      }
      const input = document.createElement('input');
      input.type = 'text';
      input.autocomplete = 'off';
      input.autocapitalize = 'characters';
      input.spellcheck = false;
      input.inputMode = 'text';
      input.dataset.chave = chave;
      input.value = dados.letras[chave] || '';
      const descricao = info.palavras
        .map((i) => `${PALAVRAS[i].numero} ${PALAVRAS[i].direcao === 'h' ? 'horizontal' : 'vertical'}, letra ${PALAVRAS[i].celulas.indexOf(chave) + 1}`)
        .join('; ');
      input.setAttribute('aria-label', descricao);
      div.appendChild(input);
      grade.appendChild(div);
      entradas.set(chave, input);
    }
  }

  /* ---------- pistas ---------- */
  PALAVRAS.forEach((p, i) => {
    const li = document.createElement('li');
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'pista';
    botao.innerHTML = '<span class="pista-num"></span><span><span class="pista-texto"></span><span class="pista-tamanho"></span></span>';
    botao.querySelector('.pista-num').textContent = p.numero;
    botao.querySelector('.pista-texto').textContent = p.pista;
    botao.querySelector('.pista-tamanho').textContent = `${p.resposta.length} letras`;
    botao.addEventListener('click', () => {
      palavraAtiva = i;
      const vazia = p.celulas.find((ch) => !dados.letras[ch]) || p.celulas[0];
      entradas.get(vazia).focus();
    });
    li.appendChild(botao);
    document.getElementById(p.direcao === 'h' ? 'pistas-h' : 'pistas-v').appendChild(li);
    botoesPista[i] = botao;
  });

  /* ---------- estado visual ---------- */
  function palavraCompleta(p) {
    return p.celulas.every((ch) => dados.letras[ch] === mapa.get(ch).resposta);
  }

  function destacar() {
    entradas.forEach((input, chave) => {
      const div = input.parentElement;
      div.classList.toggle('ativa', palavraAtiva !== null && PALAVRAS[palavraAtiva].celulas.includes(chave));
      div.classList.toggle('foco', chave === celulaAtiva);
    });
    botoesPista.forEach((botao, i) => botao.classList.toggle('ativa', i === palavraAtiva));

    /* Pista da palavra ativa logo acima da grade: no celular, a lista fica escondida pelo teclado. */
    const elPistaAtual = document.getElementById('pista-atual');
    if (palavraAtiva === null || celulaAtiva === null) {
      elPistaAtual.innerHTML = '<span class="pista-atual-vazia">Toque numa casa ou numa pista para começar.</span>';
    } else {
      const p = PALAVRAS[palavraAtiva];
      elPistaAtual.innerHTML = '<span class="pista-num"></span><span></span>';
      elPistaAtual.firstChild.textContent = `${p.numero} ${p.direcao === 'h' ? 'horizontal' : 'vertical'}`;
      elPistaAtual.lastChild.textContent = p.pista;
    }
  }

  function atualizarPlacar() {
    let certas = 0;
    PALAVRAS.forEach((p, i) => {
      const ok = palavraCompleta(p);
      if (ok) certas++;
      botoesPista[i].classList.toggle('resolvida', ok);
      botoesPista[i].setAttribute('aria-label', `${p.numero}: ${p.pista}${ok ? ' — resolvida' : ''}`);
    });
    elContagem.textContent = `${certas}/${PALAVRAS.length}`;
    return certas;
  }

  function salvar() { BP.salvar(CHAVE, dados); }

  function checarConclusao(anunciarNovo) {
    if (atualizarPlacar() !== PALAVRAS.length) return;
    entradas.forEach((input) => {
      input.parentElement.classList.add('certa');
      input.parentElement.classList.remove('errada');
    });
    BP.mostrarMensagem(elVitoria, 'Grade completa! Você resolveu as 6 palavras cruzadas.');
    if (anunciarNovo && !dados.concluido) {
      dados.concluido = true;
      salvar();
      BP.salvarResumo(CHAVE, 'Concluído');
    }
  }

  /* ---------- navegação ---------- */
  function mover(delta) {
    if (palavraAtiva === null) return;
    const celulas = PALAVRAS[palavraAtiva].celulas;
    const proxima = celulas[celulas.indexOf(celulaAtiva) + delta];
    if (proxima) entradas.get(proxima).focus();
  }

  function moverNaGrade(dl, dc) {
    let [l, c] = celulaAtiva.split(',').map(Number);
    const direcao = dl !== 0 ? 'v' : 'h';
    for (;;) {
      l += dl; c += dc;
      if (l < 0 || l >= LINHAS || c < 0 || c >= COLUNAS) return;
      const chave = `${l},${c}`;
      if (entradas.has(chave)) {
        const palavra = mapa.get(chave).palavras.find((i) => PALAVRAS[i].direcao === direcao);
        if (palavra !== undefined) palavraAtiva = palavra;
        entradas.get(chave).focus();
        return;
      }
    }
  }

  function escrever(input, letra) {
    const chave = input.dataset.chave;
    input.value = letra;
    if (letra) dados.letras[chave] = letra; else delete dados.letras[chave];
    input.parentElement.classList.remove('certa', 'errada');
    salvar();
    /* Se a grade estava completa e uma letra mudou, desfaz a vitória exibida. */
    if (atualizarPlacar() < PALAVRAS.length && elVitoria.textContent) {
      BP.limparMensagem(elVitoria);
      entradas.forEach((el) => el.parentElement.classList.remove('certa'));
    }
  }

  let clicouComFoco = false;

  grade.addEventListener('pointerdown', (evento) => {
    clicouComFoco = evento.target.tagName === 'INPUT' && evento.target === document.activeElement;
  });

  grade.addEventListener('click', (evento) => {
    const input = evento.target.closest('input');
    if (!input || !clicouComFoco) return;
    const palavras = mapa.get(input.dataset.chave).palavras;
    if (palavras.length > 1) {
      palavraAtiva = palavras.find((i) => i !== palavraAtiva);
      destacar();
    }
  });

  grade.addEventListener('focusin', (evento) => {
    const input = evento.target;
    if (input.tagName !== 'INPUT') return;
    celulaAtiva = input.dataset.chave;
    const palavras = mapa.get(celulaAtiva).palavras;
    if (palavraAtiva === null || !palavras.includes(palavraAtiva)) {
      /* Mantém a direção que o jogador vinha usando, se essa casa tiver palavra nela. */
      const direcao = palavraAtiva === null ? null : PALAVRAS[palavraAtiva].direcao;
      const mesmaDirecao = palavras.find((i) => PALAVRAS[i].direcao === direcao);
      palavraAtiva = mesmaDirecao !== undefined ? mesmaDirecao : palavras[0];
    }
    input.select();
    destacar();
  });

  grade.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!grade.contains(document.activeElement)) {
        celulaAtiva = null;
        destacar();
      }
    }, 0);
  });

  grade.addEventListener('keydown', (evento) => {
    const input = evento.target;
    if (input.tagName !== 'INPUT') return;
    const tecla = evento.key;

    const letra = tecla.length === 1 ? BP.normalizar(tecla) : '';
    if (/^[A-Z]$/.test(letra) && !evento.ctrlKey && !evento.metaKey && !evento.altKey) {
      evento.preventDefault();
      escrever(input, letra);
      mover(1);
      checarConclusao(true);
    } else if (tecla === 'Backspace') {
      evento.preventDefault();
      if (input.value) {
        escrever(input, '');
      } else {
        mover(-1);
        const anterior = document.activeElement;
        if (anterior !== input && anterior.tagName === 'INPUT') escrever(anterior, '');
      }
    } else if (tecla === 'Delete') {
      evento.preventDefault();
      escrever(input, '');
    } else if (tecla === 'ArrowRight') { evento.preventDefault(); moverNaGrade(0, 1); }
    else if (tecla === 'ArrowLeft') { evento.preventDefault(); moverNaGrade(0, -1); }
    else if (tecla === 'ArrowDown') { evento.preventDefault(); moverNaGrade(1, 0); }
    else if (tecla === 'ArrowUp') { evento.preventDefault(); moverNaGrade(-1, 0); }
  });

  /* Teclados virtuais (celular) disparam "input" em vez de keydown com a letra. */
  grade.addEventListener('input', (evento) => {
    const input = evento.target;
    const letra = BP.normalizar(input.value).replace(/[^A-Z]/g, '').slice(-1);
    escrever(input, letra);
    if (letra) mover(1);
    checarConclusao(true);
  });

  /* ---------- botões ---------- */
  document.getElementById('verificar').addEventListener('click', () => {
    let erradas = 0;
    let vazias = 0;
    entradas.forEach((input, chave) => {
      const div = input.parentElement;
      const letra = dados.letras[chave];
      div.classList.remove('certa', 'errada');
      if (!letra) { vazias++; return; }
      if (letra === mapa.get(chave).resposta) div.classList.add('certa');
      else { div.classList.add('errada'); erradas++; }
    });
    if (erradas === 0 && vazias === 0) checarConclusao(true);
    else BP.anunciar(`${erradas} letra${erradas === 1 ? '' : 's'} errada${erradas === 1 ? '' : 's'} e ${vazias} casa${vazias === 1 ? '' : 's'} vazia${vazias === 1 ? '' : 's'}.`);
  });

  document.getElementById('recomecar').addEventListener('click', () => {
    dados = { letras: {}, concluido: false };
    salvar();
    entradas.forEach((input) => {
      input.value = '';
      input.parentElement.classList.remove('certa', 'errada');
    });
    BP.limparMensagem(elVitoria);
    palavraAtiva = null;
    atualizarPlacar();
    destacar();
    BP.anunciar('Grade limpa.');
  });

  atualizarPlacar();
  destacar();
  checarConclusao(false);
})();
