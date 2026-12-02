/* ==========================================================
   Caça-palavras com pistas
   localStorage: botanicaplay:caca-palavras = { estado: { letras, posicoes, encontradas }, partidas }
   ========================================================== */
(function () {
  'use strict';

  const CHAVE = 'caca-palavras';
  const N = 11;
  const DIRECOES = [[0, 1], [1, 0], [1, 1], [-1, 1]];
  const ENCHIMENTO = 'AAAEEEIIOOUBCDFGLMNPRRSSTV';

  const PALAVRAS = [
    { palavra: 'CLOROFILA', exibir: 'Clorofila', pista: 'Pigmento verde que capta a luz do sol.' },
    { palavra: 'MERISTEMA', exibir: 'Meristema', pista: 'Tecido que se divide e faz a planta crescer.' },
    { palavra: 'ESTOMATO', exibir: 'Estômato', pista: 'Poro da folha por onde entram e saem gases.' },
    { palavra: 'CUTICULA', exibir: 'Cutícula', pista: 'Camada de cera que impermeabiliza a folha.' },
    { palavra: 'ANTERA', exibir: 'Antera', pista: 'Parte da flor que produz o pólen.' },
    { palavra: 'SEIVA', exibir: 'Seiva', pista: 'Líquido que circula pelos vasos da planta.' },
    { palavra: 'RAIZ', exibir: 'Raiz', pista: 'Órgão que fixa a planta e absorve água.' }
  ];

  const grade = document.getElementById('grade');
  const listaPistas = document.getElementById('pistas');
  const elContagem = document.getElementById('contagem');
  const elVitoria = document.getElementById('vitoria');

  let dados = BP.ler(CHAVE, {});
  let estado = null; // { letras: [], posicoes: [{l, c, dl, dc}], encontradas: [] }
  let celulas = [];
  let foco = 0;

  const sorteio = (n) => Math.floor(Math.random() * n);

  /* ---------- geração da grade ---------- */
  function gerar() {
    const ordem = PALAVRAS.map((_, i) => i)
      .sort((a, b) => PALAVRAS[b].palavra.length - PALAVRAS[a].palavra.length);

    for (let tentativa = 0; tentativa < 200; tentativa++) {
      const letras = new Array(N * N).fill('');
      const posicoes = [];
      let ok = true;

      for (const i of ordem) {
        const palavra = PALAVRAS[i].palavra;
        let colocada = false;
        for (let t = 0; t < 400 && !colocada; t++) {
          const [dl, dc] = DIRECOES[sorteio(DIRECOES.length)];
          const l = sorteio(N);
          const c = sorteio(N);
          const lf = l + dl * (palavra.length - 1);
          const cf = c + dc * (palavra.length - 1);
          if (lf < 0 || lf >= N || cf < 0 || cf >= N) continue;
          let cabe = true;
          for (let k = 0; k < palavra.length; k++) {
            const atual = letras[(l + dl * k) * N + c + dc * k];
            if (atual && atual !== palavra[k]) { cabe = false; break; }
          }
          if (!cabe) continue;
          for (let k = 0; k < palavra.length; k++) letras[(l + dl * k) * N + c + dc * k] = palavra[k];
          posicoes[i] = { l, c, dl, dc };
          colocada = true;
        }
        if (!colocada) { ok = false; break; }
      }

      if (ok) {
        for (let k = 0; k < letras.length; k++) {
          if (!letras[k]) letras[k] = ENCHIMENTO[sorteio(ENCHIMENTO.length)];
        }
        return { letras, posicoes, encontradas: [] };
      }
    }
    throw new Error('Não foi possível montar a grade.');
  }

  function celulasDaPalavra(i) {
    const p = estado.posicoes[i];
    const lista = [];
    for (let k = 0; k < PALAVRAS[i].palavra.length; k++) lista.push((p.l + p.dl * k) * N + p.c + p.dc * k);
    return lista;
  }

  /* ---------- desenho ---------- */
  function montar() {
    grade.innerHTML = '';
    celulas = [];
    for (let l = 0; l < N; l++) {
      const linha = document.createElement('div');
      linha.setAttribute('role', 'row');
      linha.style.display = 'contents';
      for (let c = 0; c < N; c++) {
        const indice = l * N + c;
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'letra';
        botao.setAttribute('role', 'gridcell');
        botao.dataset.indice = indice;
        botao.textContent = estado.letras[indice];
        botao.tabIndex = indice === foco ? 0 : -1;
        linha.appendChild(botao);
        celulas.push(botao);
      }
      grade.appendChild(linha);
    }

    listaPistas.innerHTML = '';
    PALAVRAS.forEach((p) => {
      const li = document.createElement('li');
      li.className = 'pista';
      li.style.cursor = 'default';
      li.innerHTML = '<span class="pista-num"></span><span><span class="pista-texto"></span><span class="pista-tamanho"></span><span class="pista-resposta"></span></span>';
      li.querySelector('.pista-texto').textContent = p.pista;
      li.querySelector('.pista-tamanho').textContent = `${p.palavra.length} letras`;
      listaPistas.appendChild(li);
    });

    atualizar();
  }

  function atualizar() {
    const marcadas = new Set();
    estado.encontradas.forEach((i) => celulasDaPalavra(i).forEach((k) => marcadas.add(k)));
    celulas.forEach((botao, k) => {
      const achada = marcadas.has(k);
      botao.classList.toggle('encontrada', achada);
      const l = Math.floor(k / N) + 1;
      const c = (k % N) + 1;
      botao.setAttribute('aria-label', `${botao.textContent}, linha ${l}, coluna ${c}${achada ? ', faz parte de palavra encontrada' : ''}`);
    });

    [...listaPistas.children].forEach((li, i) => {
      const achada = estado.encontradas.includes(i);
      li.classList.toggle('resolvida', achada);
      li.querySelector('.pista-num').innerHTML = achada ? BP.icones.certo : String(i + 1);
      li.querySelector('.pista-resposta').textContent = achada ? PALAVRAS[i].exibir.toUpperCase() : '';
      li.querySelector('.pista-tamanho').hidden = achada;
    });

    elContagem.textContent = `${estado.encontradas.length}/${PALAVRAS.length}`;

    if (estado.encontradas.length === PALAVRAS.length) {
      BP.mostrarMensagem(elVitoria, 'Muito bem! Você encontrou todas as 7 palavras da grade.');
    }
  }

  /* ---------- seleção ---------- */
  function linhaEntre(a, b) {
    const la = Math.floor(a / N), ca = a % N;
    const lb = Math.floor(b / N), cb = b % N;
    const dl = Math.sign(lb - la), dc = Math.sign(cb - ca);
    const passos = Math.max(Math.abs(lb - la), Math.abs(cb - ca));
    const reta = la === lb || ca === cb || Math.abs(lb - la) === Math.abs(cb - ca);
    if (!reta) return [a];
    const lista = [];
    for (let k = 0; k <= passos; k++) lista.push((la + dl * k) * N + ca + dc * k);
    return lista;
  }

  function pintarSelecao(lista) {
    celulas.forEach((botao) => botao.classList.remove('selecionando'));
    lista.forEach((k) => celulas[k].classList.add('selecionando'));
  }

  function tentar(a, b) {
    pintarSelecao([]);
    const achou = PALAVRAS.findIndex((_, i) => {
      if (estado.encontradas.includes(i)) return false;
      const lista = celulasDaPalavra(i);
      const inicio = lista[0], fim = lista[lista.length - 1];
      return (a === inicio && b === fim) || (a === fim && b === inicio);
    });

    if (achou >= 0) {
      estado.encontradas.push(achou);
      dados.estado = estado;
      if (estado.encontradas.length === PALAVRAS.length) {
        dados.partidas = (dados.partidas || 0) + 1;
        BP.salvarResumo(CHAVE, `${dados.partidas} grade${dados.partidas > 1 ? 's' : ''} completa${dados.partidas > 1 ? 's' : ''}`);
      }
      BP.salvar(CHAVE, dados);
      atualizar();
      BP.anunciar(`Encontrou ${PALAVRAS[achou].exibir}!`);
    } else {
      const lista = linhaEntre(a, b);
      lista.forEach((k) => celulas[k].classList.add('erro-flash'));
      setTimeout(() => lista.forEach((k) => celulas[k].classList.remove('erro-flash')), 450);
      BP.anunciar('Essa sequência não é uma das palavras.');
    }
  }

  let ancora = null;    // início do arraste
  let atual = null;     // célula sob o ponteiro
  let pendente = null;  // início marcado com um toque
  let arrastando = false;

  function indiceDe(elemento) {
    const botao = elemento && elemento.closest && elemento.closest('.letra');
    return botao ? Number(botao.dataset.indice) : null;
  }

  function limparPendente() {
    if (pendente !== null) celulas[pendente].classList.remove('pendente');
    pendente = null;
  }

  function toque(indice) {
    if (pendente === null) {
      pendente = indice;
      celulas[indice].classList.add('pendente');
      BP.anunciar('Início marcado. Escolha a última letra.');
    } else if (pendente === indice) {
      limparPendente();
    } else {
      const inicio = pendente;
      limparPendente();
      tentar(inicio, indice);
    }
  }

  grade.addEventListener('pointerdown', (evento) => {
    const indice = indiceDe(evento.target);
    if (indice === null) return;
    evento.preventDefault();
    arrastando = true;
    ancora = indice;
    atual = indice;
    pintarSelecao([indice]);
    grade.setPointerCapture(evento.pointerId);
  });

  grade.addEventListener('pointermove', (evento) => {
    if (!arrastando) return;
    const indice = indiceDe(document.elementFromPoint(evento.clientX, evento.clientY));
    if (indice === null || indice === atual) return;
    atual = indice;
    pintarSelecao(linhaEntre(ancora, atual));
  });

  function soltar() {
    if (!arrastando) return;
    arrastando = false;
    if (atual !== ancora) {
      limparPendente();
      tentar(ancora, atual);
    } else {
      pintarSelecao([]);
      toque(ancora);
    }
    focar(atual);
  }
  grade.addEventListener('pointerup', soltar);
  grade.addEventListener('pointercancel', () => { arrastando = false; pintarSelecao([]); });

  /* Teclado: setas movem, Enter/Espaço marcam início e fim. */
  function focar(indice) {
    if (celulas[foco]) celulas[foco].tabIndex = -1;
    foco = indice;
    celulas[foco].tabIndex = 0;
    celulas[foco].focus({ preventScroll: true });
  }

  grade.addEventListener('click', (evento) => {
    if (evento.detail !== 0) return; // cliques de mouse/toque já tratados
    const indice = indiceDe(evento.target);
    if (indice !== null) toque(indice);
  });

  grade.addEventListener('keydown', (evento) => {
    const l = Math.floor(foco / N), c = foco % N;
    const mapaTeclas = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const passo = mapaTeclas[evento.key];
    if (passo) {
      evento.preventDefault();
      const nl = Math.min(N - 1, Math.max(0, l + passo[0]));
      const nc = Math.min(N - 1, Math.max(0, c + passo[1]));
      focar(nl * N + nc);
      if (pendente !== null) pintarSelecao(linhaEntre(pendente, foco));
    } else if (evento.key === 'Escape') {
      limparPendente();
      pintarSelecao([]);
    }
  });

  /* ---------- início ---------- */
  function novaGrade() {
    estado = gerar();
    dados.estado = estado;
    BP.salvar(CHAVE, dados);
    BP.limparMensagem(elVitoria);
    limparPendente();
    foco = 0;
    montar();
  }

  document.getElementById('nova-grade').addEventListener('click', novaGrade);

  const salvo = dados.estado;
  if (salvo && Array.isArray(salvo.letras) && salvo.letras.length === N * N &&
      Array.isArray(salvo.posicoes) && salvo.posicoes.length === PALAVRAS.length) {
    estado = salvo;
    montar();
  } else {
    novaGrade();
  }
})();
