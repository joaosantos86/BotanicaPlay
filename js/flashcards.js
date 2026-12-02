/* ==========================================================
   Flashcards
   localStorage: botanicaplay:flashcards = { estado: { ordem, atual, virado, sei, soFaltam } }
   ========================================================== */
(function () {
  'use strict';

  const CHAVE = 'flashcards';

  const BANCO = [
    ['Xilema', 'Tecido que conduz a seiva bruta (água e sais minerais) da raiz até as folhas.'],
    ['Floema', 'Tecido que conduz a seiva elaborada, rica em açúcares, das folhas para o resto da planta.'],
    ['Coifa', 'Capuz de células que protege a ponta da raiz enquanto ela cresce no solo.'],
    ['Etileno', 'Hormônio gasoso que acelera o amadurecimento dos frutos e a queda das folhas.'],
    ['Auxina', 'Hormônio que estimula o alongamento das células e curva o caule em direção à luz.'],
    ['Giberelina', 'Hormônio que estimula a germinação das sementes e o crescimento do caule.'],
    ['Estômato', 'Poro da epiderme da folha que regula as trocas gasosas e a transpiração.'],
    ['Clorofila', 'Pigmento verde dos cloroplastos que absorve a luz usada na fotossíntese.'],
    ['Cloroplasto', 'Organela da célula vegetal onde acontece a fotossíntese.'],
    ['Meristema', 'Tecido de células que se dividem sem parar e fazem a planta crescer.'],
    ['Cutícula', 'Camada de cera sobre a epiderme que reduz a perda de água.'],
    ['Fotossíntese', 'Processo que usa luz, água e gás carbônico para produzir açúcar e liberar oxigênio.'],
    ['Transpiração', 'Perda de água em forma de vapor, principalmente pelos estômatos.'],
    ['Polinização', 'Transporte do pólen da antera até o estigma de uma flor.'],
    ['Angiosperma', 'Planta que produz flores e frutos que envolvem as sementes.'],
    ['Gimnosperma', 'Planta com sementes “nuas”, sem fruto, como o pinheiro.']
  ];
  const N = BANCO.length;

  const elArea = document.getElementById('area');
  const elCartao = document.getElementById('cartao');
  const elTermo = document.getElementById('termo');
  const elDefinicao = document.getElementById('definicao');
  const elSelo = document.getElementById('selo');
  const elPosicao = document.getElementById('posicao');
  const elAprendidos = document.getElementById('aprendidos');
  const elVitoria = document.getElementById('vitoria');
  const elAnterior = document.getElementById('anterior');
  const elProximo = document.getElementById('proximo');
  const elFiltro = document.getElementById('filtro');

  let dados = BP.ler(CHAVE, {});
  let estado = null;

  function baralho() {
    return estado.soFaltam ? estado.ordem.filter((i) => !estado.sei.includes(i)) : estado.ordem;
  }

  function salvar() {
    dados.estado = estado;
    BP.salvar(CHAVE, dados);
  }

  /* Troca de cartão sem animação, para não mostrar a definição do próximo durante o giro. */
  function trocarSemAnimacao() {
    elCartao.classList.add('instantaneo');
    requestAnimationFrame(() => requestAnimationFrame(() => elCartao.classList.remove('instantaneo')));
  }

  function desenhar() {
    const lista = baralho();
    if (estado.atual >= lista.length) estado.atual = Math.max(0, lista.length - 1);

    elAprendidos.textContent = `${estado.sei.length}/${N}`;
    elFiltro.checked = estado.soFaltam;

    if (estado.sei.length === N) {
      BP.mostrarMensagem(elVitoria, `Você aprendeu os ${N} cartões! Embaralhe para revisar tudo de novo.`);
    } else {
      BP.limparMensagem(elVitoria);
    }

    const vazio = lista.length === 0;
    elArea.hidden = vazio;
    elPosicao.textContent = vazio ? '0/0' : `${estado.atual + 1}/${lista.length}`;
    if (vazio) return;

    const i = lista[estado.atual];
    const [termo, definicao] = BANCO[i];
    const aprendido = estado.sei.includes(i);

    elTermo.textContent = termo;
    elDefinicao.textContent = definicao;
    elCartao.classList.toggle('virado', estado.virado);
    elCartao.classList.toggle('aprendido', aprendido);
    elSelo.hidden = !aprendido;
    elCartao.setAttribute('aria-label', estado.virado
      ? `Definição de ${termo}: ${definicao}`
      : `Termo: ${termo}${aprendido ? ', aprendido' : ''}. Ative para ver a definição.`);

    elAnterior.disabled = estado.atual === 0;
    elProximo.disabled = estado.atual >= lista.length - 1;
  }

  function ir(delta) {
    const lista = baralho();
    const destino = estado.atual + delta;
    if (destino < 0 || destino >= lista.length) return;
    estado.atual = destino;
    estado.virado = false;
    trocarSemAnimacao();
    salvar();
    desenhar();
  }

  function marcar(sabe) {
    const lista = baralho();
    if (!lista.length) return;
    const i = lista[estado.atual];
    if (sabe) {
      if (!estado.sei.includes(i)) estado.sei.push(i);
    } else {
      estado.sei = estado.sei.filter((x) => x !== i);
    }

    /* No modo "só os que faltam", o cartão aprendido sai da lista e o próximo ocupa o lugar. */
    if (!(sabe && estado.soFaltam)) estado.atual++;
    if (estado.atual >= baralho().length) estado.atual = 0;
    estado.virado = false;

    BP.salvarResumo(CHAVE, `${estado.sei.length}/${N} aprendidos`);
    trocarSemAnimacao();
    salvar();
    desenhar();
    BP.anunciar(sabe ? `${BANCO[i][0]} marcado como aprendido.` : `${BANCO[i][0]} fica para revisar.`);
  }

  function novoBaralho() {
    const sei = estado ? estado.sei : [];
    if (sei.length === N) BP.salvarResumo(CHAVE, `0/${N} aprendidos`);
    estado = {
      ordem: BP.embaralhar(BANCO.map((_, i) => i)),
      atual: 0,
      virado: false,
      sei: sei.length === N ? [] : sei,
      soFaltam: estado ? estado.soFaltam && sei.length !== N : false
    };
    trocarSemAnimacao();
    salvar();
    desenhar();
  }

  elCartao.addEventListener('click', () => {
    estado.virado = !estado.virado;
    salvar();
    desenhar();
  });
  elAnterior.addEventListener('click', () => ir(-1));
  elProximo.addEventListener('click', () => ir(1));
  document.getElementById('sei').addEventListener('click', () => marcar(true));
  document.getElementById('nao-sei').addEventListener('click', () => marcar(false));
  document.getElementById('embaralhar').addEventListener('click', novoBaralho);

  elFiltro.addEventListener('change', () => {
    estado.soFaltam = elFiltro.checked;
    estado.atual = 0;
    estado.virado = false;
    trocarSemAnimacao();
    salvar();
    desenhar();
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.target.tagName === 'INPUT') return;
    if (evento.key === 'ArrowLeft') ir(-1);
    else if (evento.key === 'ArrowRight') ir(1);
  });

  const salvo = dados.estado;
  if (salvo && Array.isArray(salvo.ordem) && salvo.ordem.length === N && Array.isArray(salvo.sei)) {
    estado = salvo;
    desenhar();
  } else {
    novoBaralho();
  }
})();
