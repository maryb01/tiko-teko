/* TIKO TEKO — jogos novos
   Oficina do Tiko · Detetive da Pesquisa · Word Explorer · Excel Detetive · PowerPoint Studio
   Ficheiros e Pastas · Redes · Vírus Rush · Postura Perfeita
   Invasão dos Bots · Cavaleiro das Cavernas · Programa o Golo · Quem Quer Ser Tiko-Milionário
   Constrói e Destrói · Jogo do Galo · Procura as Teclas
   Depende de script.js: $, esc, g, lvl, p, finish, feedback, quiz, stopRunner, mistakes. */

const shuffled = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

/* ===== Ajudantes partilhados ===== */
// Pergunta de escolha múltipla com as opções misturadas
function quizShuffled(q, opts, ans) {
    const order = shuffled(opts.map((t, i) => [t, i]));
    quiz(q, order.map(x => x[0]), order.findIndex(x => x[1] === ans));
}
// Várias perguntas seguidas; o nível conclui-se à última resposta certa
function mcqSeq(list) {
    const me = g; me.qi = 0;
    const draw = () => {
        const [q, opts, ans] = list[me.qi], order = shuffled(opts.map((t, i) => [t, i])), right = order.findIndex(x => x[1] === ans);
        $('game').innerHTML = `<p class="seq-count">Pergunta ${me.qi + 1} de ${list.length}</p><div class="question">${esc(q)}</div><div class="options">${order.map((x, i) => `<button class="answer" data-i="${i}">${esc(x[0])}</button>`).join('')}</div>`;
        $('game').querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
            if (me.finished || g !== me) return;
            if (+b.dataset.i === right) {
                b.classList.add('correct'); $('game').querySelectorAll('[data-i]').forEach(x => x.disabled = true);
                if (me.qi === list.length - 1) finish('Correto! Excelente trabalho! ⭐');
                else { feedback('Correto! Vamos à próxima. ✔️'); setTimeout(() => { if (g === me && !me.finished) { me.qi++; draw() } }, 900) }
            } else { b.classList.add('wrong'); b.disabled = true; feedback('Ainda não! Lê com atenção e tenta de novo.', true) }
        });
    };
    draw();
}

/* ===== Arrastar e soltar (rato, toque ou teclado: escolher a peça e depois a zona) ===== */
function dropGame(q, targets, pieces) {
    g.total = pieces.length; g.placed = 0; g.sel = null;
    $('game').innerHTML = `<div class="question">${esc(q)}</div>
    <div class="drop-targets">${targets.map(([k, l]) => `<div class="drop-slot" data-drop="${k}" role="button" tabindex="0" aria-label="Zona: ${esc(l)}"><b>${esc(l)}</b><div class="drop-held"></div></div>`).join('')}</div>
    <p class="drop-tip">Arrasta cada peça para a zona certa — ou toca na peça e depois na zona.</p>
    <div class="drop-tray">${shuffled(pieces).map(([t, k]) => `<button class="chip" data-piece="${k}">${esc(t)}</button>`).join('')}</div>`;
    const root = $('game'), me = g, chips = [...root.querySelectorAll('.chip')], slots = [...root.querySelectorAll('.drop-slot')];
    const place = (chip, slot) => {
        if (me.finished || chip.classList.contains('placed')) return;
        if (chip.dataset.piece === slot.dataset.drop) {
            chip.classList.remove('picked'); chip.classList.add('placed'); chip.disabled = true;
            slot.querySelector('.drop-held').appendChild(chip); slot.classList.add('ok'); me.sel = null; me.placed++;
            if (me.placed === me.total) finish('Tudo no sítio certo! 🛠️');
            else feedback('Boa! ✔️ Faltam ' + (me.total - me.placed) + '.');
        } else {
            slot.classList.add('bad'); chip.classList.add('bad'); setTimeout(() => { slot.classList.remove('bad'); chip.classList.remove('bad') }, 500);
            feedback('Essa peça não pertence aí. Pensa na função!', true);
        }
    };
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            if (chip.classList.contains('placed')) return;
            if (me.suppress) return;
            const on = !chip.classList.contains('picked');
            chips.forEach(c => c.classList.remove('picked')); chip.classList.toggle('picked', on); me.sel = on ? chip : null;
        });
        chip.addEventListener('pointerdown', e => {
            if (chip.classList.contains('placed') || (e.pointerType === 'mouse' && e.button !== 0)) return;
            const sx = e.clientX, sy = e.clientY; let ghost = null, over = null;
            const move = ev => {
                if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
                    ghost = chip.cloneNode(true); ghost.className = 'chip ghost'; ghost.style.width = chip.offsetWidth + 'px';
                    document.body.appendChild(ghost); chip.classList.add('dragging');
                }
                if (ghost) {
                    ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
                    const el = document.elementFromPoint(ev.clientX, ev.clientY), s = el && el.closest('[data-drop]');
                    if (s !== over) { if (over) over.classList.remove('over'); over = s; if (over) over.classList.add('over') }
                }
            };
            const up = ev => {
                document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
                if (!ghost) return;
                ghost.remove(); chip.classList.remove('dragging'); if (over) over.classList.remove('over');
                me.suppress = true; setTimeout(() => { me.suppress = false }, 80);
                const el = document.elementFromPoint(ev.clientX, ev.clientY), s = el && el.closest('[data-drop]');
                if (s && ev.type === 'pointerup') place(chip, s);
            };
            document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
        });
    });
    slots.forEach(s => {
        s.onclick = e => { if (e.target.closest('.chip')) return; if (me.sel) place(me.sel, s) };
        s.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && me.sel) { e.preventDefault(); place(me.sel, s) } };
    });
}
const dropPairs = pairs => [pairs.map((x, i) => ['k' + i, x[1]]), pairs.map((x, i) => [x[0], 'k' + i])];
const dropSort = (bins, items) => [bins.map((b, i) => ['b' + i, b]), items.map(([t, b]) => [t, 'b' + b])];

/* ===== Slides e janelas simuladas ===== */
function slideMock(s) {
    const lines = (s.lines || []).map(l => { const [t, c, f] = Array.isArray(l) ? l : [l]; return `<span style="font-size:${s.fs || 12}px;${c ? 'color:' + c + ';' : ''}${f ? 'font-family:' + f + ';' : ''}">${esc(t)}</span>` }).join('');
    return `<span class="slide-mock" style="background:${s.bg || '#fff'};color:${s.fg || '#1f2a44'}"><b style="font-size:${s.tfs || 18}px">${esc(s.title || '')}</b>${lines}${s.img ? '<i class="sm-img">🖼️</i>' : ''}</span>`;
}

/* =====================================================================
   OFICINA DO TIKO — componentes do computador
   ===================================================================== */
const WORKSHOP = [
    { t: 'pairs', q: 'Monta o computador: liga cada peça à sua função.', p: [['🧠 Processador', 'O cérebro do computador'], ['🧩 Memória RAM', 'Memória rápida, só enquanto está ligado'], ['💾 Disco', 'Guarda os ficheiros para sempre']] },
    { t: 'pairs', q: 'Falta uma peça! Monta o computador.', p: [['🧠 Processador', 'O cérebro do computador'], ['🧩 Memória RAM', 'Memória rápida, só enquanto está ligado'], ['💾 Disco', 'Guarda os ficheiros para sempre'], ['🟩 Placa-mãe', 'A placa onde todas as peças se ligam']] },
    { t: 'pairs', q: 'Computador completo: não te esqueças da energia!', p: [['🧠 Processador', 'O cérebro do computador'], ['🧩 Memória RAM', 'Memória rápida, só enquanto está ligado'], ['💾 Disco', 'Guarda os ficheiros para sempre'], ['🟩 Placa-mãe', 'A placa onde todas as peças se ligam'], ['🔌 Fonte de alimentação', 'Dá energia a todo o computador']] },
    { t: 'pairs', q: 'Que equipamento faz cada trabalho?', p: [['⌨️ Teclado', 'Escrever letras e números'], ['🖱️ Rato', 'Mover o ponteiro'], ['🖥️ Monitor', 'Mostrar imagens'], ['🔊 Colunas', 'Reproduzir som'], ['🖨️ Impressora', 'Passar para o papel']] },
    { t: 'pairs', q: 'Mais peças, mais funções! Liga cada uma.', p: [['🎮 Placa gráfica', 'Cria as imagens do ecrã'], ['📡 Placa de rede', 'Liga o computador à rede'], ['🌀 Ventoinha', 'Arrefece o processador'], ['📷 Webcam', 'Capta vídeo'], ['🎤 Microfone', 'Capta a voz']] },
    { t: 'sort', q: 'Separa os equipamentos: entrada, saída ou armazenamento?', bins: ['⬇️ Entrada', '⬆️ Saída', '💽 Armazenamento'], items: [['⌨️ Teclado', 0], ['🖱️ Rato', 0], ['🖥️ Monitor', 1], ['🔊 Colunas', 1], ['🔌 Pen USB', 2], ['💽 Disco externo', 2]] },
    { t: 'sort', q: 'Mais um desafio: entrada, saída ou armazenamento?', bins: ['⬇️ Entrada', '⬆️ Saída', '💽 Armazenamento'], items: [['🎤 Microfone', 0], ['🖼️ Scanner', 0], ['🕹️ Joystick', 0], ['🖨️ Impressora', 1], ['🎧 Auscultadores', 1], ['📽️ Projetor', 1], ['💳 Cartão SD', 2], ['💿 CD/DVD', 2], ['⚡ Disco SSD', 2]] },
    { t: 'pairs', q: 'Ordena as unidades de memória, da mais pequena para a maior.', p: [['KB', '1.º — a mais pequena'], ['MB', '2.º'], ['GB', '3.º'], ['TB', '4.º — a maior']] },
    { t: 'seq', qs: [['Mais ou menos quantos MB tem 1 GB?', ['10 MB', '100 MB', '1000 MB', '10 000 MB'], 2], ['Qual destes guarda mais ficheiros?', ['Pen de 8 GB', 'Disco de 1 TB', 'Cartão de 512 MB', 'CD de 700 MB'], 1]] },
    { t: 'seq', qs: [['O computador não liga e não tem nenhuma luz. O que deves verificar primeiro?', ['O cabo e a fonte de alimentação', 'O teclado', 'As colunas', 'A impressora'], 0], ['O computador está muito lento quando abres vários programas. Que peça ajuda?', ['Mais memória RAM', 'Mais colunas', 'Uma impressora nova', 'Um rato melhor'], 0]] },
    { t: 'seq', qs: [['O computador aquece muito e desliga sozinho. O que verificar?', ['A ventoinha e o arrefecimento', 'A webcam', 'O rato', 'O microfone'], 0], ['Não há som, mas as imagens aparecem bem. O que verificar?', ['As colunas e o volume', 'A fonte de alimentação', 'O disco', 'O processador'], 0], ['O monitor está ligado mas sem imagem. O que verificar?', ['O cabo do monitor', 'As colunas', 'O rato', 'A impressora'], 0]] },
    { t: 'pairs', q: 'Avarias! Que peça resolve cada problema?', p: [['🔌 Fonte de alimentação', 'Não liga e não tem luzes'], ['🧩 Memória RAM', 'Fica muito lento com vários programas'], ['🌀 Ventoinha', 'Aquece e desliga sozinho'], ['🔊 Colunas', 'Não se ouve nenhum som']] }
];
function gameWorkshop() {
    const d = WORKSHOP[lvl - 1];
    if (d.t === 'seq') return mcqSeq(d.qs);
    if (d.t === 'pairs') { const [t, p] = dropPairs(d.p); return dropGame(d.q, t, p) }
    const [t, p] = dropSort(d.bins, d.items); dropGame(d.q, t, p);
}

/* =====================================================================
   DETETIVE DA PESQUISA — navegadores e pesquisa segura (tudo simulado)
   ===================================================================== */
const ZONE_NAMES = { address: 'a barra de endereço', back: 'o botão «voltar atrás»', reload: 'o botão «recarregar»', star: 'a estrela dos favoritos', history: 'o botão do histórico', newtab: 'o botão de novo separador', tab: 'o separador da página aberta', page: 'o conteúdo da página' };
function mockBrowser({ url = 'https://www.escola.pt/jogos', tab = 'Escola Digital', body = '', live = true }) {
    const z = n => live ? `data-zone="${n}"` : 'disabled aria-hidden="true" tabindex="-1"';
    return `<div class="mock-win browser"><div class="mw-tabs"><button class="mw-tab active" ${z('tab')}>🌐 ${esc(tab)}</button><button class="mw-plus" ${z('newtab')} aria-label="Novo separador">＋</button></div>
    <div class="mw-bar"><button ${z('back')} aria-label="Voltar atrás">←</button><button ${z('reload')} aria-label="Recarregar página">⟳</button><div class="mw-address" ${live ? 'data-zone="address" role="button" tabindex="0"' : ''} aria-label="Barra de endereço">🔒 ${esc(url)}</div><button ${z('star')} aria-label="Favoritos">☆</button><button ${z('history')} aria-label="Histórico">🕘</button></div>
    <div class="mw-page" ${live ? 'data-zone="page"' : ''}>${body}</div></div>`;
}
const SEARCH = [
    { t: 'zone', q: 'Clica na barra onde se escreve o endereço de um site.', z: 'address' },
    { t: 'zone', q: 'Queres voltar à página que viste antes. Clica no botão certo.', z: 'back' },
    { t: 'zone', q: 'Queres abrir outra página sem fechar esta. Clica no botão de novo separador.', z: 'newtab' },
    { t: 'zone', q: 'Queres guardar esta página para a encontrares depressa. Clica na estrela dos favoritos.', z: 'star' },
    { t: 'zone', q: 'Visitaste um site ontem e já não te lembras do nome. Clica no botão do histórico.', z: 'history' },
    { t: 'url', q: 'Clica no domínio: o nome do site.', parts: [['https://', 'o protocolo (liga-te ao site)'], ['www.escola.pt', 'o domínio (o nome do site)'], ['/jogos', 'o caminho (a página dentro do site)'], ['?nivel=2', 'informação extra para o site']], a: 1 },
    { t: 'url', q: 'Que parte do endereço mostra que a ligação é segura?', parts: [['https://', 'o protocolo seguro'], ['www.banco.pt', 'o domínio (o nome do site)'], ['/conta', 'o caminho (a página dentro do site)']], a: 0 },
    { t: 'seq', qs: [['Queres saber quantos ossos tem o corpo humano. Qual é a melhor pesquisa?', ['quantos ossos tem o corpo humano', 'ajuda ossos por favor!!!', 'corpo', 'o meu trabalho de ciências está difícil e não sei o que fazer'], 0], ['Qual destas pesquisas é mais específica?', ['animais', 'coisas', 'animais que vivem no mar profundo', 'pesquisa'], 2]] },
    { t: 'seq', qs: [['Queres só resultados com a frase exata «jogos educativos grátis». Como a escreves?', ['"jogos educativos grátis" (entre aspas)', 'jogos / educativos / grátis ???', '(jogos educativos grátis)', 'JOGOS!!! EDUCATIVOS!!!'], 0], ['Pesquisaste «rato» e aparecem animais. Queres o do computador. O que acrescentas?', ['a palavra computador', 'a palavra bonito', 'a palavra muito', 'três pontos de exclamação'], 0]] },
    {
        t: 'serp', q: 'Qual destes resultados é um anúncio?', query: 'jogos educativos grátis', good: 'Encontraste! O anúncio tem a etiqueta «Anúncio» e quer que descarregues ou compres algo.', r: [
            { ad: true, ok: true, url: 'www.jogos-turbo.com', title: 'JOGOS TURBO — Joga já, é grátis!', snip: 'Descarrega o novo pacote de jogos. Oferta só hoje!' },
            { url: 'www.escola-digital.pt/jogos', title: 'Jogos educativos para o 5.º ano', snip: 'Atividades de matemática, português e TIC organizadas por nível.', why: 'Este resultado não tem a etiqueta «Anúncio».' },
            { url: 'www.biblioteca-escolar.pt/atividades', title: 'Atividades e jogos da biblioteca', snip: 'Propostas para fazer na escola ou em casa.', why: 'Este resultado não tem a etiqueta «Anúncio».' },
            { url: 'www.museu-da-ciencia.pt/criancas', title: 'Museu da Ciência: jogos para crianças', snip: 'Experiências e jogos online sobre ciência.', why: 'Este resultado não tem a etiqueta «Anúncio».' }]
    },
    {
        t: 'serp', q: 'Precisas de uma resposta para o trabalho. Qual é a fonte mais fiável?', query: 'quantos planetas tem o sistema solar', good: 'Boa escolha! Uma agência oficial tem especialistas, dados atualizados e fontes.', r: [
            { ok: true, url: 'www.agencia-espacial.pt/sistema-solar', title: 'Sistema Solar: os 8 planetas', snip: 'Dados oficiais, revistos por especialistas e atualizados.' },
            { url: 'www.forum-curiosos.com/topico/8721', title: 'Acho que são 9?? Alguém confirma?', snip: 'Respostas dos utilizadores do fórum.', why: 'Num fórum qualquer pessoa pode escrever. Não há especialistas nem fontes.' },
            { url: 'www.planetas-secretos.blog', title: 'OS 12 PLANETAS QUE ESCONDEM DE TI!!!', snip: 'Descobre o segredo que ninguém te conta!', why: 'Título exagerado, cheio de «!!!» — típico de sites pouco fiáveis.' },
            { url: 'www.videos-malucos.net/10-factos', title: '10 factos que NÃO vais acreditar', snip: 'Clica para ver o que acontece a seguir…', why: 'Quer só cliques: não explica nem indica fontes.' }]
    },
    {
        t: 'serp', q: 'Atenção, detetive! Qual é a notícia provavelmente FALSA?', query: 'notícias da escola', good: 'Muito bem! As notícias falsas gritam «URGENTE», pedem para partilhares e não têm fonte.', r: [
            { ok: true, url: 'www.partilha-ja.net/urgente', title: 'URGENTE!!! Escolas fecham amanhã e ninguém te avisou! Partilha com 10 amigos!', snip: 'Não pesquises mais. Partilha já ou vais perder tudo!!!' },
            { url: 'www.jornal-da-regiao.pt/educacao', title: 'Escola organiza feira do livro na próxima semana', snip: 'Notícia assinada pelo jornalista, com data e declarações da direção.', why: 'Tem autor, data e fonte, e o tom é calmo.' },
            { url: 'www.agrupamento-escolas.pt/avisos', title: 'Aviso: reunião de pais marcada para quinta-feira', snip: 'Comunicado oficial da direção do agrupamento.', why: 'É um comunicado oficial, publicado no site da escola.' },
            { url: 'www.radio-local.pt/noticias', title: 'Obras na escola terminam no fim do período', snip: 'Reportagem com entrevistas à direção e à associação de pais.', why: 'Tem entrevistas e fontes identificadas.' }]
    }
];
function gameSearch() {
    const d = SEARCH[lvl - 1], root = $('game');
    if (d.t === 'seq') return mcqSeq(d.qs);
    if (d.t === 'zone') {
        root.innerHTML = `<div class="question">${esc(d.q)}</div>` + mockBrowser({ body: '<h3>Escola Digital</h3><p>Bem-vindo ao site da escola! Aqui encontras jogos, notícias e atividades.</p><p class="mw-links"><span>🎮 Jogos</span><span>📰 Notícias</span><span>📚 Biblioteca</span></p>' });
        root.querySelectorAll('[data-zone]').forEach(el => {
            const go = () => {
                if (g.finished) return; const z = el.dataset.zone;
                if (z === d.z) { el.classList.add('hit'); finish('Boa! Encontraste ' + ZONE_NAMES[z] + '. 🕵️') }
                else { el.classList.add('miss'); setTimeout(() => el.classList.remove('miss'), 500); feedback('Isso é ' + ZONE_NAMES[z] + '. Procura outra vez!', true) }
            };
            el.addEventListener('click', e => { e.stopPropagation(); go() });
            el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go() } });
        });
        return;
    }
    if (d.t === 'url') {
        root.innerHTML = `<div class="question">${esc(d.q)}</div><div class="url-parts" role="group" aria-label="Partes do endereço">${d.parts.map((x, i) => `<button class="url-part" data-i="${i}">${esc(x[0])}</button>`).join('')}</div><p class="drop-tip">Um endereço (URL) tem várias partes. Clica na parte certa.</p>`;
        root.querySelectorAll('.url-part').forEach(b => b.onclick = () => {
            if (g.finished) return; const i = +b.dataset.i;
            if (i === d.a) { b.classList.add('ok'); finish('Correto! Essa parte é ' + d.parts[i][1] + '. 🔎') }
            else { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); feedback('Essa parte é ' + d.parts[i][1] + '. Tenta outra!', true) }
        });
        return;
    }
    const items = shuffled(d.r);
    root.innerHTML = `<div class="question">${esc(d.q)}</div>` + mockBrowser({ url: 'https://www.pesquisa.pt/resultados', tab: 'Pesquisa', live: false, body: `<div class="serp-box">🔎 <span>${esc(d.query)}</span></div>${items.map((r, i) => `<button class="serp-item" data-i="${i}">${r.ad ? '<span class="serp-ad">Anúncio</span>' : ''}<span class="serp-url">${esc(r.url)}</span><b class="serp-title">${esc(r.title)}</b><span class="serp-snip">${esc(r.snip)}</span></button>`).join('')}` });
    root.querySelectorAll('.serp-item').forEach(b => b.onclick = () => {
        if (g.finished) return; const r = items[+b.dataset.i];
        if (r.ok) { b.classList.add('ok'); finish(d.good) } else { b.classList.add('bad'); b.disabled = true; feedback(r.why + ' Procura melhor.', true) }
    });
}

/* =====================================================================
   WORD EXPLORER — mini-simulador de processador de texto
   ===================================================================== */
const W_SIZES = [14, 18, 22, 28, 36];
const WORD_TASKS = [
    ['Seleciona o título (clica nele) e põe-no em negrito com o botão N.', d => d.title.b],
    ['Centra o título: seleciona-o e usa o botão «Centrar».', d => d.title.al === 'center'],
    ['Seleciona o parágrafo e põe-no em itálico com o botão I.', d => d.para.i],
    ['Aumenta o tamanho da letra do título com o botão A+.', d => d.title.sz > 2],
    ['Guarda o documento com o botão 💾 Guardar.', d => d.saved],
    ['Insere uma imagem no documento com o botão 🖼️ Imagem.', d => d.img],
    ['Formata o título: negrito, centrado e com a letra maior.', d => d.title.b && d.title.al === 'center' && d.title.sz > 2],
    ['Sublinha o título (S) e justifica o parágrafo («Justificar»).', d => d.title.u && d.para.al === 'justify']
];
const WORD_FIX = [
    [{ w: 'o', r: 'O', alt: ['o.', 'ó'] }, 'Tiko', 'gosta', 'de', { w: 'aprender', r: 'aprender.', alt: ['aprender,', 'aprender!!'] }],
    ['O', 'Tiko', 'usa', 'o', { w: 'computdor', r: 'computador', alt: ['compotador', 'computadro'] }, 'para', 'fazer', { w: 'pesqisas', r: 'pesquisas', alt: ['pesquizas', 'pesqusas'] }, 'na', { w: 'internete.', r: 'internet.', alt: ['internett.', 'internete,'] }],
    [{ w: 'os', r: 'Os', alt: ['ós', 'oS'] }, 'alunos', 'escrevem', { w: 'trabaljos', r: 'trabalhos', alt: ['trabalios', 'trabalhus'] }, 'no', 'Word', 'e', 'guardam', 'o', { w: 'fixeiro', r: 'ficheiro', alt: ['fichero', 'ficheiro,'] }, 'no', { w: 'computador', r: 'computador.', alt: ['computador,', 'computador!!'] }]
];
const wordWin = (inner, name) => `<div class="mock-win word-win"><div class="mw-title"><span>📝 ${esc(name)} — Word</span><span class="mw-dots" aria-hidden="true">— ▢ ✕</span></div>${inner}</div>`;
function gameWord() {
    if (lvl === 9) return mcqSeq([['Qual é o atalho para guardar um documento?', ['Ctrl + S', 'Ctrl + X', 'Ctrl + P', 'Ctrl + N'], 0], ['Qual é o atalho para copiar?', ['Ctrl + C', 'Ctrl + V', 'Ctrl + Z', 'Ctrl + A'], 0], ['Escreveste uma palavra por engano. Que atalho desfaz a última ação?', ['Ctrl + Z', 'Ctrl + S', 'Ctrl + B', 'Ctrl + E'], 0]]);
    if (lvl >= 10) return wordFix(WORD_FIX[lvl - 10]);
    g.doc = { title: { b: 0, i: 0, u: 0, al: 'left', sz: 2 }, para: { b: 0, i: 0, u: 0, al: 'left', sz: 1 }, img: false, saved: false };
    g.sel = null; g.undo = []; renderWord(WORD_TASKS[lvl - 1][0]);
}
function renderWord(task) {
    const d = g.doc, sel = g.sel, T = d.title, P = d.para;
    const rb = (a, label, tip) => `<button class="rb" data-wa="${a}" title="${tip || label}" aria-label="${tip || label}">${label}</button>`;
    const st = x => `font-size:${W_SIZES[x.sz]}px;font-weight:${x.b ? 800 : 400};font-style:${x.i ? 'italic' : 'normal'};text-decoration:${x.u ? 'underline' : 'none'};text-align:${x.al}`;
    const inner = `<div class="wribbon" role="toolbar" aria-label="Separador Base">${rb('b', '<b>N</b>', 'Negrito (Ctrl+B)')}${rb('i', '<i>I</i>', 'Itálico (Ctrl+I)')}${rb('u', '<u>S</u>', 'Sublinhado (Ctrl+U)')}<span class="rsep"></span>${rb('smaller', 'A−', 'Diminuir letra')}${rb('bigger', 'A+', 'Aumentar letra')}<span class="rsep"></span>${rb('left', 'Esquerda')}${rb('center', 'Centrar')}${rb('right', 'Direita')}${rb('justify', 'Justificar')}<span class="rsep"></span>${rb('save', '💾 Guardar', 'Guardar (Ctrl+S)')}${rb('img', '🖼️ Imagem', 'Inserir imagem')}${rb('undo', '↩ Desfazer', 'Desfazer (Ctrl+Z)')}</div>
    <div class="paper"><div class="doc-block ${sel === 'title' ? 'sel' : ''}" data-sel="title" tabindex="0" role="button" aria-label="Título do documento" style="${st(T)}">A Minha Escola Digital</div>
    <div class="doc-block ${sel === 'para' ? 'sel' : ''}" data-sel="para" tabindex="0" role="button" aria-label="Parágrafo" style="${st(P)}">O Tiko Teko adora aprender. Hoje descobri como se escreve, se formata e se guarda um documento no computador.</div>
    ${d.img ? `<div class="doc-block doc-img ${sel === 'img' ? 'sel' : ''}" data-sel="img" tabindex="0" role="button" aria-label="Imagem inserida">🖼️<small>Imagem inserida</small></div>` : ''}</div>
    <div class="statusbar">Página 1 de 1 · ${d.saved ? 'Guardado ✔' : 'Por guardar'}</div>`;
    $('game').innerHTML = `<div class="question">${esc(task)}</div>` + wordWin(inner, d.saved ? 'Escola.docx' : 'Documento1');
    const win = $('game').querySelector('.word-win');
    win.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => wAct(b.dataset.wa));
    win.querySelectorAll('[data-sel]').forEach(b => { const go = () => { if (g.finished) return; g.sel = b.dataset.sel; renderWord(task); const n = $('game').querySelector(`[data-sel="${g.sel}"]`); if (n) n.focus() }; b.onclick = go; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } } });
    win.onkeydown = e => {
        if (!(e.ctrlKey || e.metaKey)) return;
        const m = { b: 'b', i: 'i', u: 'u', s: 'save', z: 'undo' }[e.key.toLowerCase()];
        if (m) { e.preventDefault(); wAct(m) }
    };
    g.task = task;
}
function wAct(a) {
    if (g.finished) return;
    const snap = () => { g.undo.push(JSON.stringify(g.doc)); if (g.undo.length > 20) g.undo.shift() };
    if (a === 'undo') { if (!g.undo.length) { feedback('Não há nada para desfazer.', false, false); return } g.doc = JSON.parse(g.undo.pop()) }
    else if (a === 'save') { snap(); g.doc.saved = true }
    else if (a === 'img') { if (!g.doc.img) { snap(); g.doc.img = true; g.sel = 'img' } }
    else {
        const t = (g.sel === 'title' || g.sel === 'para') ? g.doc[g.sel] : null;
        if (!t) { feedback('Primeiro seleciona o texto: clica no título ou no parágrafo.', false, false); return }
        snap();
        if (a === 'b' || a === 'i' || a === 'u') t[a] = t[a] ? 0 : 1;
        else if (a === 'bigger') t.sz = Math.min(4, t.sz + 1);
        else if (a === 'smaller') t.sz = Math.max(0, t.sz - 1);
        else t.al = a;
    }
    renderWord(g.task);
    const f = $('game').querySelector(`[data-wa="${a}"]`); if (f) f.focus();
    if (WORD_TASKS[lvl - 1][1](g.doc)) finish('Documento formatado como um profissional! 📝');
}
function wordFix(tokens) {
    const me = g, errors = tokens.filter(t => typeof t !== 'string').length;
    me.fixed = {}; me.open = null;
    const draw = () => {
        const opt = me.open !== null ? tokens[me.open] : null;
        const inner = `<div class="paper fix-paper"><p class="fix-text">${tokens.map((t, i) => {
            const w = typeof t === 'string' ? t : (me.fixed[i] ? t.r : t.w), cls = me.fixed[i] ? 'tok fixed' : (me.open === i ? 'tok open' : 'tok');
            return `<button class="${cls}" data-t="${i}">${esc(w)}</button>`;
        }).join(' ')}</p>${opt ? `<div class="fix-options" role="group" aria-label="Como se escreve corretamente?"><b>Como se escreve corretamente?</b>${shuffled([opt.r, ...opt.alt]).map(o => `<button class="fix-opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}</div>
        <div class="statusbar">Erros por corrigir: ${errors - Object.keys(me.fixed).length}</div>`;
        $('game').innerHTML = `<div class="question">Encontra e corrige os ${errors} erros do texto (letras maiúsculas, ortografia e pontuação).</div>` + wordWin(inner, 'Texto do Tiko');
        $('game').querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
            if (me.finished || g !== me) return; const i = +b.dataset.t, t = tokens[i];
            if (typeof t === 'string' || me.fixed[i]) { feedback('Esta palavra está certa. ✔️', false, false); me.open = null }
            else me.open = i;
            draw(); const n = $('game').querySelector(`[data-t="${i}"]`); if (n) n.focus();
        });
        $('game').querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
            if (me.finished || g !== me) return; const t = tokens[me.open];
            if (b.dataset.o === t.r) {
                me.fixed[me.open] = true; me.open = null; draw();
                if (Object.keys(me.fixed).length === errors) finish('Texto sem erros! Bom trabalho de revisão! 📝'); else feedback('Corrigido! ✔️ Continua a procurar.');
            } else { b.classList.add('bad'); b.disabled = true; feedback('Ainda não. Compara com a palavra original.', true) }
        });
    };
    draw();
}

/* =====================================================================
   EXCEL DETETIVE — folha de cálculo
   ===================================================================== */
const XL_COLS = ['A', 'B', 'C', 'D', 'E'], XL_ROWS = 7;
const XL_DATA = { A1: 'Fruta', B1: 'Quantidade', C1: 'Preço (€)', A2: 'Maçãs', B2: 12, C2: '0,50', A3: 'Peras', B3: 8, C3: '0,60', A4: 'Uvas', B4: 15, C4: '1,20', A5: 'Laranjas', B5: 5, C5: '0,40' };
const XL_FN = { SOMA: 'SUM', SUM: 'SUM', MEDIA: 'AVG', AVERAGE: 'AVG', MAXIMO: 'MAX', MAX: 'MAX', MINIMO: 'MIN', MIN: 'MIN' };
const XL_LEVELS = [
    { t: 'cell', q: 'Clica na célula B3 (coluna B, linha 3).', a: 'B3' },
    { t: 'cell', q: 'Clica na célula D5.', a: 'D5' },
    { t: 'col', q: 'Clica no cabeçalho da coluna C (a letra, no topo).', a: 'C' },
    { t: 'row', q: 'Clica no cabeçalho da linha 4 (o número, à esquerda).', a: 4 },
    { t: 'range', q: 'Seleciona o intervalo A1:B3: clica na primeira célula (A1) e depois na última (B3).', a: 'A1:B3' },
    { t: 'seq', qs: [['Com que símbolo começa sempre uma fórmula?', ['=', '#', '@', '&'], 0], ['O que faz a função SOMA?', ['Soma os valores', 'Calcula a média', 'Apaga células', 'Mostra o maior valor'], 0]] },
    { t: 'seq', qs: [['O que faz =MÉDIA(A1:A4)?', ['Calcula a média dos valores', 'Soma os valores', 'Apaga as células', 'Mostra o maior valor'], 0], ['Que função mostra o valor mais alto de um intervalo?', ['MÁXIMO', 'SOMA', 'MÉDIA', 'MÍNIMO'], 0]] },
    { t: 'formula', q: 'Na célula B6, calcula o total das quantidades (B2 a B5). Escreve a fórmula com SOMA.', fn: 'SUM', rng: 'B2:B5', label: 'Total', ex: '=SOMA(B2:B5)' },
    { t: 'formula', q: 'Na célula B6, calcula a média das quantidades (B2 a B5). Usa a função MÉDIA.', fn: 'AVG', rng: 'B2:B5', label: 'Média', ex: '=MÉDIA(B2:B5)' },
    { t: 'formula', q: 'Na célula B6, mostra a quantidade mais alta (B2 a B5). Usa a função MÁXIMO.', fn: 'MAX', rng: 'B2:B5', label: 'Mais alto', ex: '=MÁXIMO(B2:B5)' },
    { t: 'seq', qs: [['Queres comparar quantas maçãs, peras e uvas há em cada cesto. Que gráfico escolhes?', ['📊 Gráfico de colunas', '📈 Gráfico de linhas', '🥧 Gráfico circular', '🗺️ Mapa'], 0], ['Queres mostrar como a tua altura mudou ao longo de 5 anos. Que gráfico escolhes?', ['📈 Gráfico de linhas', '📊 Gráfico de colunas', '🥧 Gráfico circular', '🗺️ Mapa'], 0], ['Queres mostrar que parte da turma gosta de cada desporto (o todo é 100%). Que gráfico escolhes?', ['🥧 Gráfico circular', '📈 Gráfico de linhas', '📊 Gráfico de colunas', '🗺️ Mapa'], 0]] },
    { t: 'seq', qs: [['Onde fica a célula C4?', ['Coluna C, linha 4', 'Linha C, coluna 4', 'Coluna 4, linha C', 'No canto A1'], 0], ['Qual é a fórmula certa para somar de B2 a B5?', ['=SOMA(B2:B5)', 'SOMA(B2:B5)', '=B2:B5', '=SOMA B2-B5'], 0], ['Quantas células tem o intervalo A1:B3?', ['6', '3', '4', '2'], 0], ['O que acontece se mudares um número usado numa fórmula?', ['O resultado atualiza sozinho', 'Nada, fica igual', 'A folha fecha', 'A fórmula apaga-se'], 0]] }
];
function xlFmt(n) { return Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',') }
function xlCells(range) {
    const m = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(range); if (!m) return [];
    const c1 = Math.min(m[1].charCodeAt(0), m[3].charCodeAt(0)), c2 = Math.max(m[1].charCodeAt(0), m[3].charCodeAt(0)), r1 = Math.min(+m[2], +m[4]), r2 = Math.max(+m[2], +m[4]), out = [];
    for (let c = c1; c <= c2; c++)for (let r = r1; r <= r2; r++)out.push(String.fromCharCode(c) + r);
    return out;
}
function xlParse(text) {
    const s = String(text).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').replace(/;/g, ',');
    const m = /^=([A-Z]+)\(([A-Z]+\d+):([A-Z]+\d+)\)$/.exec(s);
    if (!m) return { err: 'syntax' };
    if (!XL_FN[m[1]]) return { err: 'fn' };
    const vals = xlCells(m[2] + ':' + m[3]).map(c => XL_DATA[c]).filter(v => typeof v === 'number');
    if (!vals.length) return { err: 'empty', fn: XL_FN[m[1]], rng: m[2] + ':' + m[3] };
    const fn = XL_FN[m[1]], v = fn === 'SUM' ? vals.reduce((a, b) => a + b, 0) : fn === 'AVG' ? vals.reduce((a, b) => a + b, 0) / vals.length : fn === 'MAX' ? Math.max(...vals) : Math.min(...vals);
    return { fn, rng: m[2] + ':' + m[3], v };
}
function gameExcel() {
    const d = XL_LEVELS[lvl - 1];
    if (d.t === 'seq') return mcqSeq(d.qs);
    g.cells = []; g.col = null; g.row = null; g.anchor = null; g.name = '';
    const showRes = d.t === 'formula';
    let head = `<tr><th class="xl-corner"></th>${XL_COLS.map(c => `<th><button class="xl-ch" data-col="${c}" aria-label="Coluna ${c}">${c}</button></th>`).join('')}</tr>`, body = '';
    for (let r = 1; r <= XL_ROWS; r++) {
        body += `<tr><th><button class="xl-rh" data-row="${r}" aria-label="Linha ${r}">${r}</button></th>${XL_COLS.map(c => { const id = c + r; let v = XL_DATA[id]; if (showRes && id === 'A6') v = d.label; return `<td><button class="xl-c ${showRes && id === 'B6' ? 'target' : ''}" data-cell="${id}" aria-label="Célula ${id}">${v === undefined ? '' : esc(v)}</button></td>` }).join('')}</tr>`;
    }
    $('game').innerHTML = `<div class="question">${esc(d.q)}</div><div class="mock-win excel-win"><div class="mw-title"><span>📊 Folha de cálculo — Excel</span><span class="mw-dots" aria-hidden="true">— ▢ ✕</span></div>
    <div class="xl-formula"><span class="xl-name" id="xlName" aria-label="Caixa de nomes">&nbsp;</span><span class="xl-fxlabel">fx</span>${showRes ? `<input id="xlFx" value="=" autocomplete="off" spellcheck="false" aria-label="Fórmula para a célula B6"><button class="primary" id="xlEnter">Enter ↵</button>` : '<span class="xl-fxhint">Seleciona uma célula para ver o nome dela na caixa à esquerda.</span>'}</div>
    <div class="xl-wrap"><table class="xl-table"><thead>${head}</thead><tbody>${body}</tbody></table></div></div>`;
    const root = $('game'), me = g;
    const paint = () => {
        root.querySelectorAll('.xl-c').forEach(b => b.classList.toggle('sel', me.cells.includes(b.dataset.cell) || b.dataset.cell === me.anchor));
        root.querySelectorAll('.xl-ch').forEach(b => b.classList.toggle('sel', b.dataset.col === me.col));
        root.querySelectorAll('.xl-rh').forEach(b => b.classList.toggle('sel', +b.dataset.row === me.row));
        $('xlName').innerHTML = me.name || '&nbsp;';
    };
    root.querySelectorAll('.xl-c').forEach(b => b.onclick = () => {
        if (me.finished) return; const id = b.dataset.cell;
        if (d.t === 'range') {
            if (!me.anchor) { me.anchor = id; me.cells = [id]; me.name = id; paint(); feedback('Primeira célula: ' + id + '. Agora clica na última.'); return }
            const r = id === me.anchor ? id : me.anchor + ':' + id, cells = xlCells(me.anchor + ':' + id); me.cells = cells; me.name = r; paint();
            const norm = xlCells(d.a).join() === cells.join();
            if (norm) { finish('Intervalo A1:B3 selecionado! 📊') } else { feedback('Isso selecionou ' + r + '. Procura a célula A1 e a B3.', true); me.anchor = null }
            return;
        }
        me.cells = [id]; me.col = null; me.row = null; me.name = id; paint();
        if (d.t === 'cell') { if (id === d.a) finish('Encontraste a célula ' + id + '! 🔎'); else feedback('Essa é a célula ' + id + '. A que procuras está na coluna ' + d.a[0] + ', linha ' + d.a.slice(1) + '.', true) }
        else if (d.t === 'col') feedback('Clica na letra da coluna, no topo da folha.', false, false)
        else if (d.t === 'row') feedback('Clica no número da linha, à esquerda da folha.', false, false)
    });
    root.querySelectorAll('.xl-ch').forEach(b => b.onclick = () => {
        if (me.finished) return; me.col = b.dataset.col; me.row = null; me.cells = XL_ROWS && Array.from({ length: XL_ROWS }, (_, i) => me.col + (i + 1)); me.name = 'Coluna ' + me.col; paint();
        if (d.t === 'col') { if (me.col === d.a) finish('Essa é a coluna ' + d.a + '! As colunas têm letras. 🔠'); else feedback('Essa é a coluna ' + me.col + '. Procura a coluna ' + d.a + '.', true) }
    });
    root.querySelectorAll('.xl-rh').forEach(b => b.onclick = () => {
        if (me.finished) return; me.row = +b.dataset.row; me.col = null; me.cells = XL_COLS.map(c => c + me.row); me.name = 'Linha ' + me.row; paint();
        if (d.t === 'row') { if (me.row === d.a) finish('Essa é a linha ' + d.a + '! As linhas têm números. 🔢'); else feedback('Essa é a linha ' + me.row + '. Procura a linha ' + d.a + '.', true) }
    });
    if (showRes) {
        const enter = () => {
            if (me.finished) return; const r = xlParse($('xlFx').value), cell = root.querySelector('[data-cell="B6"]');
            if (r.err === 'syntax') { cell.textContent = ''; feedback('Uma fórmula começa por = e leva o intervalo entre parênteses, assim: ' + d.ex, true); return }
            if (r.err === 'fn') { cell.textContent = '#NOME?'; feedback('Essa função não existe. Experimenta a que o desafio pede.', true); return }
            if (r.err === 'empty') { cell.textContent = '0'; feedback('Esse intervalo não tem números. Os números estão entre B2 e B5.', true); return }
            cell.textContent = xlFmt(r.v);
            if (r.fn !== d.fn) feedback('A fórmula funciona, mas faz outro cálculo. Relê o desafio.', true);
            else if (r.rng !== d.rng) feedback('Quase! Confirma o intervalo: os números começam em B2 e acabam em B5.', true);
            else finish('Fórmula certa! O resultado é ' + xlFmt(r.v) + '. 🧮');
        };
        $('xlEnter').onclick = enter; $('xlFx').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); enter() } };
    }
}

/* =====================================================================
   POWERPOINT STUDIO — apresentações
   ===================================================================== */
const LAYOUTS = {
    title: ['Diapositivo de Título', '<i class="lt-big"></i><i class="lt-line short"></i>'],
    content: ['Título e Conteúdo', '<i class="lt-bar"></i><i class="lt-line"></i><i class="lt-line"></i><i class="lt-line"></i>'],
    two: ['Dois Conteúdos', '<i class="lt-bar"></i><span class="lt-cols"><i class="lt-box"></i><i class="lt-box"></i></span>'],
    blank: ['Em Branco', '']
};
const PPT = [
    { t: 'layout', q: 'É o primeiro diapositivo: tem o título do trabalho e o teu nome. Que esquema escolhes?', a: 'title' },
    { t: 'layout', q: 'Queres um título e uma lista de ideias por baixo. Que esquema escolhes?', a: 'content' },
    { t: 'layout', q: 'Queres comparar duas coisas lado a lado (vantagens e desvantagens). Que esquema escolhes?', a: 'two' },
    { t: 'order', q: 'Ordena os diapositivos da apresentação «Os Animais do Mar».', items: ['Capa: Os Animais do Mar', 'Introdução: O que vamos ver', 'Baleias e tubarões', 'Conclusão: Obrigado! Perguntas?'] },
    { t: 'order', q: 'Ordena os diapositivos do trabalho sobre o Sistema Solar.', items: ['Capa: O Sistema Solar', 'Índice: O que vamos ver', 'Planetas rochosos', 'Planetas gasosos', 'Conclusão e fontes'] },
    { t: 'seq', qs: [['O que é uma transição?', ['O efeito ao passar de um diapositivo para o seguinte', 'Um texto que se move dentro do diapositivo', 'Um novo diapositivo', 'Uma imagem'], 0], ['E o que é uma animação?', ['Um efeito num objeto dentro do diapositivo (texto ou imagem)', 'Mudar a cor do fundo', 'Guardar a apresentação', 'Apagar um diapositivo'], 0]] },
    { t: 'sort', q: 'Transição ou animação? Separa cada efeito.', bins: ['🎞️ Transição', '✨ Animação'], items: [['Desvanecer ao mudar de diapositivo', 0], ['Texto que entra pela esquerda', 1], ['Cortina ao passar ao diapositivo seguinte', 0], ['Imagem que gira dentro do diapositivo', 1], ['Empurrar para o diapositivo seguinte', 0], ['Título que aparece letra a letra', 1]] },
    {
        t: 'cmp', q: 'Qual diapositivo está melhor? Pensa na quantidade de texto.', why: 'poucas palavras e ideias curtas são mais fáceis de ler e lembrar.',
        good: { title: 'Os vulcões', tfs: 20, fs: 15, lines: ['🌋 Saem lava e cinzas', '🌍 Existem em todo o mundo', '⚠️ Podem ser perigosos'] },
        bad: { title: 'Os vulcões', tfs: 12, fs: 7, lines: ['Um vulcão é uma abertura na crosta terrestre pela qual saem lava, gases e cinzas quando o magma sobe do interior da Terra até à superfície.', 'Existem vulcões ativos, adormecidos e extintos e podem ser encontrados em muitas zonas do planeta, em terra e debaixo do mar.', 'Quando um vulcão entra em erupção pode lançar cinzas muito alto e a lava pode destruir tudo à sua volta durante muitos dias.'] }
    },
    {
        t: 'cmp', q: 'Qual diapositivo está melhor? Pensa no contraste entre a letra e o fundo.', why: 'texto escuro em fundo claro lê-se bem; amarelo em fundo branco quase desaparece.',
        good: { title: 'Reciclar', tfs: 20, fs: 14, bg: '#ffffff', fg: '#1f2a44', lines: ['♻️ Separar o lixo', '🟦 Papel no azul', '🟩 Vidro no verde'] },
        bad: { title: 'Reciclar', tfs: 20, fs: 14, bg: '#ffffff', fg: '#ffe066', lines: ['♻️ Separar o lixo', '🟦 Papel no azul', '🟩 Vidro no verde'] }
    },
    {
        t: 'cmp', q: 'Qual diapositivo está melhor? Pensa no tamanho da letra.', why: 'a letra tem de ser grande para se ler de longe.',
        good: { title: 'A Internet', tfs: 20, fs: 16, lines: ['🌐 Liga milhões de computadores', '🔒 Usa com segurança'] },
        bad: { title: 'A Internet', tfs: 11, fs: 6, lines: ['🌐 Liga milhões de computadores', '🔒 Usa com segurança'] }
    },
    {
        t: 'cmp', q: 'Qual diapositivo está melhor? Pensa nas cores e nos tipos de letra.', why: 'poucas cores e um só tipo de letra deixam tudo mais limpo e fácil de ler.',
        good: { title: 'Os meus jogos', tfs: 20, fs: 14, bg: '#e8f1ff', fg: '#12355b', lines: ['🎮 Danger Zone', '🧭 Tico Maze', '🧠 Memória TIC'] },
        bad: { title: 'Os meus jogos', tfs: 20, fs: 14, bg: '#00e5ff', fg: '#222', lines: [['🎮 Danger Zone', '#e91e63', 'Comic Sans MS, cursive'], ['🧭 Tico Maze', '#4caf50', 'Times New Roman, serif'], ['🧠 Memória TIC', '#ff9800', 'Courier New, monospace']] }
    },
    { t: 'sort', q: 'Boa ou má prática? Separa as ideias para uma apresentação.', bins: ['👍 Boa prática', '👎 Má prática'], items: [['Poucas palavras por diapositivo', 0], ['Letra grande e fácil de ler', 0], ['Texto escuro em fundo claro', 0], ['Imagens que têm a ver com o tema', 0], ['Parágrafos inteiros copiados da internet', 1], ['Texto amarelo em fundo branco', 1], ['Muitas animações diferentes em tudo', 1], ['Muitas cores e tipos de letra misturados', 1]] }
];
function gamePpt() {
    const d = PPT[lvl - 1], root = $('game');
    if (d.t === 'seq') return mcqSeq(d.qs);
    if (d.t === 'sort') { const [t, p] = dropSort(d.bins, d.items); return dropGame(d.q, t, p) }
    if (d.t === 'layout') {
        const keys = shuffled(Object.keys(LAYOUTS));
        root.innerHTML = `<div class="question">${esc(d.q)}</div><div class="layout-grid">${keys.map(k => `<button class="layout-card" data-k="${k}"><span class="lt-thumb">${LAYOUTS[k][1]}</span><b>${LAYOUTS[k][0]}</b></button>`).join('')}</div>`;
        root.querySelectorAll('.layout-card').forEach(b => b.onclick = () => {
            if (g.finished) return; const k = b.dataset.k;
            if (k === d.a) { b.classList.add('ok'); finish('Esse esquema é o ideal! 📽️') } else { b.classList.add('bad'); b.disabled = true; feedback('O esquema «' + LAYOUTS[k][0] + '» não é o mais indicado. Tenta outro.', true) }
        });
        return;
    }
    if (d.t === 'order') {
        g.next = 0; const list = shuffled(d.items.map((t, i) => [t, i]));
        root.innerHTML = `<div class="question">${esc(d.q)}</div><p class="drop-tip">Toca nos diapositivos pela ordem certa: do primeiro ao último.</p><div class="order-grid">${list.map(([t, i]) => `<button class="order-card" data-n="${i}"><span class="order-num" aria-hidden="true"></span>${slideMock({ title: t, tfs: 13, bg: '#fff' })}</button>`).join('')}</div>`;
        root.querySelectorAll('.order-card').forEach(b => b.onclick = () => {
            if (g.finished || b.classList.contains('done')) return;
            if (+b.dataset.n === g.next) {
                b.classList.add('done'); b.querySelector('.order-num').textContent = g.next + 1; g.next++;
                if (g.next === d.items.length) finish('Apresentação bem organizada! 📽️'); else feedback('Certo! Qual vem a seguir?');
            } else feedback('Ainda não é esse. Pensa: o que vem primeiro numa apresentação?', true);
        });
        return;
    }
    const opts = shuffled([[d.good, true], [d.bad, false]]);
    root.innerHTML = `<div class="question">${esc(d.q)}</div><div class="cmp">${opts.map(([s, ok], i) => `<button class="cmp-card" data-ok="${ok ? 1 : 0}" aria-label="Diapositivo ${'AB'[i]}"><span class="cmp-tag">${'AB'[i]}</span>${slideMock(s)}</button>`).join('')}</div>`;
    root.querySelectorAll('.cmp-card').forEach(b => b.onclick = () => {
        if (g.finished) return;
        if (b.dataset.ok === '1') { b.classList.add('ok'); finish('Boa escolha! ' + d.why[0].toUpperCase() + d.why.slice(1)) }
        else { b.classList.add('bad'); b.disabled = true; feedback('Olha com atenção: ' + d.why, true) }
    });
}

/* =====================================================================
   FICHEIROS E PASTAS — extensões e organização (liga ao Escritório TIC)
   ===================================================================== */
const FILES = [
    { t: 'sort', q: 'Arruma cada ficheiro na pasta do programa certo.', bins: ['📝 Pasta Word', '📊 Pasta Excel', '📽️ Pasta PowerPoint'], items: [['trabalho.docx', 0], ['carta.docx', 0], ['notas.xlsx', 1], ['orcamento.xlsx', 1], ['aula.pptx', 2], ['festa.pptx', 2]] },
    { t: 'pairs', q: 'Liga cada extensão ao tipo de ficheiro.', p: [['.docx', 'Documento de texto (Word)'], ['.xlsx', 'Folha de cálculo (Excel)'], ['.pptx', 'Apresentação (PowerPoint)'], ['.txt', 'Texto simples (Bloco de notas)']] },
    { t: 'sort', q: 'Imagens, música ou vídeos? Arruma cada ficheiro.', bins: ['🖼️ Imagens', '🎵 Música', '🎬 Vídeos'], items: [['praia.jpg', 0], ['logo.png', 0], ['cancao.mp3', 1], ['som.wav', 1], ['filme.mp4', 2], ['gravacao.avi', 2]] },
    { t: 'seq', qs: [['Que extensão tem um ficheiro do Word?', ['.docx', '.xlsx', '.pptx', '.jpg'], 0], ['Que extensão tem uma folha do Excel?', ['.xlsx', '.docx', '.mp3', '.pptx'], 0], ['Que extensão tem uma apresentação do PowerPoint?', ['.pptx', '.docx', '.png', '.xlsx'], 0]] },
    { t: 'sort', q: 'Organiza a pasta da turma: quatro tipos de ficheiros.', bins: ['📝 Textos', '📊 Tabelas', '📽️ Apresentações', '🖼️ Imagens'], items: [['resumo.docx', 0], ['poema.docx', 0], ['notas_turma.xlsx', 1], ['horario.xlsx', 1], ['projeto.pptx', 2], ['feira.pptx', 2], ['mascote.png', 3], ['foto_turma.jpg', 3]] },
    { t: 'sort', q: 'Pasta «Escola»: coloca cada ficheiro na subpasta certa.', bins: ['🔢 Matemática', '📖 Português', '💻 TIC'], items: [['fracoes_exercicios.xlsx', 0], ['tabuada.xlsx', 0], ['resumo_livro.docx', 1], ['poema_outono.docx', 1], ['seguranca_online.pptx', 2], ['atalhos_teclado.docx', 2]] },
    { t: 'seq', qs: [['Qual destes nomes de ficheiro é válido?', ['trabalho_final.docx', 'trabalho: final?.docx', 'trabalho/final.docx', 'trabalho*final.docx'], 0], ['Qual é a melhor pasta para guardares um trabalho de TIC?', ['Escola > TIC', 'Ambiente de trabalho, junto a tudo', 'Num ficheiro sem nome', 'Na Reciclagem'], 0], ['Qual é o melhor nome para um ficheiro?', ['relatorio_ciencias_5A.docx', 'novo1.docx', 'asdfgh.docx', 'sem titulo.docx'], 0]] },
    { t: 'pairs', q: 'Que formato escolhes em cada situação?', p: [['.pdf', 'Para ler sem alterar'], ['.docx', 'Texto que se pode editar'], ['.xlsx', 'Tabela com fórmulas'], ['.pptx', 'Diapositivos para apresentar'], ['.zip', 'Vários ficheiros num só, comprimidos']] },
    { t: 'sort', q: 'Word, Excel ou PowerPoint? Escolhe o programa para cada tarefa.', bins: ['📝 Word', '📊 Excel', '📽️ PowerPoint'], items: [['Escrever uma carta', 0], ['Corrigir um texto', 0], ['Fazer uma tabela com somas', 1], ['Criar um gráfico de barras', 1], ['Apresentar um trabalho à turma', 2], ['Criar diapositivos com imagens', 2]] },
    { t: 'seq', qs: [['Qual é o atalho para copiar um ficheiro?', ['Ctrl + C', 'Ctrl + V', 'Ctrl + Z', 'Ctrl + P'], 0], ['E para colar?', ['Ctrl + V', 'Ctrl + C', 'Ctrl + S', 'Ctrl + A'], 0], ['Apagaste um ficheiro sem querer. Onde o podes encontrar?', ['Na Reciclagem', 'No teclado', 'Na impressora', 'Na webcam'], 0], ['Qual é a diferença entre copiar e mover?', ['Copiar deixa o original; mover tira-o do sítio antigo', 'São a mesma coisa', 'Copiar apaga o ficheiro', 'Mover duplica o ficheiro'], 0]] },
    { t: 'pairs', q: 'No caminho C:\\Escola\\TIC\\trabalho.docx, o que é cada parte?', p: [['C:', 'A unidade (o disco)'], ['Escola', 'A pasta principal'], ['TIC', 'A subpasta'], ['trabalho.docx', 'O ficheiro (nome + extensão)']] },
    { t: 'sort', q: 'Desafio final: arruma tudo na pasta certa!', bins: ['📝 Word', '📊 Excel', '📽️ PowerPoint', '🖼️ Imagens'], items: [['diario.docx', 0], ['redacao.docx', 0], ['contas.xlsx', 1], ['medias.xlsx', 1], ['reciclagem.pptx', 2], ['tic_nas_escolas.pptx', 2], ['robot.png', 3], ['paisagem.jpg', 3], ['ata.docx', 0], ['gastos.xlsx', 1]] }
];
function gameFiles() {
    const d = FILES[lvl - 1];
    if (d.t === 'seq') return mcqSeq(d.qs);
    if (d.t === 'pairs') { const [t, p] = dropPairs(d.p); return dropGame(d.q, t, p) }
    const [t, p] = dropSort(d.bins, d.items); dropGame(d.q, t, p);
}

/* =====================================================================
   REDES — o caminho de uma mensagem
   ===================================================================== */
function orderCards(q, items, tip) {
    g.next = 0; const root = $('game'), me = g, list = shuffled(items.map((x, i) => [x, i]));
    root.innerHTML = `<div class="question">${esc(q)}</div><p class="drop-tip">${tip || 'Toca nos passos pela ordem certa: do primeiro ao último.'}</p><div class="order-grid net-grid">${list.map(([x, i]) => `<button class="order-card net-card" data-n="${i}"><span class="order-num" aria-hidden="true"></span><span class="net-ico">${x[0]}</span><b>${esc(x[1])}</b></button>`).join('')}</div><div class="net-path" id="netPath" aria-live="polite"></div>`;
    root.querySelectorAll('.order-card').forEach(b => b.onclick = () => {
        if (me.finished || g !== me || b.classList.contains('done')) return;
        if (+b.dataset.n === me.next) {
            b.classList.add('done'); b.querySelector('.order-num').textContent = me.next + 1;
            $('netPath').textContent = (me.next ? $('netPath').textContent + ' → ' : '') + items[me.next][0]; me.next++;
            if (me.next === items.length) finish('A mensagem chegou ao destino! 📨'); else feedback('Certo! E depois?');
        } else feedback('Ainda não é esse passo. Pensa no caminho da mensagem.', true);
    });
}
const NETWORK = [
    { t: 'order', q: 'Segue o caminho: do teu tablet até à Internet.', items: [['📱', 'Tablet'], ['📶', 'Wi-Fi'], ['📡', 'Router'], ['🌐', 'Internet']] },
    { t: 'order', q: 'Agora a viagem completa até ao servidor.', items: [['💻', 'O teu computador'], ['📶', 'Wi-Fi'], ['📡', 'Router'], ['🌐', 'Internet'], ['🖥️', 'Servidor do site']] },
    { t: 'pairs', q: 'Liga cada equipamento da rede à sua função.', p: [['📡 Router', 'Distribui a ligação pela casa ou escola'], ['📶 Wi-Fi', 'Liga sem fios'], ['🖥️ Servidor', 'Guarda sites e ficheiros e responde aos pedidos'], ['🔌 Cabo de rede', 'Liga com fios, de forma estável']] },
    { t: 'seq', qs: [['O que faz o router?', ['Encaminha as mensagens entre os dispositivos e a Internet', 'Imprime documentos', 'Grava vídeos', 'Aumenta o volume'], 0], ['O que é um servidor?', ['Um computador que guarda sites e responde a pedidos', 'Um tipo de teclado', 'Um jogo', 'Um cabo'], 0]] },
    { t: 'order', q: 'Envia um email a um amigo: ordena a viagem.', items: [['✍️', 'Escreves o email'], ['📤', 'Carregas em Enviar'], ['📡', 'O router envia'], ['🖥️', 'Servidor de email'], ['📥', 'O teu amigo recebe']] },
    { t: 'sort', q: 'Ligação com fios ou sem fios?', bins: ['🔌 Com fios', '📶 Sem fios'], items: [['Cabo Ethernet', 0], ['Fibra ótica', 0], ['Cabo de rede', 0], ['Wi-Fi', 1], ['Bluetooth', 1], ['Dados móveis (4G/5G)', 1]] },
    { t: 'seq', qs: [['Qual é a melhor palavra-passe para o Wi-Fi de casa?', ['Uma longa, com letras, números e símbolos', '123456', 'O teu nome', 'wifi'], 0], ['Num Wi-Fi público, o que NÃO deves fazer?', ['Fazer compras ou introduzir palavras-passe', 'Ver o horário do autocarro', 'Ler uma notícia', 'Ver o mapa'], 0]] },
    { t: 'orderText', q: 'O Wi-Fi deixou de funcionar. Ordena o que deves fazer.', items: ['Ver se o Wi-Fi está ligado no dispositivo', 'Aproximar-te do router', 'Reiniciar o router (com um adulto)', 'Pedir ajuda a um adulto ou ao técnico'] },
    { t: 'pairs', q: 'Liga cada sigla ao seu significado.', p: [['IP', 'Endereço de um dispositivo na rede'], ['URL', 'Endereço de uma página web'], ['LAN', 'Rede local (casa ou escola)'], ['Wi-Fi', 'Rede sem fios']] },
    { t: 'order', q: 'Ver um vídeo online: ordena a viagem do pedido.', items: [['👆', 'Clicas em «ver vídeo»'], ['📶', 'Wi-Fi'], ['📡', 'Router'], ['🌐', 'Internet'], ['🖥️', 'Servidor do vídeo'], ['🎬', 'O vídeo chega ao ecrã']] },
    { t: 'seq', qs: [['Qual é a unidade da velocidade da Internet?', ['Mbps (megabits por segundo)', 'Kg', 'Litros', 'Pixels'], 0], ['Porque é que o cabo costuma ser mais estável que o Wi-Fi?', ['Tem menos interferências', 'Porque é mais bonito', 'Porque é mais curto', 'Porque não tem router'], 0], ['O que é uma rede?', ['Dispositivos ligados entre si para partilhar informação', 'Um tipo de cabo', 'Um programa de desenho', 'Um jogo'], 0]] },
    { t: 'sort', q: 'Rede local ou Internet? Separa cada exemplo.', bins: ['🏠 Rede local (casa/escola)', '🌐 Internet (longe)'], items: [['Impressora da escola', 0], ['Computador da sala ao lado', 0], ['Router de casa', 0], ['Servidor de um site no estrangeiro', 1], ['Loja online', 1], ['Rede social', 1]] }
];
function gameNetwork() {
    const d = NETWORK[lvl - 1];
    if (d.t === 'seq') return mcqSeq(d.qs);
    if (d.t === 'pairs') { const [t, p] = dropPairs(d.p); return dropGame(d.q, t, p) }
    if (d.t === 'sort') { const [t, p] = dropSort(d.bins, d.items); return dropGame(d.q, t, p) }
    if (d.t === 'orderText') return orderCards(d.q, d.items.map((x, i) => [i + 1 + '.', x]));
    orderCards(d.q, d.items);
}

/* =====================================================================
   ERGONOMIA — postura, pausas e saúde digital
   ===================================================================== */
function ergoSetup(q, groups) {
    const me = g;
    $('game').innerHTML = `<div class="question">${esc(q)}</div><div class="ergo-box">${groups.map((gr, i) => `<fieldset class="ergo-group" data-g="${i}"><legend>${esc(gr[0])}</legend>${shuffled(gr[1].map((t, k) => [t, k])).map(([t, k]) => `<label class="ergo-opt"><input type="radio" name="eg${i}" value="${k}"><span>${esc(t)}</span></label>`).join('')}</fieldset>`).join('')}</div><div class="ergo-actions"><button class="primary" id="ergoCheck">✔ Verificar</button></div>`;
    $('ergoCheck').onclick = () => {
        if (me.finished || g !== me) return; let bad = 0, empty = 0;
        groups.forEach((gr, i) => {
            const fs = $('game').querySelector(`[data-g="${i}"]`), v = fs.querySelector('input:checked');
            fs.classList.remove('bad', 'ok');
            if (!v) { empty++; return }
            if (+v.value === gr[2]) fs.classList.add('ok'); else { fs.classList.add('bad'); bad++ }
        });
        if (empty) feedback('Escolhe uma opção em todas as regulações.', false, false);
        else if (bad) feedback('Ainda há ' + bad + (bad > 1 ? ' regulações' : ' regulação') + ' para rever. Pensa no conforto do corpo!', true);
        else finish('Posto de trabalho perfeito! O teu corpo agradece. 🪑');
    };
}
const ERGO = [
    { t: 'sort', q: 'Boa ou má postura? Separa cada hábito.', bins: ['👍 Boa prática', '👎 Má prática'], items: [['Costas encostadas à cadeira', 0], ['Pés apoiados no chão', 0], ['Ecrã à altura dos olhos', 0], ['Curvar o pescoço para ver o telemóvel', 1], ['Sentar com as costas curvadas', 1], ['Mochila pesada num só ombro', 1]] },
    { t: 'setup', q: 'Regula o posto de trabalho do computador.', g: [['Onde fica o ecrã?', ['À altura dos olhos', 'Muito abaixo dos olhos', 'Acima da cabeça'], 0], ['A que distância estás do ecrã?', ['Cerca de um braço (50–70 cm)', 'Colado ao ecrã', 'A mais de 2 metros'], 0], ['Onde estão os pés?', ['Apoiados no chão', 'No ar, sem apoio', 'Presos debaixo da cadeira'], 0]] },
    { t: 'seq', qs: [['Como devem estar as costas ao usar o computador?', ['Direitas e apoiadas no encosto', 'Muito curvadas para a frente', 'Deitadas de lado', 'Sem apoio nenhum'], 0], ['Como devem estar os joelhos e os cotovelos?', ['Dobrados cerca de 90°', 'Totalmente esticados', 'Cruzados com força', 'Encostados à mesa com o corpo torcido'], 0]] },
    { t: 'pairs', q: 'Liga cada parte do corpo ao conselho certo.', p: [['👀 Olhos', 'Descansar a cada 20 minutos'], ['🦴 Costas', 'Encostadas ao encosto da cadeira'], ['✋ Pulsos', 'Retos ao escrever'], ['🦶 Pés', 'Apoiados no chão'], ['🦒 Pescoço', 'Direito, sem se curvar']] },
    { t: 'seq', qs: [['Em que consiste a regra 20-20-20?', ['A cada 20 minutos, olhar 20 segundos para algo longe', 'Usar o computador 20 horas', 'Fazer 20 flexões', 'Escrever 20 palavras por minuto'], 0], ['Porque é importante piscar os olhos?', ['Para os manter hidratados e menos cansados', 'Para o ecrã ficar mais brilhante', 'Para escrever mais depressa', 'Não serve para nada'], 0]] },
    { t: 'setup', q: 'Regula o teclado e o rato.', g: [['Como ficam os pulsos ao escrever?', ['Retos, sem dobrar', 'Muito dobrados para cima', 'Muito dobrados para baixo'], 0], ['Onde fica o rato?', ['Perto do teclado, ao alcance', 'Muito longe, com o braço esticado', 'No colo'], 0], ['Como estão os cotovelos?', ['Dobrados a cerca de 90°', 'Esticados', 'Muito levantados'], 0]] },
    { t: 'sort', q: 'Pausas e hábitos saudáveis: bons ou maus?', bins: ['👍 Bom hábito', '👎 Mau hábito'], items: [['Levantar-me e esticar de hora a hora', 0], ['Olhar para longe de vez em quando', 0], ['Beber água', 0], ['Jogar às escuras com brilho no máximo', 1], ['Usar o computador 4 horas sem parar', 1], ['Comer sempre em frente ao ecrã', 1], ['Fazer pausas para andar', 0], ['Ficar sempre na mesma posição', 1]] },
    { t: 'seq', qs: [['Como deve ser a luz da sala quando usas o ecrã?', ['Suave e sem reflexos no ecrã', 'Muito forte a bater no ecrã', 'Completamente às escuras', 'Só a luz de um candeeiro atrás do ecrã'], 0], ['O brilho do ecrã deve estar…', ['Confortável, parecido com a luz da sala', 'Sempre no máximo', 'Sempre no mínimo', 'Não importa'], 0]] },
    { t: 'setup', q: 'Usa o telemóvel e o tablet de forma saudável.', g: [['Como seguras o telemóvel?', ['Levantado, perto da altura dos olhos', 'No colo, a olhar para baixo muito tempo', 'Deitado a olhar para cima no escuro'], 0], ['De quanto em quanto tempo fazes uma pausa?', ['Cerca de uma pausa por hora', 'Nunca', 'Só quando a bateria acaba'], 0], ['Onde usas o tablet?', ['Sentado, com as costas apoiadas', 'Deitado de barriga para baixo durante horas', 'A andar na rua a olhar só para o ecrã'], 0]] },
    { t: 'pairs', q: 'Liga cada sinal do corpo ao que podes fazer.', p: [['😵 Olhos cansados', 'Olhar para longe e piscar'], ['😣 Dor nas costas', 'Rever a cadeira e fazer pausas'], ['🤕 Dor de cabeça', 'Descansar e ajustar a luz'], ['✋ Pulsos doridos', 'Fazer pausa e rever a posição do teclado']] },
    { t: 'seq', qs: [['Quanto pode pesar, no máximo, a mochila?', ['Cerca de 10% do teu peso', 'Metade do teu peso', 'O dobro do teu peso', 'Não há limite'], 0], ['Como deves levar a mochila?', ['Com duas alças, bem ajustada às costas', 'Só num ombro', 'Pendurada numa mão', 'Muito baixa, a bater nas pernas'], 0]] },
    { t: 'sort', q: 'Desafio final: postura, ecrã ou pausas?', bins: ['🪑 Postura', '🖥️ Ecrã e luz', '⏰ Pausas'], items: [['Costas apoiadas', 0], ['Pés no chão', 0], ['Ecrã à altura dos olhos', 1], ['Sem reflexos no ecrã', 1], ['Brilho confortável', 1], ['Regra 20-20-20', 2], ['Levantar e esticar', 2], ['Beber água e descansar', 2]] }
];
function gameErgo() {
    const d = ERGO[lvl - 1];
    if (d.t === 'seq') return mcqSeq(d.qs);
    if (d.t === 'pairs') { const [t, p] = dropPairs(d.p); return dropGame(d.q, t, p) }
    if (d.t === 'sort') { const [t, p] = dropSort(d.bins, d.items); return dropGame(d.q, t, p) }
    ergoSetup(d.q, d.g);
}

/* =====================================================================
   VÍRUS RUSH — plataformas de precisão (estilo Super Meat Boy)
   Salta, desliza nas paredes e foge de vírus e hackers. Morres, voltas logo!
   ===================================================================== */
const VR = { T: 32, W: 25, H: 15, PW: 22, PH: 22, G: .55, JUMP: 10.6, WJX: 5, WJY: 9.6, ACC: .55, MAXV: 3.7, MAXF: 11 };
const VR_LEVELS = [["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S.....^^......^^....E.#", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S...................E.#", "####...####...####...####", "####^^^####^^^####^^^####"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.....................E.#", "#...................#####", "#.......................#", "#...............####....#", "#.......................#", "#..........####.........#", "#.......................#", "#.....####..............#", "#.S......^^^^^^^^^^^^^..#", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......###########.....#", "#.......................#", "#.......................#", "#.S..........o......^^E.#", "#########################", "#########################"], ["#########################", "##########.............##", "##########...........E.##", "##########...############", "##########...############", "##########...############", "##########...############", "##########...############", "##########...############", "##########...############", "##########...############", "#............############", "#.S..........############", "#########################", "#########################"], ["#########################", "#########..............##", "#########............E.##", "#########x...############", "#########....############", "#########....############", "#########...x############", "#########....############", "#########....############", "#########x...############", "#########....############", "#............############", "#.S..........############", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S.......h.......^....E#", "#####..#######...###..###", "#####^^#######^^^###^^###"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.....u.......u.....u...#", "#.S....................E#", "#####...#####...####..###", "#####^^^#####^^^####^^###"], ["#########################", "#.......................#", "#..E....................#", "#######.................#", "#.......................#", "#.........######........#", "#.......................#", "#.................#######", "#...........o...........#", "#.........######........#", "#.S.....................#", "#######.................#", "#......^^^^^^^^^^^^^^^^^#", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#########################", "#.........vv.....vv.....#", "#.......................#", "#.S...^^......^^....^^E.#", "#########################", "#########################"], ["#########################", "#########..............##", "#########..............##", "#########x.....o.....E.##", "#########....####..######", "#########....####^^######", "#########...x############", "#########....############", "#########....############", "#########x...############", "#########....############", "#............############", "#.S..........############", "#########################", "#########################"], ["#########################", "#########..............##", "#########..............##", "#########......h......E##", "#########...x#####..#####", "#########....#####^^#####", "#########x...############", "#########....############", "#########...x############", "#########....############", "#########x...############", "#............############", "#.S..^.......############", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S...................E.#", "########..###...##..#####", "########^^###^^^##^^#####"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#..............#........#", "#..............#...#....#", "#.......#...#..#...#....#", "#.S.....#...#^.#...#..E.#", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S.....^^...^^...^^..E.#", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S..........##.....E...#", "######..###.......#######", "####^^^^^^^^^^^^^^^^^####"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S...................E.#", "########...##..##...#####", "########^^^##^^##^^^#####"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#................#......#", "#..........#.....#......#", "#.......#..#..#..#..#...#", "#.S.....#..#..#..#..#^E.#", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S....^^....^^....^..E.#", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#..................E....#", "#................###....#", "#............##.........#", "#.......##..............#", "#.S.....................#", "######...............####", "####^^^^^^^^^^^^^^^^^####"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S............^......E.#", "#######...###..####...###", "#######^^^###^^####^^^###"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#............#.....#....#", "#............#.....#....#", "#......#..#..#..#..#....#", "#.S....#^.#..#^.#..#^.E.#", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.S.....^^^...^^...^..E.#", "#########################", "#########################"], ["#########################", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#.......................#", "#...................E...#", "#.S..........###..###...#", "######...##..........####", "####^^^^^^^^^^^^^^^^^####"]];
function vrParse(rows) {
    const T = VR.T, lv = { map: rows.map(r => r.split('')), spikes: [], movers: [], start: [0, 0], goal: null };
    lv.map.forEach((row, r) => row.forEach((ch, c) => {
        const x = c * T, y = r * T;
        if (ch === 'S') { lv.start = [x + 5, y + T - VR.PH]; row[c] = '.' }
        else if (ch === 'E') { lv.goal = { x: x + 4, y: y + 4, w: 24, h: 24 }; row[c] = '.' }
        else if (ch === '^') lv.spikes.push({ x: x + 4, y: y + 18, w: 24, h: 14, k: 'u', c, r });
        else if (ch === 'v') lv.spikes.push({ x: x + 4, y, w: 24, h: 14, k: 'd', c, r });
        else if (ch === 'x') lv.spikes.push({ x: x + 3, y: y + 3, w: 26, h: 26, k: 'x', c, r });
        else if (ch === 'o' || ch === 'h' || ch === 'u') { lv.movers.push({ k: ch, x0: x + 16, y0: y + 16, r: ch === 'h' ? 12 : 11 }); row[c] = '.' }
    }));
    return lv;
}
function vrSolid(map, tx, ty) { if (tx < 0 || tx >= VR.W) return true; if (ty < 0 || ty >= VR.H) return false; return map[ty][tx] === '#' }
function vrHit(map, x, y) {
    const T = VR.T, x1 = Math.floor(x / T), x2 = Math.floor((x + VR.PW - 1e-6) / T), y1 = Math.floor(y / T), y2 = Math.floor((y + VR.PH - 1e-6) / T);
    for (let ty = y1; ty <= y2; ty++)for (let tx = x1; tx <= x2; tx++)if (vrSolid(map, tx, ty)) return true;
    return false;
}
function vrInit(lv) { const s = { x: lv.start[0], y: lv.start[1], vx: 0, vy: 0, ground: true, wall: 0, lock: 0, coy: 6, pj: false }; return s }
function vrStep(map, s, inp) {
    const T = VR.T, n = Object.assign({}, s), c = n.lock > 0 ? .3 : 1;
    if (n.lock > 0) n.lock--;
    if (inp.l && !inp.r) n.vx -= VR.ACC * c; else if (inp.r && !inp.l) n.vx += VR.ACC * c; else n.vx *= n.ground ? .55 : .92;
    if (Math.abs(n.vx) < .05) n.vx = 0;
    if (n.lock <= 0) n.vx = Math.max(-VR.MAXV, Math.min(VR.MAXV, n.vx));
    const press = inp.j && !n.pj; n.pj = !!inp.j;
    if (press) {
        if (n.ground || n.coy > 0) { n.vy = -VR.JUMP; n.ground = false; n.coy = 0 }
        else if (n.wall !== 0) { n.vy = -VR.WJY; n.vx = -n.wall * VR.WJX; n.lock = 10; n.wall = 0 }
    }
    n.vy += (n.vy < 0 && !inp.j) ? VR.G * 2.4 : VR.G;
    if (n.wall !== 0 && !n.ground && n.vy > 2) n.vy = 2;
    if (n.vy > VR.MAXF) n.vy = VR.MAXF;
    let nx = n.x + n.vx;
    if (vrHit(map, nx, n.y)) { nx = n.vx > 0 ? Math.floor((nx + VR.PW) / T) * T - VR.PW : (Math.floor(nx / T) + 1) * T; n.vx = 0 }
    n.x = nx;
    let ny = n.y + n.vy;
    if (vrHit(map, n.x, ny)) { ny = n.vy > 0 ? Math.floor((ny + VR.PH) / T) * T - VR.PH : (Math.floor(ny / T) + 1) * T; n.vy = 0 }
    n.y = ny;
    n.ground = n.vy >= 0 && vrHit(map, n.x, n.y + 1);
    if (n.ground) n.coy = 6; else if (n.coy > 0) n.coy--;
    n.wall = 0;
    if (!n.ground) { if (vrHit(map, n.x - 1, n.y)) n.wall = -1; else if (vrHit(map, n.x + 1, n.y)) n.wall = 1 }
    return n;
}
const vrOverlap = (s, r) => s.x < r.x + r.w && s.x + VR.PW > r.x && s.y < r.y + r.h && s.y + VR.PH > r.y;
function vrDead(lv, s) { return s.y > VR.H * VR.T || lv.spikes.some(r => vrOverlap(s, r)) }
function vrMoverInit(m) { return { k: m.k, x: m.x0, y: m.y0, x0: m.x0, y0: m.y0, r: m.r, d: 1, v: m.k === 'h' ? 1.1 : 1.6 } }
function vrMoverStep(map, m) {
    const T = VR.T, A = (m.k === 'u' ? 2 : 4) * T;
    if (m.k === 'u') {
        const ny = m.y + m.d * m.v;
        if (Math.abs(ny - m.y0) > A || vrSolid(map, Math.floor(m.x / T), Math.floor((ny + m.d * m.r) / T))) m.d = -m.d; else m.y = ny;
    } else {
        const nx = m.x + m.d * m.v, ahead = nx + m.d * m.r;
        const blocked = Math.abs(nx - m.x0) > A || vrSolid(map, Math.floor(ahead / T), Math.floor(m.y / T)) || (m.k === 'h' && !vrSolid(map, Math.floor(ahead / T), Math.floor(m.y / T) + 1));
        if (blocked) m.d = -m.d; else m.x = nx;
    }
}
function vrMoverHit(m, s) {
    const cx = Math.max(s.x, Math.min(m.x, s.x + VR.PW)), cy = Math.max(s.y, Math.min(m.y, s.y + VR.PH));
    return Math.hypot(m.x - cx, m.y - cy) < m.r - 1;
}
function gameVirusRush() {
    const lv = vrParse(VR_LEVELS[lvl - 1]), T = VR.T, me = g;
    me.finished = false;
    $('game').innerHTML = `<div class="vr-hud"><span>💀 Mortes: <b id="vrDeaths">0</b></span><span>⏱️ <b id="vrTime">0.0</b> s</span></div>
    <div class="vr-stage"><canvas id="vrCanvas" width="${VR.W * T}" height="${VR.H * T}" tabindex="0" role="img" aria-label="Nível de plataformas: leva o Tiko até ao escudo, fugindo dos vírus e dos hackers"></canvas></div>
    <div class="vr-pad" aria-label="Controlos no ecrã"><button data-k="l" tabindex="-1" aria-label="Esquerda">◀</button><button data-k="r" tabindex="-1" aria-label="Direita">▶</button><button data-k="j" tabindex="-1" aria-label="Saltar">⤒ Saltar</button></div>
    <p class="pixel-note">Setas ou A/D para andar · Espaço, ↑ ou W para saltar · Encosta-te a uma parede e salta para saltar da parede! Se morreres, voltas logo ao início.</p>`;
    const cv = $('vrCanvas'), ctx = cv.getContext('2d'), inp = { l: 0, r: 0, j: 0 };
    let s = vrInit(lv), movers = lv.movers.map(vrMoverInit), parts = [];
    Object.assign(me, { deaths: 0, frames: 0, started: false, won: false, dead: 0 });
    const keyMap = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'j', w: 'j', W: 'j', ' ': 'j' };
    window._dzKey = (e, down) => { const k = keyMap[e.key]; if (k) { inp[k] = down ? 1 : 0; e.preventDefault() } else if (e.key === 'ArrowDown') e.preventDefault() };
    $('game').querySelectorAll('[data-k]').forEach(b => {
        const set = v => { inp[b.dataset.k] = v };
        b.addEventListener('pointerdown', e => { e.preventDefault(); set(1) });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => set(0)));
    });
    const die = () => {
        me.deaths++; $('vrDeaths').textContent = me.deaths; me.dead = 14;
        for (let i = 0; i < 16; i++) parts.push({ x: s.x + 11, y: s.y + 11, vx: (Math.random() - .5) * 8, vy: -Math.random() * 6, life: 22 + Math.random() * 10 });
    };
    const respawn = () => { s = vrInit(lv); movers = lv.movers.map(vrMoverInit) };
    const tick = () => {
        parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .4; p.life-- }); parts = parts.filter(p => p.life > 0);
        if (me.won) return;
        if (me.dead > 0) { me.dead--; if (!me.dead) respawn(); return }
        if (!me.started && (inp.l || inp.r || inp.j)) me.started = true;
        if (me.started) { me.frames++; if (me.frames % 6 === 0) $('vrTime').textContent = (me.frames / 60).toFixed(1) }
        s = vrStep(lv.map, s, inp); movers.forEach(m => vrMoverStep(lv.map, m));
        if (vrDead(lv, s) || movers.some(m => vrMoverHit(m, s))) { die(); return }
        if (lv.goal && vrOverlap(s, lv.goal)) {
            me.won = true; window._dzKey = null;
            finish('Ficheiro protegido em ' + (me.frames / 60).toFixed(1) + ' s e ' + me.deaths + (me.deaths === 1 ? ' morte' : ' mortes') + '! 🛡️');
        }
    };
    const draw = () => {
        const W = cv.width, H = cv.height; const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#101a3a'); gr.addColorStop(1, '#1c2b5e'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#ffffff0d'; ctx.lineWidth = 1; for (let x = 0; x <= W; x += T) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() } for (let y = 0; y <= H; y += T) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
        lv.map.forEach((row, r) => row.forEach((ch, c) => { if (ch === '#') { ctx.fillStyle = '#3a3f7a'; ctx.fillRect(c * T, r * T, T, T); ctx.fillStyle = '#5560b8'; ctx.fillRect(c * T, r * T, T, 4); ctx.strokeStyle = '#262a55'; ctx.strokeRect(c * T + .5, r * T + .5, T - 1, T - 1) } }));
        lv.spikes.forEach(k => {
            if (k.k === 'x') { ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ff3b5c55'; ctx.fillRect(k.x, k.y, k.w, k.h); ctx.fillText('🦠', k.x + 13, k.y + 14); return }
            ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); const up = k.k === 'u', y0 = up ? k.y + k.h : k.y, y1 = up ? k.y : k.y + k.h;
            for (let i = 0; i < 3; i++) { const bx = k.x + i * 8; ctx.moveTo(bx, y0); ctx.lineTo(bx + 4, y1); ctx.lineTo(bx + 8, y0) } ctx.fill();
        });
        if (lv.goal) { const t = Date.now() / 300; ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#7df9ff33'; ctx.beginPath(); ctx.arc(lv.goal.x + 12, lv.goal.y + 12, 18 + Math.sin(t) * 2, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText('🛡️', lv.goal.x + 12, lv.goal.y + 13) }
        ctx.font = '24px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        movers.forEach(m => ctx.fillText(m.k === 'h' ? '🥷' : m.k === 'u' ? '👾' : '🦠', m.x, m.y + 1));
        if (me.dead === 0 || me.won) {
            ctx.fillStyle = '#1769d2'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(s.x, s.y, VR.PW, VR.PH, 5) : ctx.rect(s.x, s.y, VR.PW, VR.PH); ctx.fill();
            ctx.fillStyle = '#9be72e'; ctx.fillRect(s.x + 8, s.y - 4, 6, 4);
            ctx.fillStyle = '#7df9ff'; const ex = s.vx < -.5 ? -2 : s.vx > .5 ? 2 : 0; ctx.fillRect(s.x + 4 + ex, s.y + 6, 4, 6); ctx.fillRect(s.x + 14 + ex, s.y + 6, 4, 6);
        }
        parts.forEach(p => { ctx.fillStyle = p.life % 2 ? '#1769d2' : '#7df9ff'; ctx.fillRect(p.x, p.y, 5, 5) });
    };
    let last = performance.now(), acc = 0;
    const loop = t => {
        if (g !== me) return;
        acc += Math.min(60, t - last); last = t;
        while (acc >= 1000 / 60) { tick(); acc -= 1000 / 60 }
        draw(); me.raf = requestAnimationFrame(loop);
    };
    me.raf = requestAnimationFrame(loop);
}

/* =====================================================================
   JOGOS DE ROBÔS — Invasão dos Bots · Cavaleiro das Cavernas ·
   Programa o Golo · Quem Quer Ser Milionário
   ===================================================================== */
let rbAC = null;
function rbTone(f, d = .07, type = 'triangle', vol = .04) {
    try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        rbAC = rbAC || new AC(); const o = rbAC.createOscillator(), v = rbAC.createGain();
        o.type = type; o.frequency.value = f; o.connect(v); v.connect(rbAC.destination);
        v.gain.setValueAtTime(vol, rbAC.currentTime); v.gain.exponentialRampToValueAtTime(.0001, rbAC.currentTime + d);
        o.start(); o.stop(rbAC.currentTime + d);
    } catch { }
}
const rbNorm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const rbRound = (ctx, x, y, w, h, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h) };
const rbReduced = () => document.body.classList.contains('reduce-motion');
const rbRand = (a, b) => a + Math.random() * (b - a);

/* ---------------------------------------------------------------------
   1) INVASÃO DOS BOTS — escrever depressa (estilo ZType)
   --------------------------------------------------------------------- */
const IZ = { W: 800, H: 440, LINE: 350 };
const IZ_WORDS = {
    a: ['rato', 'tecla', 'pixel', 'rede', 'wifi', 'dados', 'nuvem', 'link', 'chat', 'site', 'byte', 'bit', 'web', 'email', 'login', 'senha', 'pasta', 'som', 'jogo', 'ecrã', 'menu', 'app', 'nome', 'foto', 'robô', 'ícone'],
    b: ['teclado', 'monitor', 'router', 'ficheiro', 'internet', 'browser', 'pesquisa', 'imagem', 'pendrive', 'software', 'backup', 'download', 'upload', 'tablet', 'scanner', 'memória', 'código', 'vírus', 'portátil', 'colunas', 'webcam', 'emoji', 'tomada', 'cursor', 'janela'],
    c: ['computador', 'processador', 'navegador', 'servidor', 'algoritmo', 'impressora', 'armazenamento', 'segurança', 'programação', 'aplicação', 'ciberespaço', 'hiperligação', 'multimédia', 'antivírus', 'fotografia', 'microfone', 'dispositivo', 'plataforma', 'transferência', 'cibersegurança', 'inteligência', 'atualização']
};
// [bots a destruir, velocidade (px/frame), intervalo entre bots (frames), grupos de palavras, chefe (0/1/2 palavras)]
const IZ_LV = [[6, .34, 190, 'a', 0], [7, .38, 175, 'a', 0], [8, .42, 165, 'a', 0], [8, .44, 160, 'ab', 0], [9, .48, 150, 'ab', 0], [8, .46, 160, 'ab', 1],
[10, .52, 150, 'b', 0], [10, .55, 140, 'b', 0], [11, .57, 135, 'bc', 0], [12, .60, 130, 'bc', 0], [12, .63, 125, 'bc', 0], [11, .56, 140, 'bc', 2],
[12, .60, 130, 'bc', 0], [13, .64, 125, 'bc', 0], [13, .67, 120, 'bc', 0], [14, .70, 118, 'bc', 0], [14, .72, 115, 'bc', 0], [12, .66, 125, 'bc', 1],
[15, .74, 112, 'bc', 0], [15, .76, 110, 'c', 0], [16, .78, 108, 'c', 0], [16, .80, 105, 'c', 0], [16, .82, 102, 'c', 0], [14, .70, 120, 'c', 3]];

function gameInvasao() {
    stopRunner();
    const [goal, speed, gap, tiers, bossN] = IZ_LV[lvl - 1], { W, H, LINE } = IZ;
    const S = g = { started: false, over: false, paused: false, bots: [], lock: null, spawned: 0, kills: 0, shields: 3, keys: 0, hits: 0, t: 0, next: 40, parts: [], beams: [], flash: 0, raf: 0, last: 0, finished: false };
    const sprite = new Image(); sprite.src = 'TIKO_TECO.png';
    const stars = Array.from({ length: 60 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 1.8 + .4 }));
    $('game').innerHTML = `<div class="vr-hud"><span>🛡️ <b id="izShield">❤️❤️❤️</b></span><span>🤖 <b id="izKills">0/${goal}</b></span><span>🎯 <b id="izAcc">100%</b></span></div>
    <div class="vr-stage rb-stage"><canvas id="izCanvas" width="${W}" height="${H}" role="img" aria-label="Invasão dos Bots: bots com palavras descem do espaço. Escreve as palavras para os destruir."></canvas>
    <div class="rb-overlay" id="izStart"><div class="rb-art" aria-hidden="true">🛸 🤖 👾</div><h3>Invasão dos Bots!</h3><p>Os bots descem com palavras TIC. Escreve a palavra de um bot, letra a letra, para o destruir antes que chegue à linha de defesa!</p><button id="izPlay" class="runner-play">▶ PLAY</button><small>Podes escrever sem acentos: «ecra» vale para «ecrã».</small></div></div>
    <div class="iz-input"><label for="izInput">⌨️ Escreve aqui:</label><input id="izInput" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="text" aria-label="Escreve as letras das palavras dos bots" disabled></div>
    <p class="pixel-note">Escreve a primeira letra para apontares a um bot e continua até ao fim da palavra. Esc = largar o bot. ${bossN ? '👑 Cuidado: vem aí um chefe!' : ''}</p>
    <p id="izMsg" class="rb-msg" role="status">Carrega em PLAY quando estiveres pronto.</p>
    <div class="runner-controls"><button id="izPause" disabled>Ⅱ PAUSA</button><button id="izRestart">↻ RECOMEÇAR</button></div>`;
    const cv = $('izCanvas'), ctx = cv.getContext('2d'), inp = $('izInput'), msg = t => { $('izMsg').textContent = t };
    const hud = () => { $('izShield').textContent = S.shields > 0 ? '❤️'.repeat(S.shields) : '💔'; $('izKills').textContent = S.kills + '/' + goal; $('izAcc').textContent = (S.keys ? Math.round(S.hits / S.keys * 100) : 100) + '%' };
    const pool = tiers.split('').flatMap(k => IZ_WORDS[k]);
    function pickWord(from) {
        const used = S.bots.map(b => rbNorm(b.word[0])), live = S.bots.map(b => b.word);
        const ok = from.filter(w => !live.includes(w) && !used.includes(rbNorm(w[0])));
        return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
    }
    function spawn() {
        const last = S.spawned === goal - 1 && bossN > 0, w = pickWord(last ? IZ_WORDS.c : pool); if (!w) return false;
        let x = 0; for (let k = 0; k < 8; k++) { x = rbRand(90, W - 90); if (S.bots.every(b => Math.abs(b.x - x) > 120 || b.y > 130)) break }
        const b = { x, y: -30, word: w, typed: 0, emoji: last ? '👾' : ['🤖', '👾', '🛸'][Math.floor(Math.random() * 3)], boss: last, words: last && bossN > 1 ? [w] : null, ph: Math.random() * 6 };
        S.bots.push(b); S.spawned++; return true;
    }
    function boom(b, c) { for (let i = 0; i < 18; i++) S.parts.push({ x: b.x, y: b.y, vx: rbRand(-3.5, 3.5), vy: rbRand(-3.5, 3.5), life: rbRand(20, 40), c: i % 2 ? c : '#fff' }) }
    function kill(b) {
        if (b.boss && b.words && b.words.length < bossN) {
            const w = pickWord(IZ_WORDS.c.filter(x => x !== b.word)) || IZ_WORDS.c[0]; b.words.push(w); b.word = w; b.typed = 0; S.lock = b; boom(b, '#ffd84a'); rbTone(300, .15, 'square'); msg('O chefe tem outra palavra! Continua! 👑'); return;
        }
        boom(b, '#7df9ff'); rbTone(b.boss ? 220 : 740, .14, 'square'); S.kills++; S.bots = S.bots.filter(x => x !== b); if (S.lock === b) S.lock = null; hud();
        msg(b.boss ? '💥 Chefe derrotado!' : '💥 Bot destruído!');
    }
    function typeChar(ch) {
        if (!S.started || S.over || S.paused) return;
        const c = rbNorm(ch); if (!/^[a-z]$/.test(c)) return;
        S.keys++;
        let b = S.lock;
        if (!b) {
            b = S.bots.filter(x => x.typed === 0 && rbNorm(x.word[0]) === c).sort((a, z) => z.y - a.y)[0];
            if (!b) { rbTone(200, .05, 'sawtooth', .02); hud(); return }
            S.lock = b;
        }
        if (rbNorm(b.word[b.typed]) === c) {
            S.hits++; b.typed++; S.beams.push({ x: b.x, y: b.y, life: 8 }); rbTone(480 + b.typed * 45, .05);
            if (b.typed >= b.word.length) kill(b);
        } else {
            mistakes++; S.flash = 8; rbTone(150, .12, 'sawtooth'); msg('Letra errada! A palavra é «' + b.word + '». Carrega Esc para largar este bot.');
        }
        hud();
    }
    inp.addEventListener('input', () => { for (const ch of inp.value) typeChar(ch); inp.value = '' });
    inp.addEventListener('keydown', e => { if ((e.key === 'Escape' || e.key === 'Backspace') && S.lock) { S.lock.typed = 0; S.lock = null; msg('Bot largado. Escolhe outro! 🎯'); e.preventDefault() } });
    cv.addEventListener('pointerdown', () => { if (S.started) inp.focus({ preventScroll: true }) });
    function hurt(b) {
        S.shields -= b.boss ? 2 : 1; S.bots = S.bots.filter(x => x !== b); if (S.lock === b) S.lock = null; S.flash = 14; rbTone(120, .25, 'sawtooth', .06); boom(b, '#ff5578');
        S.shields = Math.max(0, S.shields); hud();
        if (S.shields <= 0) { end(false); return }
        msg('Ai! Um bot passou a defesa. 🛡️');
    }
    function end(won) {
        S.over = true; cancelAnimationFrame(S.raf); inp.disabled = true; $('izPause').disabled = true; draw();
        if (won) {
            const acc = S.keys ? Math.round(S.hits / S.keys * 100) : 100;
            p.words = (p.words || 0) + S.kills; rbTone(880, .12); setTimeout(() => rbTone(1175, .2), 130);
            msg('🏆 Invasão travada! Precisão: ' + acc + '%');
            finish(`Invasão travada! 🎯 ${acc}% de precisão e ${S.kills} bots destruídos.`);
        } else {
            msg('💥 Os bots passaram a defesa. Não faz mal, tenta outra vez!');
            $('izMsg').insertAdjacentHTML('beforeend', ' <button id="izTry" class="primary">Tentar novamente</button>'); $('izTry').onclick = gameInvasao; $('izTry').focus();
        }
    }
    function update(dt) {
        S.t += dt;
        if (S.spawned < goal && S.t >= S.next) { if (spawn()) S.next = S.t + gap * rbRand(.8, 1.2) }
        S.bots.forEach(b => { b.y += speed * dt * (b.boss ? .75 : 1); b.x += Math.sin(S.t / 40 + b.ph) * .25 * dt; b.x = Math.max(70, Math.min(W - 70, b.x)) });
        for (const b of S.bots.slice()) if (b.y >= LINE) { hurt(b); if (S.over) return }
        S.parts.forEach(q => { q.x += q.vx; q.y += q.vy; q.life-- }); S.parts = S.parts.filter(q => q.life > 0);
        S.beams.forEach(q => q.life--); S.beams = S.beams.filter(q => q.life > 0);
        if (S.flash > 0) S.flash--;
        if (S.spawned >= goal && !S.bots.length) end(true);
    }
    function draw() {
        const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#070d24'); gr.addColorStop(1, '#17286a'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        stars.forEach(s => { if (!rbReduced() && S.started && !S.paused) { s.y += s.s * .25; if (s.y > H) { s.y = 0; s.x = Math.random() * W } } ctx.fillStyle = 'rgba(255,255,255,' + (.3 + s.s / 3) + ')'; ctx.fillRect(s.x, s.y, s.s, s.s) });
        ctx.strokeStyle = S.flash ? '#ff5578' : '#5ce4ef88'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(0, LINE + 8); ctx.lineTo(W, LINE + 8); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = 'bold 12px Arial'; ctx.fillStyle = '#5ce4ef'; ctx.textAlign = 'left'; ctx.fillText('LINHA DE DEFESA', 10, LINE + 24);
        const sx = W / 2, sy = H - 8;
        if (sprite.complete && sprite.naturalWidth) ctx.drawImage(sprite, sx - 26, sy - 78, 52, 78); else { ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.fillText('🤖', sx, sy - 10) }
        S.beams.forEach(q => { ctx.strokeStyle = 'rgba(125,249,255,' + (q.life / 8) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, sy - 70); ctx.lineTo(q.x, q.y); ctx.stroke() });
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        S.bots.forEach(b => {
            ctx.font = (b.boss ? 58 : 38) + 'px serif'; ctx.fillStyle = '#fff'; ctx.fillText(b.emoji, b.x, b.y);
            if (b.boss) { ctx.font = '22px serif'; ctx.fillText('👑', b.x, b.y - 36) }
            if (S.lock === b) { ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(b.x, b.y, b.boss ? 40 : 28, 0, 7); ctx.stroke() }
            ctx.font = 'bold 19px "Courier New",monospace';
            const txt = b.word.toUpperCase(), w = ctx.measureText(txt).width, ly = b.y + (b.boss ? 46 : 34);
            ctx.fillStyle = S.lock === b ? '#2b3a8f' : '#0c1636cc'; rbRound(ctx, b.x - w / 2 - 8, ly - 13, w + 16, 26, 8); ctx.fill();
            ctx.strokeStyle = b.boss ? '#ffd84a' : '#5ce4ef'; ctx.lineWidth = 2; ctx.stroke();
            ctx.textAlign = 'left'; const x0 = b.x - w / 2, tw = ctx.measureText(txt.slice(0, b.typed)).width;
            ctx.fillStyle = '#7df9ff'; ctx.fillText(txt.slice(0, b.typed), x0, ly + 1); ctx.fillStyle = '#fff'; ctx.fillText(txt.slice(b.typed), x0 + tw, ly + 1); ctx.textAlign = 'center';
        });
        S.parts.forEach(q => { ctx.globalAlpha = Math.max(0, q.life / 30); ctx.fillStyle = q.c; ctx.fillRect(q.x, q.y, 4, 4) }); ctx.globalAlpha = 1;
        ctx.textBaseline = 'alphabetic';
    }
    function loop(ts) {
        if (g !== S || S.over || S.paused || !S.started) return;
        if (!S.last) S.last = ts; const dt = Math.min((ts - S.last) / 16.67, 2); S.last = ts;
        update(dt); if (g !== S || S.over) return; draw(); S.raf = requestAnimationFrame(loop);
    }
    $('izPlay').onclick = () => { S.started = true; $('izStart').classList.add('hidden'); inp.disabled = false; $('izPause').disabled = false; inp.focus({ preventScroll: true }); msg('Escreve a primeira letra de um bot! ⌨️'); S.last = 0; S.raf = requestAnimationFrame(loop) };
    $('izPause').onclick = () => {
        if (!S.started || S.over) return; S.paused = !S.paused; $('izPause').textContent = S.paused ? '▶ CONTINUAR' : 'Ⅱ PAUSA';
        if (S.paused) { cancelAnimationFrame(S.raf); msg('Jogo em pausa.') } else { S.last = 0; S.raf = requestAnimationFrame(loop); inp.focus({ preventScroll: true }) }
    };
    $('izRestart').onclick = gameInvasao;
    S.hintFn = () => { const b = S.lock || S.bots.slice().sort((a, z) => z.y - a.y)[0]; const t = b ? 'O bot mais perto tem a palavra «' + b.word + '». Escreve-a letra a letra!' : 'Carrega em PLAY e escreve a primeira letra de um bot.'; feedback('💡 ' + t, false); msg(t) };
    draw(); hud();
}

/* ===== núcleo do jogo «Programa o Golo» (lógica pura, sem DOM) ===== */
const GL_DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], GL_ARROW = ['▶', '▼', '◀', '▲'];
const glBlocked = (L, x, y) => x < 0 || y < 0 || x >= L.w || y >= L.h || L.obs.some(o => o[0] === x && o[1] === y);
const glInit = L => ({ x: L.robot[0], y: L.robot[1], d: L.robot[2], bx: L.ball[0], by: L.ball[1] });
function glAct(L, s, c, out) {
    const [dx, dy] = GL_DIR[s.d], ax = s.x + dx, ay = s.y + dy;
    const ev = (t, m) => { if (out) out.push({ t, x: s.x, y: s.y, d: s.d, bx: s.bx, by: s.by, m: m || '' }) };
    const atGoal = () => s.bx === L.goal[0] && s.by === L.goal[1];
    if (c === 'l') { s.d = (s.d + 3) % 4; ev('turn'); return 'ok' }
    if (c === 'r') { s.d = (s.d + 1) % 4; ev('turn'); return 'ok' }
    if (c === 'f') {
        if (glBlocked(L, ax, ay)) { ev('bump', 'Bateste num obstáculo!'); return 'bump' }
        if (ax === s.bx && ay === s.by) {
            const nx = ax + dx, ny = ay + dy;
            if (glBlocked(L, nx, ny)) { ev('bump', 'A bola ficou encravada!'); return 'bump' }
            s.bx = nx; s.by = ny;
        }
        s.x = ax; s.y = ay; ev('move');
        return atGoal() ? 'goal' : 'ok';
    }
    if (c === 'k') {
        if (ax !== s.bx || ay !== s.by) { ev('miss', 'Não há bola mesmo à frente do robô.'); return 'ok' }
        let moved = 0;
        while (!glBlocked(L, s.bx + dx, s.by + dy)) { s.bx += dx; s.by += dy; moved++; ev('roll'); if (atGoal()) return 'goal' }
        if (!moved) ev('miss', 'A bola não se pode mover nessa direção.'); else ev('kick');
        return 'ok';
    }
    return 'ok';
}
function glRun(L, prog) {
    const s = glInit(L), out = [], cap = 500; let n = 0, res = 'end';
    const blockedAhead = () => glBlocked(L, s.x + GL_DIR[s.d][0], s.y + GL_DIR[s.d][1]);
    const exec = nodes => {
        for (const b of nodes) {
            if (b.t === 'rep') { for (let i = 0; i < b.n; i++) if (!exec(b.b)) return false }
            else if (b.t === 'until') { let guard = 0; while (!blockedAhead()) { if (++guard > 80) { res = 'limit'; return false } if (!exec(b.b)) return false } }
            else {
                if (++n > cap) { res = 'limit'; return false }
                const r = glAct(L, s, b.t, out);
                if (r === 'bump') { res = 'bump'; return false }
                if (r === 'goal') { res = 'goal'; return false }
            }
        }
        return true;
    };
    exec(prog);
    return { out, res, s };
}
const glCount = nodes => nodes.reduce((a, b) => a + 1 + (b.b ? glCount(b.b) : 0), 0);


/* ---------------------------------------------------------------------
   3) PROGRAMA O GOLO — programar um robô futebolista com blocos
   --------------------------------------------------------------------- */
const GL_LEVELS = [
    { w: 5, h: 3, robot: [0, 1, 0], ball: [2, 1], goal: [4, 1], obs: [], limit: 6, tip: 'Anda até ficares mesmo atrás da bola e usa ⚽ Chutar: a bola rola até bater em algo ou entrar na baliza.' },
    { w: 5, h: 4, robot: [0, 0, 0], ball: [2, 2], goal: [4, 2], obs: [], limit: 8, tip: 'Usa as curvas: ↷ vira à direita e ↶ à esquerda. Pensa no caminho antes de começares!' },
    { w: 6, h: 5, robot: [0, 4, 0], ball: [3, 2], goal: [3, 0], obs: [[1, 4], [2, 4]], limit: 10, tip: 'Há defesas (🚧) no caminho. Rodeia-as e põe-te debaixo da bola a olhar para cima.' },
    { w: 8, h: 3, robot: [0, 1, 0], ball: [6, 1], goal: [7, 1], obs: [], limit: 4, tip: 'Os blocos são poucos! Usa 🔁 Repetir para repetir o mesmo passo várias vezes.' },
    { w: 8, h: 5, robot: [0, 0, 0], ball: [6, 3], goal: [6, 4], obs: [], limit: 7, tip: 'Combina dois ciclos 🔁: um para andar na horizontal e outro na vertical.' },
    { w: 8, h: 5, robot: [0, 4, 0], ball: [5, 1], goal: [7, 1], obs: [[2, 4], [2, 3], [2, 2]], limit: 8, tip: 'Há defesas no meio. Sobe primeiro, anda pela linha de cima e chuta de lá.' },
    { w: 9, h: 3, robot: [0, 1, 0], ball: [4, 1], goal: [8, 1], obs: [], limit: 3, tip: 'Experimenta 🔄 Repetir até haver obstáculo: o robô anda até bater numa parede ou defesa (ou até a bola entrar na baliza).' },
    { w: 9, h: 5, robot: [0, 0, 0], ball: [4, 4], goal: [8, 4], obs: [], limit: 6, tip: 'Desce até ao fundo com 🔄, vira para a baliza e empurra a bola.' },
    { w: 9, h: 5, robot: [0, 2, 0], ball: [8, 3], goal: [8, 0], obs: [[4, 2], [4, 1], [4, 3]], limit: 8, tip: 'Contorna as defesas pela linha de baixo e chuta a bola para cima.' },
    { w: 9, h: 6, robot: [0, 3, 0], ball: [2, 1], goal: [8, 5], obs: [], limit: 14, tip: 'Precisas de dois chutes: primeiro manda a bola até à parede, depois muda de posição e chuta outra vez.' },
    { w: 9, h: 6, robot: [4, 0, 0], ball: [5, 4], goal: [8, 5], obs: [[4, 2], [4, 4], [0, 5]], limit: 14, tip: 'Dois chutes outra vez! Usa os ciclos para poupar blocos.' },
    { w: 9, h: 6, robot: [2, 0, 0], ball: [4, 1], goal: [8, 5], obs: [[0, 3], [2, 1], [3, 4], [6, 1]], limit: 15, tip: 'Último desafio: poucos blocos e dois chutes. Planeia o caminho com calma!' },
    { "w": 9, "h": 6, "robot": [2, 2, 0], "ball": [4, 3], "goal": [6, 5], "obs": [[3, 4], [0, 0], [5, 2], [2, 1], [3, 1], [2, 4]], "limit": 16, "tip": "Há defesas a fechar caminhos. Procura o corredor livre e planeia os dois chutes." },
    { "w": 9, "h": 6, "robot": [7, 1, 0], "ball": [6, 2], "goal": [8, 5], "obs": [[1, 2], [1, 5], [4, 2], [5, 4], [8, 4]], "limit": 17, "tip": "Primeiro leva a bola a um sítio seguro; só depois a atires para a baliza." },
    { "w": 9, "h": 6, "robot": [0, 4, 0], "ball": [5, 4], "goal": [8, 5], "obs": [[4, 1], [4, 4], [8, 4], [2, 5]], "limit": 19, "tip": "Usa 🔁 e 🔄 para poupar blocos — o limite é apertado!" },
    { "w": 9, "h": 6, "robot": [7, 5, 0], "ball": [5, 4], "goal": [8, 5], "obs": [[2, 5], [4, 4], [0, 3], [7, 3]], "limit": 20, "tip": "Pensa de trás para a frente: de onde tens de chutar para a bola entrar na baliza?" },
    { "w": 10, "h": 6, "robot": [1, 5, 0], "ball": [7, 2], "goal": [9, 0], "obs": [[3, 4], [8, 0], [7, 3], [8, 4], [0, 4], [8, 3]], "limit": 18, "tip": "Há defesas a fechar caminhos. Procura o corredor livre e planeia os dois chutes." },
    { "w": 10, "h": 6, "robot": [0, 5, 0], "ball": [4, 1], "goal": [9, 5], "obs": [[3, 4], [1, 4], [2, 2], [2, 1], [7, 1]], "limit": 20, "tip": "Primeiro leva a bola a um sítio seguro; só depois a atires para a baliza." },
    { "w": 10, "h": 6, "robot": [0, 2, 0], "ball": [5, 4], "goal": [9, 2], "obs": [[4, 3], [5, 1], [6, 3], [1, 3], [7, 4], [9, 0]], "limit": 21, "tip": "Usa 🔁 e 🔄 para poupar blocos — o limite é apertado!" },
    { "w": 10, "h": 6, "robot": [5, 3, 0], "ball": [4, 3], "goal": [9, 1], "obs": [[3, 3], [5, 1], [4, 5], [6, 2], [0, 3], [5, 5]], "limit": 22, "tip": "Pensa de trás para a frente: de onde tens de chutar para a bola entrar na baliza?" },
    { "w": 10, "h": 7, "robot": [8, 5, 0], "ball": [3, 3], "goal": [9, 6], "obs": [[5, 4], [2, 5], [4, 3], [2, 4], [7, 4]], "limit": 19, "tip": "Há defesas a fechar caminhos. Procura o corredor livre e planeia os dois chutes." },
    { "w": 10, "h": 7, "robot": [7, 2, 0], "ball": [6, 4], "goal": [9, 6], "obs": [[0, 5], [5, 6], [6, 3], [3, 1], [5, 2], [8, 3], [1, 6]], "limit": 22, "tip": "Primeiro leva a bola a um sítio seguro; só depois a atires para a baliza." },
    { "w": 10, "h": 7, "robot": [4, 4, 0], "ball": [6, 1], "goal": [9, 6], "obs": [[2, 0], [6, 3], [8, 1], [7, 3], [0, 5], [3, 3]], "limit": 26, "tip": "Usa 🔁 e 🔄 para poupar blocos — o limite é apertado!" },
    { "w": 10, "h": 7, "robot": [5, 6, 0], "ball": [1, 3], "goal": [7, 6], "obs": [[4, 2], [1, 2], [3, 3], [9, 5], [0, 5], [3, 4], [7, 4]], "limit": 29, "tip": "Pensa de trás para a frente: de onde tens de chutar para a bola entrar na baliza?" }
];
const GL_LABEL = { f: '⬆️ Andar', l: '↶ Virar à esquerda', r: '↷ Virar à direita', k: '⚽ Chutar' };

function gameGolo() {
    stopRunner();
    const L = GL_LEVELS[lvl - 1], S = g = { prog: [], target: [], running: false, finished: false, timer: 0 };
    const allow = ['f', 'l', 'r', 'k'].concat(lvl >= 4 ? ['rep'] : [], lvl >= 7 ? ['until'] : []);
    $('game').innerHTML = `<div class="gl-wrap">
    <p class="gl-goal">🎯 <b>Missão:</b> leva a bola ⚽ até à baliza 🥅 programando o robô 🤖 com blocos. <span>${esc(L.tip)}</span></p>
    <div class="gl-main"><div><div class="gl-pitch" id="glPitch" style="--gw:${L.w}" role="img" aria-label="Campo de futebol com ${L.w} colunas e ${L.h} linhas"></div><p class="gl-legend">🤖 robô · ⚽ bola · 🥅 baliza · 🚧 defesa (obstáculo)</p></div>
    <div class="gl-code"><div class="gl-lim">Blocos usados: <b id="glCnt">0</b> / ${L.limit}</div>
    <div class="gl-pal" id="glPal" role="group" aria-label="Blocos disponíveis">${allow.map(t => t === 'rep' ? '<button data-add="rep">🔁 Repetir</button>' : t === 'until' ? '<button data-add="until">🔄 Repetir até haver obstáculo</button>' : `<button data-add="${t}">${GL_LABEL[t]}</button>`).join('')}<button data-out="1" id="glOut" class="hidden">⤴ Sair do ciclo</button></div>
    <div class="gl-where" id="glWhere"></div><div class="gl-prog" id="glProg" aria-label="O teu programa"></div>
    <div class="gl-actions"><button class="primary" id="glRun">▶ Executar</button><button id="glReset">↻ Repor campo</button><button id="glClear">🗑️ Limpar blocos</button></div></div></div>
    <p id="glMsg" class="rb-msg" role="status">Junta blocos e carrega em Executar.</p></div>`;
    const msg = t => { $('glMsg').textContent = t };
    const node = path => { let list = S.prog, n = null; for (const i of path) { n = list[i]; list = n.b } return n };
    const listOf = path => path.length ? node(path).b : S.prog;
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    const keyOf = path => path.join('.');
    const pathOf = key => key === '' ? [] : key.split('.').map(Number);
    function drawPitch(st) {
        let h = '';
        for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
            const rob = st.x === x && st.y === y, ball = st.bx === x && st.by === y, goal = L.goal[0] === x && L.goal[1] === y, obs = L.obs.some(o => o[0] === x && o[1] === y);
            h += `<div class="gl-cell ${(x + y) % 2 ? 'alt' : ''} ${goal ? 'goal' : ''}">${obs ? '<span class="gl-obs">🚧</span>' : ''}${goal && !ball ? '<span class="gl-gl">🥅</span>' : ''}${ball ? '<span class="gl-ball">⚽</span>' : ''}${rob ? `<span class="gl-bot">🤖<i>${GL_ARROW[st.d]}</i></span>` : ''}</div>`;
        }
        $('glPitch').innerHTML = h;
    }
    function blocksHTML(nodes, path) {
        return nodes.map((b, i) => {
            const p = path.concat(i), key = keyOf(p);
            if (b.t === 'rep' || b.t === 'until') {
                const act = same(S.target, p);
                return `<div class="gl-b gl-c ${act ? 'active' : ''}"><div class="gl-bh"><button class="gl-sel" data-sel="${key}" aria-pressed="${act}" aria-label="Escolher este ciclo para pôr blocos lá dentro">${b.t === 'rep' ? '🔁 Repetir' : '🔄 Repetir até haver obstáculo'}</button>${b.t === 'rep' ? `<span class="gl-ctl"><button data-dn="${key}" aria-label="Menos vezes">−</button><b>${b.n}×</b><button data-up="${key}" aria-label="Mais vezes">+</button></span>` : ''}<button class="gl-x" data-del="${key}" aria-label="Apagar bloco">✕</button></div><div class="gl-body">${blocksHTML(b.b, p) || '<em>(vazio)</em>'}</div></div>`;
            }
            return `<div class="gl-b">${GL_LABEL[b.t]}<button class="gl-x" data-del="${key}" aria-label="Apagar bloco">✕</button></div>`;
        }).join('');
    }
    function render() {
        $('glProg').innerHTML = blocksHTML(S.prog, []) || '<em>O teu programa está vazio.</em>';
        const n = glCount(S.prog); $('glCnt').textContent = n; $('glCnt').parentElement.classList.toggle('over', n >= L.limit);
        $('glOut').classList.toggle('hidden', !S.target.length);
        $('glWhere').textContent = S.target.length ? '➕ Os novos blocos entram dentro do ciclo escolhido.' : '➕ Os novos blocos entram no fim do programa.';
    }
    function busy(v) { S.running = v; $('game').querySelectorAll('.gl-code button').forEach(b => { if (b.id !== 'glReset') b.disabled = v }) }
    $('glPal').onclick = e => {
        const b = e.target.closest('button'); if (!b || S.running) return;
        if (b.dataset.out) { S.target = S.target.slice(0, -1); render(); return }
        const t = b.dataset.add; if (!t) return;
        if (glCount(S.prog) >= L.limit) { msg('Já usaste todos os blocos! Apaga algum ou usa 🔁 ciclos.'); return }
        const list = listOf(S.target), nb = t === 'rep' ? { t, n: 3, b: [] } : t === 'until' ? { t, b: [] } : { t };
        list.push(nb); if (nb.b) S.target = S.target.concat(list.length - 1);
        msg(''); render();
    };
    $('glProg').onclick = e => {
        const b = e.target.closest('button'); if (!b || S.running) return;
        const d = b.dataset, key = d.del ?? d.sel ?? d.up ?? d.dn; if (key === undefined) return; const path = pathOf(key);
        if (d.del !== undefined) { listOf(path.slice(0, -1)).splice(path[path.length - 1], 1); S.target = [] }
        else if (d.sel !== undefined) S.target = same(S.target, path) ? path.slice(0, -1) : path;
        else { const n = node(path); n.n = Math.max(2, Math.min(9, n.n + (d.up !== undefined ? 1 : -1))) }
        render();
    };
    $('glClear').onclick = () => { if (S.running) return; S.prog = []; S.target = []; drawPitch(glInit(L)); msg('Blocos limpos.'); render() };
    $('glReset').onclick = () => { clearTimeout(S.timer); busy(false); drawPitch(glInit(L)); msg('Campo reposto. Podes executar outra vez.') };
    const hasLoop = nodes => nodes.some(b => b.b);
    $('glRun').onclick = () => {
        if (S.running) return; if (!S.prog.length) { msg('Junta primeiro alguns blocos!'); return }
        const r = glRun(L, S.prog); busy(true); drawPitch(glInit(L)); let i = 0, last = '';
        const done = () => {
            if (g !== S || !$('glPitch')) return; busy(false);
            const miss = r.out.some(e => e.t === 'miss');
            if (r.res === 'goal') { rbTone(880, .12); if (hasLoop(S.prog)) p.loopGoals = (p.loopGoals || 0) + 1; msg('⚽ GOLOOOO!'); finish(`⚽ GOLOOO! Marcaste com ${glCount(S.prog)} blocos!${hasLoop(S.prog) ? ' Usaste ciclos como um verdadeiro programador! 🧠' : ''}`) }
            else if (r.res === 'bump') feedback(last + ' Muda o programa e tenta outra vez.', true)
            else if (r.res === 'limit') feedback('O programa nunca acabava! Confirma se os ciclos acabam. 🔁', true)
            else feedback('O programa acabou, mas ainda não marcaste golo.' + (miss ? ' (Houve um chuto sem bola.)' : '') + ' Ajusta os blocos e tenta de novo!', true);
        };
        const step = () => {
            if (g !== S || !$('glPitch')) return;
            if (i >= r.out.length) { done(); return }
            const e = r.out[i++]; drawPitch(e); if (e.m) { msg(e.m); last = e.m }
            rbTone(e.t === 'roll' || e.t === 'kick' ? 620 : e.t === 'bump' ? 150 : 420, .05); S.timer = setTimeout(step, e.t === 'roll' ? 170 : 360);
        };
        if (!r.out.length) done(); else step();
    };
    S.hintFn = () => { feedback('💡 ' + L.tip, false); msg(L.tip) };
    drawPitch(glInit(L)); render();
}

/* ===== núcleo do «Cavaleiro das Cavernas» (lógica pura, sem DOM) ===== */
const CV = { T: 32, W: 25, H: 15, PW: 18, PH: 28, G: .55, JUMP: 10.4, SPD: 3.3, ACC: .65, DASH: 8, DASHT: 9, DCD: 42, MAXF: 11 };
const cvSolid = (m, tx, ty) => { if (tx < 0 || tx >= CV.W || ty < 0) return true; if (ty >= CV.H) return false; return m[ty][tx] === '#' };
function cvHit(m, x, y, w, h) {
    const x0 = Math.floor(x / CV.T), x1 = Math.floor((x + w - .01) / CV.T), y0 = Math.floor(y / CV.T), y1 = Math.floor((y + h - .01) / CV.T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (cvSolid(m, tx, ty)) return true;
    return false;
}
const CV_SPEC = [
    { spikes: [[11, 2]], plats: [[13, 11, 4]], en: [['w', 7, 13, 3], ['w', 18, 13, 3]], bits: [[14, 10], [15, 10], [4, 12]], door: [23, 11] },
    { spikes: [[8, 2], [19, 2]], plats: [[5, 11, 3], [10, 9, 3], [15, 11, 4]], en: [['w', 13, 13, 2], ['w', 21, 13, 1], ['f', 11, 6, 3]], bits: [[6, 10], [11, 8], [16, 10]], door: [23, 11] },
    { pits: [[9, 3]], spikes: [[17, 2]], plats: [[6, 11, 2], [13, 11, 2]], en: [['w', 4, 13, 2], ['w', 20, 13, 1], ['f', 12, 8, 3]], bits: [[7, 10], [14, 10], [10, 11]], door: [23, 11] },
    { pits: [[10, 5]], spikes: [[5, 2]], plats: [[17, 11, 3]], en: [['w', 3, 13, 1], ['w', 20, 13, 2], ['f', 14, 8, 3]], bits: [[18, 10], [12, 9], [3, 12]], door: [23, 11] },
    { plats: [[4, 11, 3], [8, 9, 3], [12, 7, 3], [16, 5, 3], [19, 5, 5]], en: [['w', 21, 5, 1], ['f', 10, 5, 3], ['f', 15, 9, 3], ['w', 14, 13, 4]], bits: [[5, 10], [9, 8], [13, 6]], door: [22, 3] },
    { plats: [[3, 10, 4], [18, 10, 4]], en: [], bits: [[4, 9], [19, 9], [12, 12]], door: [23, 11], boss: 1 },
    { plats: [[6, 9, 3], [11, 7, 3], [16, 5, 3], [20, 5, 4]], spikes: [[13, 3]], en: [['w', 21, 5, 1], ['f', 9, 5, 3], ['w', 19, 13, 2]], bits: [[7, 8], [12, 6], [17, 4]], door: [22, 3] },
    { spikes: [[5, 3], [11, 3], [17, 3]], plats: [[3, 10, 3], [9, 9, 3], [15, 9, 3], [20, 10, 3]], en: [['w', 8, 13, 1], ['w', 14, 13, 1], ['w', 21, 13, 1], ['f', 12, 6, 4], ['f', 18, 7, 3]], bits: [[4, 9], [10, 8], [21, 9]], door: [23, 11] },
    { pits: [[6, 3], [12, 4], [18, 3]], plats: [[8, 11, 2], [14, 10, 2], [20, 11, 2]], en: [['w', 3, 13, 1], ['w', 9, 13, 1], ['f', 10, 8, 3], ['f', 16, 7, 3]], bits: [[9, 10], [15, 9], [21, 10]], door: [23, 11] },
    { plats: [[4, 11, 3], [9, 10, 3], [14, 11, 3], [19, 10, 3]], spikes: [[7, 1], [17, 1]], en: [['w', 3, 13, 1], ['w', 12, 13, 2], ['w', 20, 13, 1], ['w', 10, 10, 1], ['w', 20, 10, 1], ['f', 8, 7, 3], ['f', 15, 7, 3], ['f', 21, 6, 2]], bits: [[5, 10], [10, 9], [20, 9]], door: [23, 11] },
    { pits: [[7, 3], [14, 3]], spikes: [[10, 2], [20, 2]], plats: [[5, 10, 2], [11, 8, 2], [17, 10, 2]], en: [['w', 3, 13, 1], ['w', 12, 13, 1], ['w', 22, 13, 1], ['f', 9, 6, 3], ['f', 15, 6, 3], ['f', 21, 8, 2]], bits: [[6, 9], [12, 7], [18, 9]], hp: [[11, 7]], door: [23, 11] },
    { plats: [[3, 10, 3], [11, 9, 3], [19, 10, 3]], en: [], bits: [[4, 9], [12, 8], [20, 9]], hp: [[12, 12]], door: [23, 11], boss: 2 },
    { "spikes": [[17, 1], [10, 2]], "plats": [[6, 11, 2], [18, 9, 4]], "en": [["w", 7, 11, 1], ["w", 20, 13, 2], ["w", 5, 13, 2], ["f", 11, 5, 3]], "bits": [[21, 8], [18, 8], [6, 10]], "door": [23, 11] },
    { "pits": [[15, 5]], "plats": [[9, 11, 2], [16, 11, 2]], "en": [["w", 10, 11, 1], ["w", 17, 11, 1], ["w", 12, 13, 2], ["f", 14, 5, 2]], "bits": [[17, 10], [10, 10], [16, 10]], "door": [23, 11] },
    { "plats": [[4, 11, 3], [9, 9, 3], [13, 7, 3], [17, 5, 3], [20, 3, 4]], "en": [["w", 22, 3, 1], ["w", 20, 13, 2], ["f", 17, 7, 3]], "bits": [[20, 2], [5, 10], [10, 8]], "door": [22, 1] },
    { "spikes": [[13, 3], [19, 2]], "plats": [[17, 10, 4]], "en": [["w", 19, 10, 1], ["w", 19, 10, 1], ["w", 6, 13, 2], ["w", 19, 10, 1], ["f", 19, 6, 2], ["f", 19, 8, 4]], "bits": [[18, 9], [17, 9], [18, 9]], "door": [23, 11] },
    { "spikes": [[17, 2], [12, 3]], "plats": [[19, 9, 3], [9, 10, 3]], "en": [["w", 8, 13, 2], ["w", 9, 13, 2], ["w", 9, 13, 2], ["w", 6, 13, 2], ["f", 20, 6, 2], ["f", 19, 9, 2]], "bits": [[20, 8], [21, 8], [10, 9]], "hp": [[15, 12]], "door": [23, 11] },
    { "plats": [[2, 10, 3], [11, 8, 4], [20, 10, 3]], "en": [], "bits": [[3, 9], [12, 7], [21, 9]], "door": [23, 11], "boss": 1, "bossHp": 12, "bossK": 1.25, "bossName": "Mestre Glitch II" },
    { "pits": [[7, 5]], "plats": [[10, 9, 4]], "en": [["w", 13, 13, 2], ["w", 21, 13, 2], ["w", 12, 9, 1], ["w", 17, 13, 2], ["f", 6, 9, 3], ["f", 18, 8, 4]], "bits": [[13, 8], [13, 8], [10, 8]], "hp": [[8, 12]], "door": [23, 11] },
    { "plats": [[4, 11, 3], [9, 9, 3], [14, 7, 3], [18, 5, 3], [20, 3, 4]], "en": [["w", 10, 9, 1], ["w", 5, 13, 2], ["w", 19, 13, 2], ["w", 19, 13, 2], ["f", 9, 9, 4], ["f", 10, 8, 3], ["f", 17, 6, 3]], "bits": [[9, 8], [22, 2], [11, 8]], "hp": [[9, 12]], "door": [22, 1] },
    { "spikes": [[15, 2], [7, 3]], "plats": [[7, 10, 3]], "en": [["w", 12, 13, 2], ["w", 11, 13, 2], ["w", 5, 13, 2], ["w", 19, 13, 2], ["w", 5, 13, 2], ["f", 15, 6, 2], ["f", 15, 9, 3], ["f", 16, 5, 4]], "bits": [[8, 9], [7, 9], [7, 9]], "hp": [[15, 12]], "door": [23, 11] },
    { "spikes": [[11, 2], [6, 3]], "plats": [[18, 11, 3], [8, 9, 2]], "en": [["w", 15, 13, 2], ["w", 17, 13, 2], ["w", 9, 9, 1], ["w", 9, 9, 1], ["w", 17, 13, 2], ["f", 11, 9, 3], ["f", 11, 5, 2], ["f", 17, 6, 2]], "bits": [[19, 10], [18, 10], [19, 10]], "hp": [[14, 12]], "door": [23, 11] },
    { "pits": [[17, 4], [5, 5]], "plats": [[3, 9, 2], [16, 10, 3]], "en": [["w", 13, 13, 2], ["w", 17, 10, 1], ["w", 11, 13, 2], ["w", 12, 13, 2], ["w", 15, 13, 2], ["w", 17, 10, 1], ["f", 11, 6, 3], ["f", 10, 5, 3], ["f", 9, 5, 3], ["f", 12, 7, 4]], "bits": [[3, 8], [18, 9], [3, 8]], "hp": [[15, 12]], "door": [23, 11] },
    { "plats": [[2, 10, 3], [8, 8, 3], [14, 10, 3], [20, 8, 3]], "en": [], "bits": [[3, 9], [9, 7], [15, 9], [21, 7]], "hp": [[12, 12]], "door": [23, 11], "boss": 2, "bossHp": 20, "bossName": "Rei dos Vírus Supremo" }
];
function cvBuild(i) {
    const sp = CV_SPEC[i], m = Array.from({ length: CV.H }, () => Array(CV.W).fill('.'));
    for (let x = 0; x < CV.W; x++) { m[0][x] = '#'; m[13][x] = '#'; m[14][x] = '#' }
    for (let y = 0; y < CV.H; y++) { m[y][0] = '#'; m[y][CV.W - 1] = '#' }
    (sp.pits || []).forEach(([x, w]) => { for (let k = 0; k < w; k++) { m[13][x + k] = '.'; m[14][x + k] = '.' } });
    (sp.plats || []).forEach(([x, y, w]) => { for (let k = 0; k < w; k++) m[y][x + k] = '#' });
    const T = CV.T;
    return {
        map: m, start: [40, 13 * T - CV.PH],
        spikes: (sp.spikes || []).map(([x, w]) => ({ x: x * T + 3, y: 13 * T - 13, w: w * T - 6, h: 13 })),
        door: { x: sp.door[0] * T, y: sp.door[1] * T, w: T, h: 2 * T },
        ab: { pogo: i >= 2, dash: i >= 3, dj: i >= 6 }, boss: sp.boss || 0, bossHp: sp.bossHp || 0, bossK: sp.bossK || 1, bossName: sp.bossName || '', sp
    };
}
function cvInit(lv) { return { x: lv.start[0], y: lv.start[1], vx: 0, vy: 0, ground: false, face: 1, jumps: 0, coy: 0, jbuf: 0, dash: 0, dcd: 0 } }
function cvStep(m, s, i, ab) {
    if (s.dcd > 0) s.dcd--; if (s.coy > 0) s.coy--; if (s.jbuf > 0) s.jbuf--;
    if (i.j) s.jbuf = 6;
    if (i.d && ab.dash && s.dcd === 0 && s.dash === 0) { s.dash = CV.DASHT; s.dcd = CV.DCD; s.vy = 0 }
    if (s.dash > 0) { s.dash--; s.vx = s.face * CV.DASH; s.vy = 0 }
    else {
        const dir = (i.r ? 1 : 0) - (i.l ? 1 : 0);
        if (dir) { s.vx += dir * CV.ACC; s.face = dir } else s.vx *= s.ground ? .72 : .92;
        s.vx = Math.max(-CV.SPD, Math.min(CV.SPD, s.vx));
        s.vy = Math.min(CV.MAXF, s.vy + CV.G);
        if (s.jbuf > 0) {
            if (s.ground || s.coy > 0) { s.vy = -CV.JUMP; s.ground = false; s.coy = 0; s.jbuf = 0; s.jumps = 1 }
            else if (ab.dj && s.jumps < 2) { s.vy = -CV.JUMP * .92; s.jumps = 2; s.jbuf = 0 }
        }
        if (!i.jh && s.vy < -4) s.vy *= .6;
    }
    let rem = s.vx;
    while (Math.abs(rem) > .001) {
        const st = Math.abs(rem) > 4 ? 4 * Math.sign(rem) : rem;
        if (cvHit(m, s.x + st, s.y, CV.PW, CV.PH)) {
            s.x = st > 0 ? Math.floor((s.x + st + CV.PW) / CV.T) * CV.T - CV.PW : (Math.floor((s.x + st) / CV.T) + 1) * CV.T;
            s.vx = 0; s.dash = 0; break;
        }
        s.x += st; rem -= st;
    }
    rem = s.vy; s.ground = false;
    while (Math.abs(rem) > .001) {
        const st = Math.abs(rem) > 4 ? 4 * Math.sign(rem) : rem;
        if (cvHit(m, s.x, s.y + st, CV.PW, CV.PH)) {
            if (st > 0) { s.y = Math.floor((s.y + st + CV.PH) / CV.T) * CV.T - CV.PH; s.ground = true; s.jumps = 0; s.coy = 6 }
            else s.y = (Math.floor((s.y + st) / CV.T) + 1) * CV.T;
            s.vy = 0; break;
        }
        s.y += st; rem -= st;
    }
}
const cvOverlap = (s, r) => s.x < r.x + r.w && s.x + CV.PW > r.x && s.y < r.y + r.h && s.y + CV.PH > r.y;


const CV_TIPS = [
    'Sabias que o primeiro «bug» foi mesmo um inseto? Em 1947, uma traça ficou presa num computador e fê-lo avariar.',
    'Um byte tem 8 bits. Com bits e bytes, os computadores guardam textos, imagens e sons.',
    'Um processador moderno faz milhares de milhões de cálculos por segundo!',
    'A palavra «robô» vem do checo «robota» (trabalho) e apareceu numa peça de teatro em 1920.',
    'A ARPANET, criada nos anos 60, foi uma das primeiras redes de computadores e deu origem à Internet.',
    'Um vírus informático é um programa feito para causar danos. Um antivírus ajuda a detetá-lo.',
    'O código binário usa apenas dois valores: 0 e 1. É a «língua» dos computadores.',
    'Os ficheiros ficam guardados no disco (SSD ou disco rígido) mesmo com o computador desligado.',
    'A palavra «bit» vem de «binary digit», que quer dizer dígito binário.',
    'Ada Lovelace escreveu, no século XIX, o que muitos consideram o primeiro programa de computador.',
    'A World Wide Web nasceu em 1989, com uma proposta de Tim Berners-Lee.',
    'Parabéns, derrotaste o Rei dos Vírus! Lembra-te: atualiza os programas e não abras anexos desconhecidos.',
    "Um pixel é o ponto mais pequeno de uma imagem digital. Milhões de píxeis formam uma fotografia!",
    "A memória RAM guarda por pouco tempo o que estás a usar; o SSD guarda os ficheiros para sempre.",
    "Uma palavra-passe forte mistura letras maiúsculas, minúsculas, números e símbolos.",
    "O Wi-Fi envia a Internet por ondas de rádio, sem precisar de cabos.",
    "O primeiro rato de computador, inventado nos anos 60, tinha uma caixa de madeira.",
    "Derrotaste o Mestre Glitch II! Um «glitch» é uma pequena falha que faz algo funcionar mal.",
    "Um algoritmo é uma sequência de passos para resolver um problema — como uma receita!",
    "Os robôs usam sensores para perceber o mundo e motores para se mexerem.",
    "A «nuvem» (cloud) são computadores ligados à Internet que guardam os teus ficheiros noutro sítio.",
    "Fazer cópias de segurança (backups) evita perder trabalhos importantes.",
    "Um endereço IP identifica um dispositivo numa rede, como a morada de uma casa.",
    "Missão cumprida! Mantém-te seguro online: pensa antes de clicar e pede ajuda se tiveres dúvidas."
];
const CV_NEW = { 2: '⬇️ Novo poder: ataque para baixo! No ar, carrega ↓ e ataca por cima de bugs e espinhos para saltares (pogo).', 3: '⚡ Novo poder: Dash! Carrega em K, C ou Shift para deslizares depressa — atravessa buracos grandes.', 6: '🌀 Novo poder: salto duplo! Carrega em saltar outra vez no ar para chegares mais alto.' };

function gameCavaleiro() {
    stopRunner();
    const lv = cvBuild(lvl - 1), T = CV.T, W = CV.W * T, H = CV.H * T, ab = lv.ab, sp = lv.sp;
    const me = g = { finished: false, started: false, over: false, won: false, paused: false, raf: 0, bits: 0 };
    const powers = ['⚔️ Ataque', '🦘 Salto'].concat(ab.pogo ? ['⬇️ Pogo'] : [], ab.dash ? ['⚡ Dash'] : [], ab.dj ? ['🌀 Salto duplo'] : []).join(' · ');
    $('game').innerHTML = `<div class="vr-hud"><span id="cvHp" aria-label="Energia">🔋🔋🔋🔋🔋</span><span>✦ <b id="cvBits">0/${sp.bits.length}</b></span><span>🐞 <b id="cvKills">0</b></span></div>
    <div class="vr-stage rb-stage"><canvas id="cvCanvas" width="${W}" height="${H}" tabindex="0" role="img" aria-label="Cavaleiro das Cavernas: jogo de plataformas e combate. Derrota bugs, evita espinhos e chega à porta."></canvas>
    <div class="rb-overlay" id="cvStart"><div class="rb-art" aria-hidden="true">🗡️ 🤖 🐞</div><h3>Caverna ${lvl}${lv.boss ? ' · CHEFE' : ''}</h3><p>${lv.boss ? 'Derrota o chefe para abrir a porta!' : 'Chega à porta luminosa. Podes combater os bugs ou desviar-te deles.'}</p><p><small>${powers}</small></p>${CV_NEW[lvl - 1] ? `<p class="rb-new">${CV_NEW[lvl - 1]}</p>` : ''}<button id="cvPlay" class="runner-play">▶ PLAY</button></div></div>
    <div class="vr-pad cv-pad" aria-label="Controlos no ecrã"><button data-k="l" tabindex="-1" aria-label="Esquerda">◀</button><button data-k="r" tabindex="-1" aria-label="Direita">▶</button><button data-k="j" tabindex="-1" aria-label="Saltar">⤒</button><button data-k="atk" tabindex="-1" aria-label="Atacar">⚔️</button>${ab.pogo ? '<button data-k="dn" tabindex="-1" aria-label="Para baixo (pogo)">⬇</button>' : ''}${ab.dash ? '<button data-k="dash" tabindex="-1" aria-label="Dash">⚡</button>' : ''}</div>
    <p class="pixel-note">← → ou A/D: andar · Espaço/↑/W: saltar · J, X ou Z: atacar${ab.pogo ? ' · ↓ + atacar no ar: pogo' : ''}${ab.dash ? ' · K, C ou Shift: dash' : ''}${ab.dj ? ' · salta outra vez no ar!' : ''}</p>
    <p id="cvMsg" class="rb-msg" role="status">Carrega em PLAY e explora a caverna.</p>
    <div class="runner-controls"><button id="cvPause" disabled>Ⅱ PAUSA</button><button id="cvRestart">↻ RECOMEÇAR</button></div>`;
    const cv = $('cvCanvas'), ctx = cv.getContext('2d'), msg = t => { $('cvMsg').textContent = t };
    let s = cvInit(lv);
    const P = { hp: 5, max: 5, inv: 0, atk: 0, cd: 0, swing: 0, down: false, kills: 0, safe: { x: lv.start[0], y: lv.start[1] } };
    const en = sp.en.map(([k, tx, ty, r]) => k === 'w'
        ? { k: 'w', x: tx * T + 5, y: ty * T - 20, w: 22, h: 20, hp: 2, dir: 1, min: (tx - r) * T + 2, max: (tx + r + 1) * T - 24, flash: 0, sw: -1 }
        : { k: 'f', bx: tx * T, by: ty * T, x: tx * T, y: ty * T, w: 22, h: 22, hp: 1, amp: r * T / 2, ph: Math.random() * 6, flash: 0, sw: -1 });
    const bits = sp.bits.map(([tx, ty]) => ({ x: tx * T + 8, y: ty * T + 8, got: false }));
    const heals = (sp.hp || []).map(([tx, ty]) => ({ x: tx * T + 8, y: ty * T + 8, got: false }));
    let boss = lv.boss === 1 ? { k: 1, x: 15 * T, y: 13 * T - 52, w: 44, h: 52, hp: lv.bossHp || 8, max: lv.bossHp || 8, face: -1, st: 'walk', t: 0, inv: 0 }
        : lv.boss === 2 ? { k: 2, x: 12 * T, y: 80, w: 52, h: 46, hp: lv.bossHp || 14, max: lv.bossHp || 14, face: -1, st: 'hover', t: 0, inv: 0, cycle: 0, tx: 0, ty: 0 } : null;
    let shots = [], parts = [], doorOpen = !boss, frames = 0;
    const bossName = lv.bossName || (lv.boss === 1 ? 'Mestre Glitch' : 'Rei dos Vírus');
    const burst = (x, y, c, n = 10) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: rbRand(-3, 3), vy: rbRand(-4, 1), life: rbRand(20, 40), c }) };
    const inp = { l: 0, r: 0, jh: 0, dn: 0 }, edge = { j: 0, atk: 0, dash: 0 };
    const keyMap = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'j', w: 'j', W: 'j', ' ': 'j', ArrowDown: 'dn', s: 'dn', S: 'dn', j: 'atk', J: 'atk', x: 'atk', X: 'atk', z: 'atk', Z: 'atk', k: 'dash', K: 'dash', c: 'dash', C: 'dash', Shift: 'dash' };
    const press = (k, down, rep) => {
        if (k === 'l' || k === 'r' || k === 'dn') inp[k] = down ? 1 : 0;
        else if (k === 'j') { inp.jh = down ? 1 : 0; if (down && !rep) edge.j = 1 }
        else if (down && !rep) edge[k] = 1;
    };
    window._dzKey = (e, down) => { const k = keyMap[e.key]; if (k) { e.preventDefault(); press(k, down, e.repeat) } };
    $('game').querySelectorAll('[data-k]').forEach(b => {
        const k = b.dataset.k;
        b.addEventListener('pointerdown', e => { e.preventDefault(); press(k, true, false) });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => press(k, false, false)));
    });
    const hud = () => { $('cvHp').textContent = '🔋'.repeat(Math.max(0, P.hp)) + '▫️'.repeat(P.max - Math.max(0, P.hp)); $('cvBits').textContent = me.bits + '/' + bits.length; $('cvKills').textContent = P.kills };
    const rect = o => ({ x: o.x, y: o.y, w: o.w, h: o.h });
    const ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const pr = () => ({ x: s.x, y: s.y, w: CV.PW, h: CV.PH });
    function die() {
        me.over = true; window._dzKey = null; cancelAnimationFrame(me.raf); rbTone(110, .4, 'sawtooth', .06);
        msg('💥 Ficaste sem energia. Não faz mal, tenta outra vez!'); $('cvMsg').insertAdjacentHTML('beforeend', ' <button id="cvTry" class="primary">Tentar novamente</button>'); $('cvTry').onclick = gameCavaleiro; $('cvTry').focus();
        draw(); hud();
    }
    function respawn() { s.x = P.safe.x; s.y = P.safe.y; s.vx = s.vy = 0; s.dash = 0; P.inv = 70 }
    function hurt(fromX) {
        if (P.inv > 0 || s.dash > 0) return;
        P.hp--; P.inv = 80; s.vy = -5; s.vx = (s.x + 9 < fromX ? -1 : 1) * 4; rbTone(160, .15, 'sawtooth'); burst(s.x + 9, s.y + 14, '#ff5578', 12);
        if (P.hp <= 0) die();
    }
    function fall() { if (P.inv > 0 && s.y < H) return; P.hp--; rbTone(130, .2, 'sawtooth'); if (P.hp <= 0) { die(); return } respawn(); msg('Ai! Voltaste ao último ponto seguro. 🚩') }
    function win() {
        me.won = true; window._dzKey = null; p.bugs = (p.bugs || 0) + P.kills; rbTone(880, .12); setTimeout(() => rbTone(1175, .2), 130);
        msg('🏆 Caverna explorada!'); finish(`Caverna explorada! 🐞 ${P.kills} bugs derrotados · ✦ ${me.bits}/${bits.length} fragmentos. ${CV_TIPS[lvl - 1]}`);
    }
    function hitEnemy(e, face, down) {
        e.hp--; e.flash = 8; rbTone(420, .06, 'square'); burst(e.x + e.w / 2, e.y + e.h / 2, '#ffd84a', 6);
        if (e.k === 'w') { e.x = Math.max(e.min, Math.min(e.max, e.x + face * 14)) } else e.bx += face * 14;
        if (e.hp <= 0) { P.kills++; burst(e.x + 11, e.y + 11, '#7df9ff', 14); rbTone(700, .1) }
    }
    function tick() {
        parts.forEach(q => { q.x += q.vx; q.y += q.vy; q.vy += .2; q.life-- }); parts = parts.filter(q => q.life > 0);
        if (me.over || me.won) { edge.j = edge.atk = edge.dash = 0; return }
        frames++; if (P.inv > 0) P.inv--; if (P.cd > 0) P.cd--; if (P.atk > 0) P.atk--;
        if (edge.atk && P.cd === 0) { P.atk = 9; P.cd = 17; P.swing++; P.down = !!(inp.dn && !s.ground && ab.pogo); rbTone(260, .05, 'square', .03) }
        const stepIn = { l: inp.l, r: inp.r, j: edge.j, jh: inp.jh, d: edge.dash };
        edge.j = edge.atk = edge.dash = 0;
        cvStep(lv.map, s, stepIn, ab);
        const box = pr();
        if (s.ground && P.inv === 0 && cvSolid(lv.map, Math.floor((s.x + 1) / T), Math.floor((s.y + CV.PH + 2) / T)) && cvSolid(lv.map, Math.floor((s.x + CV.PW - 1) / T), Math.floor((s.y + CV.PH + 2) / T))
            && !lv.spikes.some(r => ov({ x: s.x - 14, y: s.y, w: CV.PW + 28, h: CV.PH }, r))) P.safe = { x: s.x, y: s.y };
        // ataque
        const hb = P.atk > 0 ? (P.down ? { x: s.x - 8, y: s.y + CV.PH - 4, w: CV.PW + 16, h: 26 } : { x: s.face > 0 ? s.x + CV.PW : s.x - 32, y: s.y - 4, w: 32, h: CV.PH + 8 }) : null;
        if (hb) {
            let bounced = false;
            en.forEach(e => { if (e.hp > 0 && e.sw !== P.swing && ov(hb, e)) { e.sw = P.swing; hitEnemy(e, s.face); bounced = bounced || P.down } });
            if (boss && boss.inv === 0 && ov(hb, boss)) {
                boss.hp--; boss.inv = 20; rbTone(300, .08, 'square'); burst(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ffd84a', 8); bounced = bounced || P.down;
                if (boss.hp <= 0) { burst(boss.x + boss.w / 2, boss.y + boss.h / 2, '#fff', 40); burst(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ff5578', 30); boss = null; shots = []; doorOpen = true; rbTone(220, .4, 'square'); msg('💥 Chefe derrotado! A porta abriu-se!') }
            }
            if (P.down && lv.spikes.some(r => ov(hb, r))) { bounced = true; P.inv = Math.max(P.inv, 14) }
            if (bounced) { s.vy = -8.5; s.jumps = 1; P.atk = 0 }
        }
        // inimigos
        en.forEach(e => {
            if (e.hp <= 0) return; if (e.flash > 0) e.flash--;
            if (e.k === 'w') {
                e.x += e.dir * .8; const fx = e.dir > 0 ? e.x + e.w : e.x, tx = Math.floor(fx / T);
                if (e.x < e.min || e.x > e.max || !cvSolid(lv.map, tx, Math.floor((e.y + e.h + 2) / T)) || cvSolid(lv.map, tx, Math.floor((e.y + e.h / 2) / T))) { e.dir *= -1; e.x += e.dir * 1.6 }
            } else {
                e.ph += .025; if (lvl >= 8 && Math.abs(s.x - e.x) < 240 && Math.abs(s.y - e.y) < 200) e.bx += Math.max(-.5, Math.min(.5, s.x - e.x));
                e.x = e.bx + Math.sin(e.ph) * e.amp; e.y = e.by + Math.sin(e.ph * 2.1) * 18;
            }
            if (ov(box, e)) hurt(e.x + e.w / 2);
        });
        // chefes
        if (boss) {
            const b = boss; b.t++; if (b.inv > 0) b.inv--;
            if (b.k === 1) {
                const dx = s.x - b.x; if (b.st !== 'charge' && b.st !== 'rest') b.face = dx > 0 ? 1 : -1;
                if (b.st === 'walk') { b.x += b.face * 1.2 * lv.bossK; if (b.t > 100) { b.st = 'tele'; b.t = 0 } }
                else if (b.st === 'tele') { if (b.t > 38) { b.st = 'charge'; b.t = 0; rbTone(140, .2, 'sawtooth') } }
                else if (b.st === 'charge') { b.x += b.face * 6.5 * lv.bossK; if (b.x <= T + 2 || b.x >= W - T - b.w - 2 || b.t > 50) { b.st = 'rest'; b.t = 0 } }
                else if (b.t > 70) { b.st = 'walk'; b.t = 0 }
                b.x = Math.max(T, Math.min(W - T - b.w, b.x));
            } else {
                const ph2 = b.hp <= b.max / 2; b.face = s.x > b.x ? 1 : -1;
                if (b.st === 'hover') { b.x += Math.max(-2.2, Math.min(2.2, (s.x - 4 - b.x) * .02)); b.y += (80 - b.y) * .05; if (b.t > (ph2 ? 70 : 100)) { b.cycle++; b.st = b.cycle % 3 === 0 ? 'tele' : 'shoot'; b.t = 0 } }
                else if (b.st === 'shoot') {
                    if (b.t === 12) { const n = ph2 ? 5 : 3; for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i - (n - 1) / 2) * .4; shots.push({ x: b.x + b.w / 2, y: b.y + b.h, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, r: 7 }) } rbTone(200, .15, 'sawtooth') }
                    if (b.t > 34) { b.st = 'hover'; b.t = 0 }
                }
                else if (b.st === 'tele') { if (b.t === 1) { b.tx = s.x; b.ty = Math.min(s.y, 13 * T - b.h - 2) } if (b.t > 34) { b.st = 'dive'; b.t = 0 } }
                else if (b.st === 'dive') { const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1; b.x += dx / d * 6; b.y += dy / d * 6; if (d < 10 || b.t > 60) { b.st = 'back'; b.t = 0 } }
                else if (b.st === 'back') { b.y += (80 - b.y) * .08; if (Math.abs(b.y - 80) < 4 || b.t > 60) { b.st = 'hover'; b.t = 0 } }
                b.x = Math.max(T, Math.min(W - T - b.w, b.x));
            }
            if (ov(box, b)) hurt(b.x + b.w / 2);
        }
        shots.forEach(q => { q.x += q.vx; q.y += q.vy; if (!(q.dead) && (cvSolid(lv.map, Math.floor(q.x / T), Math.floor(q.y / T)) || q.y > H || q.x < 0 || q.x > W)) q.dead = true; else if (ov(box, { x: q.x - q.r, y: q.y - q.r, w: q.r * 2, h: q.r * 2 })) { q.dead = true; hurt(q.x) } });
        shots = shots.filter(q => !q.dead);
        // perigos, objetos e porta
        if (s.y > H + 10) fall();
        else if (P.inv === 0 && s.dash === 0 && lv.spikes.some(r => cvOverlap(s, r))) { fall(); if (!me.over) P.inv = 70 }
        bits.forEach(b => { if (!b.got && ov(box, { x: b.x - 6, y: b.y - 6, w: 20, h: 20 })) { b.got = true; me.bits++; rbTone(900, .08) } });
        heals.forEach(b => { if (!b.got && P.hp < P.max && ov(box, { x: b.x - 6, y: b.y - 6, w: 20, h: 20 })) { b.got = true; P.hp++; rbTone(600, .12) } });
        if (doorOpen && cvOverlap(s, lv.door)) win();
    }
    const stal = Array.from({ length: 14 }, (_, i) => ({ x: i * 60 + (i * 37 % 40), h: 20 + (i * 53 % 50) }));
    function draw() {
        const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a1024'); gr.addColorStop(1, '#1a2a5c'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#ffffff10'; stal.forEach(q => { ctx.beginPath(); ctx.moveTo(q.x, T); ctx.lineTo(q.x + 22, T); ctx.lineTo(q.x + 11, T + q.h); ctx.fill() });
        for (let r = 0; r < CV.H; r++) for (let c = 0; c < CV.W; c++) if (lv.map[r][c] === '#') {
            ctx.fillStyle = '#26356b'; ctx.fillRect(c * T, r * T, T, T); ctx.strokeStyle = '#18214a'; ctx.strokeRect(c * T + .5, r * T + .5, T - 1, T - 1);
            if (r > 0 && lv.map[r - 1][c] !== '#') { ctx.fillStyle = '#4de1f0'; ctx.fillRect(c * T, r * T, T, 4) }
        }
        ctx.fillStyle = '#ff4d6d'; lv.spikes.forEach(k => { ctx.beginPath(); for (let x = k.x; x < k.x + k.w - 4; x += 12) { ctx.moveTo(x, k.y + k.h); ctx.lineTo(x + 6, k.y); ctx.lineTo(x + 12, k.y + k.h) } ctx.fill() });
        const d = lv.door, tt = Date.now() / 300;
        if (doorOpen) { ctx.fillStyle = '#7df9ff44'; ctx.beginPath(); ctx.ellipse(d.x + 16, d.y + 32, 24 + Math.sin(tt) * 2, 40, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#e8fbff'; rbRound(ctx, d.x + 4, d.y + 6, 24, 58, 12); ctx.fill() }
        else { ctx.fillStyle = '#555c7a'; rbRound(ctx, d.x + 4, d.y + 6, 24, 58, 12); ctx.fill(); ctx.font = '18px serif'; ctx.textAlign = 'center'; ctx.fillText('🔒', d.x + 16, d.y + 40) }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '18px serif';
        bits.forEach(b => { if (!b.got) { ctx.fillStyle = '#ffd84a'; ctx.fillText('✦', b.x + 4, b.y + 4 + Math.sin(tt + b.x) * 2) } });
        heals.forEach(b => { if (!b.got) ctx.fillText('🔋', b.x + 4, b.y + 4) });
        en.forEach(e => { if (e.hp > 0 && !(e.flash % 2 && e.flash)) { ctx.font = '22px serif'; ctx.fillText(e.k === 'w' ? '🐞' : '👾', e.x + e.w / 2, e.y + e.h / 2) } });
        if (boss) { ctx.font = (boss.k === 1 ? 56 : 54) + 'px serif'; if (!(boss.inv % 4 > 1)) ctx.fillText(boss.k === 1 ? '👾' : '🦠', boss.x + boss.w / 2 + (boss.st === 'tele' ? rbRand(-2, 2) : 0), boss.y + boss.h / 2); if (boss.k === 2) { ctx.font = '22px serif'; ctx.fillText('👑', boss.x + boss.w / 2, boss.y - 6) } }
        shots.forEach(q => { ctx.fillStyle = '#ff5578'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill() });
        if (!(P.inv > 0 && Math.floor(P.inv / 4) % 2)) {
            const x = s.x, y = s.y, f = s.face;
            ctx.fillStyle = '#9be72e'; ctx.fillRect(f > 0 ? x - 4 : x + 17, y + 12, 5, 12);
            ctx.fillStyle = '#1769d2'; rbRound(ctx, x, y + 8, CV.PW, 20, 5); ctx.fill();
            ctx.fillStyle = '#e8f1ff'; rbRound(ctx, x + 1, y, CV.PW - 2, 14, 6); ctx.fill();
            ctx.fillStyle = '#1769d2'; ctx.beginPath(); ctx.moveTo(x + 2, y + 1); ctx.lineTo(x + 5, y - 7); ctx.lineTo(x + 8, y + 1); ctx.moveTo(x + 10, y + 1); ctx.lineTo(x + 13, y - 7); ctx.lineTo(x + 16, y + 1); ctx.fill();
            ctx.fillStyle = '#17a9c4'; const ex = f > 0 ? 3 : 0; ctx.fillRect(x + 3 + ex, y + 5, 4, 5); ctx.fillRect(x + 10 + ex, y + 5, 4, 5);
        }
        if (P.atk > 0) { const hb = P.down ? { x: s.x - 8, y: s.y + CV.PH - 4, w: CV.PW + 16, h: 26 } : { x: s.face > 0 ? s.x + CV.PW : s.x - 32, y: s.y - 4, w: 32, h: CV.PH + 8 }; ctx.fillStyle = 'rgba(255,255,255,.55)'; rbRound(ctx, hb.x, hb.y, hb.w, hb.h, 10); ctx.fill() }
        parts.forEach(q => { ctx.globalAlpha = Math.max(0, q.life / 30); ctx.fillStyle = q.c; ctx.fillRect(q.x, q.y, 4, 4) }); ctx.globalAlpha = 1;
        if (boss) { ctx.fillStyle = '#000a'; ctx.fillRect(W / 2 - 150, 38, 300, 14); ctx.fillStyle = '#ff5578'; ctx.fillRect(W / 2 - 148, 40, 296 * boss.hp / boss.max, 10); ctx.font = 'bold 12px Arial'; ctx.fillStyle = '#fff'; ctx.fillText(bossName.toUpperCase(), W / 2, 30) }
        ctx.textBaseline = 'alphabetic';
    }
    let last = 0, acc = 0;
    function loop(t) {
        if (g !== me || !me.started || me.paused) return;
        if (!last) last = t; acc += Math.min(60, t - last); last = t;
        while (acc >= 1000 / 60) { tick(); acc -= 1000 / 60 }
        draw(); hud();
        if (me.over || me.won) return;
        me.raf = requestAnimationFrame(loop);
    }
    $('cvPlay').onclick = () => { me.started = true; $('cvStart').classList.add('hidden'); $('cvPause').disabled = false; $('cvPlay').blur(); cv.focus({ preventScroll: true }); msg(lv.boss ? 'Derrota o chefe! ⚔️' : 'Boa sorte, cavaleiro! 🗡️'); last = 0; me.raf = requestAnimationFrame(loop) };
    $('cvPause').onclick = () => {
        if (!me.started || me.over || me.won) return; me.paused = !me.paused; inp.l = inp.r = 0; $('cvPause').textContent = me.paused ? '▶ CONTINUAR' : 'Ⅱ PAUSA'; $('cvPause').blur();
        if (me.paused) { cancelAnimationFrame(me.raf); msg('Jogo em pausa.') } else { last = 0; me.raf = requestAnimationFrame(loop) }
    };
    $('cvRestart').onclick = gameCavaleiro;
    draw(); hud();
}


/* ---------------------------------------------------------------------
   4) QUEM QUER SER TIKO-MILIONÁRIO? — cultura geral TIC
   --------------------------------------------------------------------- */
const MQ_TOPICS = ["Hardware", "Software", "Internet", "Segurança digital", "Escritório TIC", "Redes", "História das TIC", "Programação", "Cidadania digital", "Robótica e IA", "Multimédia e ficheiros", "Super Ronda", "Teclado e rato", "Sistemas operativos", "Email e comunicação", "Pesquisa na Internet", "Direitos de autor", "Hardware avançado", "Armazenamento", "Privacidade nas redes", "Programação (Scratch)", "Inteligência artificial", "Tecnologia no dia a dia", "Super Ronda Final"];
const MQ_TOP = [500, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000, 40000, 50000, 75000, 100000, 150000, 200000, 250000, 300000, 400000, 500000, 600000, 800000, 1000000];
// [pergunta, resposta certa, errada, errada, errada]
const MQ = [
    [['Que peça do computador funciona como o «cérebro»?', 'O processador', 'O rato', 'O monitor', 'A coluna'], ['Qual destes é um dispositivo de entrada?', 'O teclado', 'O monitor', 'A impressora', 'As colunas'], ['Que dispositivo mostra as imagens do computador?', 'O monitor', 'O teclado', 'O rato', 'A pen USB'], ['Para que serve uma impressora?', 'Passar para papel o que está no computador', 'Guardar ficheiros para sempre', 'Ligar à Internet', 'Arrefecer o processador'], ['Qual destes é um dispositivo de saída?', 'As colunas', 'O rato', 'O microfone', 'O teclado']],
    [['Qual destes é um sistema operativo?', 'Windows', 'Word', 'Chrome', 'Paint'], ['Que programa se usa para escrever textos?', 'Word', 'Excel', 'PowerPoint', 'Calculadora'], ['Que programa serve para criar apresentações com diapositivos?', 'PowerPoint', 'Excel', 'Bloco de notas', 'Windows'], ['Que extensão costuma ter uma fotografia?', '.jpg', '.docx', '.xlsx', '.mp3'], ['O que é um ícone?', 'Um pequeno desenho que representa um programa ou ficheiro', 'Um tipo de vírus', 'Uma peça do computador', 'Uma rede Wi-Fi']],
    [['O que é um navegador (browser)?', 'Um programa para visitar páginas da Internet', 'Uma peça para guardar ficheiros', 'Um tipo de cabo', 'Um jogo de plataformas'], ['Qual destes é um navegador?', 'Firefox', 'Windows', 'Word', 'Excel'], ['O que significa «www» num endereço?', 'World Wide Web', 'World Window Web', 'Web Wide World', 'Wide World Window'], ['Para que serve um motor de pesquisa?', 'Encontrar informação na Internet', 'Escrever documentos', 'Editar fotografias', 'Limpar o computador'], ['Qual é um endereço de email escrito corretamente?', 'ana@escola.pt', 'ana.escola.pt', 'ana@@escola.pt', 'www.ana@pt']],
    [['Uma pessoa desconhecida pede a tua palavra-passe. O que fazes?', 'Não partilho e aviso um adulto', 'Dou, se ela for simpática', 'Dou, mas só por mensagem', 'Escrevo-a num papel e entrego'], ['Qual é a palavra-passe mais segura?', 'T!k0&Rob0#47', '123456', 'password', 'omeunome'], ['O que é um vírus informático?', 'Um programa feito para causar danos', 'Uma peça do computador', 'Um tipo de Wi-Fi', 'Uma fotografia'], ['Recebeste um email com um anexo de alguém que não conheces. O que fazes?', 'Não abro e aviso um adulto', 'Abro logo para ver', 'Reencaminho a todos os amigos', 'Respondo com os meus dados'], ['Para que serve um antivírus?', 'Ajuda a detetar e remover vírus', 'Serve para jogar', 'Liga o computador à Internet', 'Aumenta o tamanho do ecrã']],
    [['Que atalho de teclado serve para copiar?', 'Ctrl + C', 'Ctrl + V', 'Ctrl + X', 'Ctrl + Z'], ['Que atalho de teclado serve para colar?', 'Ctrl + V', 'Ctrl + C', 'Ctrl + S', 'Ctrl + P'], ['No Excel, como se chama o cruzamento de uma linha com uma coluna?', 'Célula', 'Página', 'Pasta', 'Diapositivo'], ['Que fórmula soma os valores de B2 a B5?', '=SOMA(B2:B5)', 'SOMA B2 a B5', '=B2:B5', '+SOMA[B2-B5]'], ['No PowerPoint, como se chamam as «páginas» de uma apresentação?', 'Diapositivos', 'Células', 'Parágrafos', 'Pastas']],
    [['Para que serve o router?', 'Distribuir a ligação à Internet', 'Imprimir documentos', 'Guardar fotografias', 'Desenhar imagens'], ['O Wi-Fi permite ligar à Internet sem usar…', 'Cabos', 'Eletricidade', 'Dispositivos', 'Programas'], ['O que é um servidor?', 'Um computador que guarda sites e ficheiros e os envia a quem pede', 'Um tipo de rato', 'Uma impressora especial', 'Uma aplicação de desenho'], ['O que é um endereço IP?', 'Um número que identifica um dispositivo numa rede', 'Um tipo de jogo', 'Uma marca de computadores', 'Um cabo de rede'], ['Qual destes cabos é muito usado nas redes de computadores?', 'O cabo Ethernet', 'O cabo da torradeira', 'O cabo de aço', 'O cabo do microfone']],
    [['Quem inventou a World Wide Web?', 'Tim Berners-Lee', 'Bill Gates', 'Steve Jobs', 'Ada Lovelace'], ['Ada Lovelace é conhecida por…', 'Ter escrito um dos primeiros programas de computador', 'Ter inventado o rato', 'Ter criado o Wi-Fi', 'Ter fundado a Google'], ['Como se chamava a rede que deu origem à Internet?', 'ARPANET', 'Bluetooth', 'Wi-Fi', 'Facebook'], ['Qual destes instrumentos de cálculo é o mais antigo?', 'O ábaco', 'O smartphone', 'O tablet', 'O computador portátil'], ['Quem fundou a Microsoft juntamente com Paul Allen?', 'Bill Gates', 'Steve Jobs', 'Mark Zuckerberg', 'Tim Berners-Lee']],
    [['O que é um algoritmo?', 'Uma sequência de passos para resolver um problema', 'Um vírus', 'Uma peça do computador', 'Um tipo de rede'], ['O que faz um ciclo («repetir») num programa?', 'Repete instruções várias vezes', 'Apaga o programa', 'Liga o computador', 'Muda a cor do ecrã'], ['O que é um «bug»?', 'Um erro num programa', 'Um robô muito pequeno', 'Um tipo de rede', 'Um ficheiro de imagem'], ['Que linguagem de programação para crianças usa blocos de encaixar?', 'Scratch', 'Windows', 'Excel', 'Wi-Fi'], ['Que dois valores usa o código binário?', '0 e 1', '1 e 2', 'A e B', '0 e 9']],
    [['Alguém te insulta online. O que deves fazer?', 'Não responder, guardar a prova e falar com um adulto', 'Insultar de volta', 'Apagar tudo e esconder o problema', 'Partilhar o insulto com todos'], ['Antes de publicar uma foto de um colega, o que deves fazer?', 'Pedir autorização', 'Publicar logo', 'Marcar muitas pessoas', 'Mudar o nome da foto'], ['O que é o ciberbullying?', 'Bullying feito através de meios digitais', 'Um jogo online', 'Um tipo de vírus', 'Um cabo de rede'], ['Para cuidar dos olhos e do corpo, o que é uma boa ideia?', 'Fazer pausas frequentes dos ecrãs', 'Jogar horas sem parar', 'Usar o telemóvel às escuras na cama', 'Nunca desligar o computador'], ['Uma notícia online parece incrível. O que fazes antes de partilhar?', 'Verifico em fontes fiáveis', 'Partilho logo', 'Acredito se tiver muitos «gostos»', 'Apago-a']],
    [['De onde vem a palavra «robô»?', 'Do checo «robota», que significa trabalho', 'Do inglês «robber»', 'Do latim «robur», que significa ferro', 'Do japonês «roboto»'], ['O que faz um sensor num robô?', 'Recolhe informação do ambiente', 'Dá energia ao robô', 'Imprime documentos', 'Pinta o robô'], ['O que é um motor num robô?', 'A peça que o faz mexer', 'A peça que guarda fotografias', 'O ecrã do robô', 'A bateria'], ['Qual destes é um exemplo de inteligência artificial?', 'Um assistente virtual que responde a perguntas', 'Um teclado', 'Um cabo HDMI', 'Um monitor'], ['Um robô aspirador usa sensores para…', 'Evitar obstáculos', 'Fazer o almoço', 'Ligar à Internet sem Wi-Fi', 'Imprimir mapas']],
    [['Que extensão costuma ter um ficheiro de música?', '.mp3', '.docx', '.pptx', '.xlsx'], ['O que é um píxel?', 'O ponto mais pequeno de uma imagem digital', 'Um tipo de vírus', 'Uma pasta', 'Um som'], ['Qual é a maior unidade de armazenamento?', 'Gigabyte (GB)', 'Megabyte (MB)', 'Kilobyte (KB)', 'Byte'], ['Para que serve «Guardar como»?', 'Guardar uma cópia com outro nome ou noutro sítio', 'Apagar o ficheiro', 'Imprimir o ficheiro', 'Fechar o computador'], ['Que formato de imagem permite fundo transparente?', 'PNG', 'JPG', 'DOCX', 'MP3']],
    [['Quantos bits tem um byte?', '8', '4', '16', '10'], ['O que significa a sigla USB?', 'Universal Serial Bus', 'United System Box', 'Universal Storage Base', 'User Serial Backup'], ['O que faz a memória RAM?', 'Guarda temporariamente os dados que estão a ser usados', 'Guarda os ficheiros para sempre', 'Liga à Internet', 'Arrefece o processador'], ['O que é a «nuvem» (cloud)?', 'Servidores na Internet onde se guardam ficheiros', 'Um tipo de rede Wi-Fi', 'Um programa de desenho', 'Uma peça do portátil'], ['Para que serve uma firewall?', 'Controla as ligações e bloqueia as perigosas', 'Imprime documentos', 'Aumenta a memória RAM', 'Escreve textos']],
    [["Que tecla se usa para escrever uma letra maiúscula?", "Shift", "Tab", "Esc", "Alt"], ["Para que serve a tecla Esc?", "Cancelar ou sair de uma ação", "Apagar uma palavra", "Criar um espaço", "Guardar o ficheiro"], ["O que acontece com um duplo clique do rato numa pasta?", "Abre-se a pasta", "Apaga-se a pasta", "Copia-se a pasta", "Muda a cor da pasta"], ["Que botão do rato costuma abrir o menu de opções?", "O botão direito", "O botão esquerdo", "A roda", "Nenhum"], ["Para que serve a tecla Backspace?", "Apagar a letra que ficou à esquerda", "Criar um espaço", "Mudar de linha", "Guardar o ficheiro"]],
    [["Qual destes é um sistema operativo?", "Linux", "Excel", "Chrome", "Zoom"], ["Para que serve um sistema operativo?", "Gerir o computador e permitir usar programas", "Só serve para jogar", "Só serve para imprimir", "Só serve para ligar à Internet"], ["O que é um ficheiro «.exe»?", "Um programa que se pode executar", "Uma fotografia", "Uma música", "Um texto"], ["O que é uma atualização do sistema?", "Uma nova versão que corrige erros e melhora a segurança", "Um vírus", "Uma peça nova", "Um tipo de cabo"], ["Qual destes é o sistema operativo de muitos telemóveis?", "Android", "Word", "Paint", "Excel"]],
    [["Para que serve o campo «Assunto» de um email?", "Dizer em poucas palavras de que trata a mensagem", "Escrever o endereço de quem recebe", "Guardar a palavra-passe", "Anexar fotografias"], ["O que significa «Cc» num email?", "Enviar uma cópia a outras pessoas", "Cancelar o clique", "Criar um contacto", "Mudar a cor do texto"], ["Recebes um email a dizer «Ganhaste um prémio! Clica aqui». O que é mais provável?", "Ser uma burla (phishing)", "Ser um prémio verdadeiro", "Ser um jogo educativo", "Ser uma atualização"], ["O que é um anexo num email?", "Um ficheiro enviado junto com a mensagem", "O endereço de quem escreve", "A palavra-passe", "O assunto"], ["Qual destas é uma boa prática ao escrever um email?", "Cumprimentar e ser educado", "Escrever tudo em maiúsculas", "Não pôr assunto", "Enviar sem ler"]],
    [["Como podes saber se um site é fiável?", "Verificar quem o escreveu e se outras fontes dizem o mesmo", "Ver se tem muitas cores", "Ver se tem muitos anúncios", "Ver se é sempre o primeiro resultado"], ["O que aparece no início do endereço de um site seguro?", "https", "ftp", "mail", "tel"], ["Para procurar uma frase exata num motor de pesquisa, usas…", "Aspas à volta da frase", "Parênteses retos", "Hashtags", "Asteriscos no início"], ["O que é um «separador» do navegador?", "Uma página aberta dentro da mesma janela", "Um tipo de vírus", "Uma tecla", "Um cabo"], ["O que são «cookies» num site?", "Pequenos ficheiros que guardam informação sobre a tua visita", "Programas de jogos", "Fotografias", "Emails"]],
    [["O que são direitos de autor?", "Regras que protegem o trabalho de quem cria", "Regras para jogar online", "Uma peça do computador", "Um tipo de cabo"], ["Posso usar qualquer imagem da Internet num trabalho sem indicar a fonte?", "Não, devo respeitar os direitos e indicar a fonte", "Sim, sempre", "Sim, se for bonita", "Sim, se for pequena"], ["O que são as licenças «Creative Commons»?", "Regras que permitem partilhar obras com certas condições", "Um tipo de vírus", "Um jogo", "Uma rede social"], ["Copiar um texto da Internet e dizer que foste tu a escrevê-lo chama-se…", "Plágio", "Pesquisa", "Resumo", "Citação"], ["Como se faz uma citação correta?", "Indicando de onde vem a informação", "Mudando só uma palavra", "Apagando o nome do autor", "Não dizendo nada"]],
    [["O que faz a placa gráfica?", "Cria as imagens que vemos no ecrã", "Guarda ficheiros", "Liga ao Wi-Fi", "Dá energia ao PC"], ["O que é um disco SSD?", "Uma memória de armazenamento rápida", "Um tipo de ecrã", "Um cabo", "Um programa"], ["Para que serve a ventoinha dentro do computador?", "Arrefecer as peças", "Fazer cálculos", "Guardar fotografias", "Ligar à Internet"], ["Que peça liga e permite comunicar todas as outras peças?", "A placa-mãe", "O rato", "O monitor", "A coluna"], ["O que mede a frequência (GHz) de um processador?", "A velocidade a que trabalha", "O tamanho do ecrã", "A memória guardada", "A cor do computador"]],
    [["Aproximadamente, quantos KB tem 1 MB?", "1000", "10", "100", "1 000 000"], ["Qual destes dispositivos serve para guardar ficheiros?", "Pen USB", "Rato", "Webcam", "Colunas"], ["O que significa fazer um «backup»?", "Guardar uma cópia de segurança", "Apagar ficheiros", "Instalar um jogo", "Mudar o ecrã"], ["Qual destas unidades é a mais pequena?", "Byte", "Kilobyte", "Megabyte", "Gigabyte"], ["Onde ficam guardados os ficheiros quando desligas o computador?", "No disco (SSD ou disco rígido)", "Na memória RAM", "No monitor", "No rato"]],
    [["Que informação NÃO deves partilhar publicamente?", "A tua morada e o teu telefone", "O teu jogo favorito", "A tua cor favorita", "O teu desenho preferido"], ["O que deves fazer se alguém te pede uma foto privada?", "Recusar e contar a um adulto", "Enviar rapidamente", "Enviar só uma", "Enviar se for amigo online"], ["Para que servem as definições de privacidade?", "Escolher quem pode ver o que publicas", "Mudar a cor do perfil", "Aumentar a velocidade", "Apagar a conta sempre"], ["O que é um perfil «público»?", "Qualquer pessoa pode ver o que publicas", "Só os amigos veem", "Só tu vês", "Ninguém vê"], ["Recebes um pedido de amizade de alguém que não conheces. O que fazes?", "Não aceito: só aceito quem conheço", "Aceito sempre", "Aceito se tiver uma foto bonita", "Aceito se tiver muitos seguidores"]],
    [["No Scratch, como se chamam as personagens que se movem?", "Sprites", "Células", "Pastas", "Diapositivos"], ["O que faz o bloco «repetir 10 vezes»?", "Repete as instruções 10 vezes", "Apaga o projeto", "Desliga o computador", "Muda o fundo"], ["O que é uma variável num programa?", "Um espaço que guarda um valor que pode mudar", "Um tipo de vírus", "Uma peça do computador", "Um ecrã"], ["O que faz uma condição «se… então»?", "Executa instruções só se algo for verdade", "Apaga o programa", "Repete sempre", "Desliga o som"], ["Como se chama o processo de encontrar e corrigir erros num programa?", "Depuração (debugging)", "Compilação", "Impressão", "Instalação"]],
    [["O que é a inteligência artificial?", "Computadores que fazem tarefas que normalmente exigem inteligência humana", "Um tipo de cabo", "Um jogo", "Um vírus"], ["Um assistente virtual consegue…", "Responder a perguntas e executar pedidos", "Sentir fome", "Dormir", "Crescer"], ["Uma IA pode enganar-se. O que deves fazer com as respostas?", "Verificá-las noutras fontes", "Acreditar sempre", "Copiá-las sem ler", "Partilhá-las já"], ["Para aprender, uma IA precisa de…", "Muitos exemplos (dados)", "Dormir", "Comida", "Férias"], ["Qual destes é um exemplo de IA no dia a dia?", "As recomendações de vídeos", "Um cabo HDMI", "Uma tomada", "Uma caneta"]],
    [["O que significa «GPS»?", "Sistema de Posicionamento Global", "Grande Placa Solar", "Gerador de Programas", "Gravador de Sons"], ["Qual destes aparelhos usa Bluetooth para ligar sem fios?", "Auscultadores sem fios", "Uma cafeteira simples", "Um candeeiro normal", "Um rato com cabo"], ["O que é um QR code?", "Um código quadrado que se lê com a câmara", "Um tipo de teclado", "Um vírus", "Uma palavra-passe"], ["O que é o «streaming»?", "Ver ou ouvir conteúdo diretamente da Internet", "Guardar ficheiros no disco", "Imprimir fotografias", "Atualizar o computador"], ["O que são «dados móveis»?", "A ligação à Internet do telemóvel através da rede do operador", "As fotografias do telemóvel", "As aplicações de jogos", "Os contactos"]],
    [["Que pessoa é muitas vezes chamada a primeira programadora da história?", "Ada Lovelace", "Steve Jobs", "Bill Gates", "Mark Zuckerberg"], ["O que é o código binário?", "Um sistema que usa apenas 0 e 1", "Um código com 10 símbolos", "Um tipo de vírus", "Um jogo"], ["Para que serve o HTML?", "Criar a estrutura das páginas web", "Imprimir documentos", "Guardar vídeos", "Ligar ao Wi-Fi"], ["O que é um ciberataque?", "Um ataque feito através de computadores ou redes", "Uma tecla", "Um jogo", "Uma peça do computador"], ["O que significa a sigla «PDF»?", "Formato de documento portátil", "Programa de desenho final", "Pasta de dados fixos", "Ponto digital final"]]
];
const mqFmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' 🪙';

function gameMilionario() {
    stopRunner();
    const Q = MQ[lvl - 1], top = MQ_TOP[lvl - 1], steps = [.02, .05, .1, .3, 1].map(f => Math.round(top * f)), LET = 'ABCD';
    const S = g = { i: 0, sel: -1, locked: false, used: { f: 0, p: 0, t: 0 }, gone: [], opts: [], helps: 0, finished: false };
    $('game').innerHTML = `<div class="mq-wrap"><div class="mq-head"><span>RONDA ${lvl} · ${esc(MQ_TOPICS[lvl - 1]).toUpperCase()}</span><span>Prémio final: <b>${mqFmt(top)}</b></span></div>
    <div class="mq-main"><ol class="mq-ladder" id="mqLadder" aria-label="Escada de prémios"></ol>
    <div class="mq-board"><div class="mq-life" role="group" aria-label="Ajudas"><button id="mqF" title="Elimina duas respostas erradas">50 : 50</button><button id="mqP" title="Pergunta à plateia">📊 Plateia</button><button id="mqT" title="Liga ao Tiko Teko">🤖 Ligar ao Tiko</button></div>
    <div class="mq-q" id="mqQ" aria-live="polite"></div><div class="mq-opts" id="mqOpts"></div>
    <div class="mq-final"><button id="mqOk" class="primary hidden">✔ Resposta final!</button></div><div class="mq-info" id="mqInfo" role="status"></div></div></div></div>`;
    const info = h => { $('mqInfo').innerHTML = h };
    const okK = () => S.opts.findIndex(o => o.ok);
    const alive = () => [0, 1, 2, 3].filter(k => !S.gone.includes(k));
    function ladder() {
        $('mqLadder').innerHTML = steps.map((v, k) => `<li class="${k === S.i ? 'now' : k < S.i ? 'done' : ''}"><span>${k + 1}</span>${mqFmt(v)}</li>`).reverse().join('');
    }
    function show() {
        const q = Q[S.i]; S.opts = shuffled(q.slice(1).map((t, k) => ({ t, ok: k === 0 }))); S.sel = -1; S.locked = false; S.gone = [];
        $('mqQ').textContent = `Pergunta ${S.i + 1} de 5: ${q[0]}`;
        $('mqOpts').innerHTML = S.opts.map((o, k) => `<button class="mq-opt" data-k="${k}" aria-label="Opção ${LET[k]}: ${esc(o.t)}"><b>${LET[k]}</b> ${esc(o.t)}</button>`).join('');
        $('mqOk').classList.add('hidden'); info(''); ladder();
    }
    $('mqOpts').onclick = e => {
        const b = e.target.closest('.mq-opt'); if (!b || S.locked || b.disabled) return;
        S.sel = +b.dataset.k; $('mqOpts').querySelectorAll('.mq-opt').forEach(x => x.classList.toggle('sel', x === b)); $('mqOk').classList.remove('hidden'); info('Tens a certeza? Carrega em «Resposta final!»');
    };
    $('mqOk').onclick = () => {
        if (S.sel < 0 || S.locked) return; S.locked = true; $('mqOk').classList.add('hidden');
        const btns = [...$('mqOpts').querySelectorAll('.mq-opt')], o = S.opts[S.sel];
        btns.forEach((b, k) => { b.disabled = true; if (S.opts[k].ok) b.classList.add('right') });
        if (o.ok) {
            rbTone(660, .12);
            if (S.i < 4) { info(`✅ Certo! Já tens ${mqFmt(steps[S.i])} nesta ronda. <button id="mqNext" class="primary">Próxima pergunta →</button>`); $('mqNext').onclick = () => { S.i++; show() }; $('mqNext').focus() }
            else { if (!S.helps) p.noHelp = (p.noHelp || 0) + 1; ladder(); finish(`🏆 Ronda ${lvl} vencida! Ganhaste ${mqFmt(top)}${S.helps ? '' : ' · sem ajudas! 🌟'}`) }
        } else {
            btns[S.sel].classList.add('wrong'); rbTone(150, .3, 'sawtooth');
            feedback(`Ups! A resposta certa era «${S.opts[okK()].t}».`, true); info('😢 Não foi desta! <button id="mqRetry" class="primary">Tentar a ronda outra vez</button>'); $('mqRetry').onclick = gameMilionario; $('mqRetry').focus();
        }
    };
    function use(key, btn) { if (S.locked || S.used[key]) return false; S.used[key] = 1; S.helps++; $(btn).disabled = true; return true }
    $('mqF').onclick = () => {
        if (!use('f', 'mqF')) return;
        shuffled(alive().filter(k => !S.opts[k].ok)).slice(0, 2).forEach(k => { S.gone.push(k); const b = $('mqOpts').children[k]; b.disabled = true; b.classList.add('gone'); b.classList.remove('sel'); b.innerHTML = `<b>${LET[k]}</b> —` });
        if (S.gone.includes(S.sel)) { S.sel = -1; $('mqOk').classList.add('hidden') }
        info('50 : 50 usado! Ficaram só duas respostas possíveis.');
    };
    $('mqP').onclick = () => {
        if (!use('p', 'mqP')) return;
        const a = alive(), base = Math.max(.35, Math.min(.8, .8 - lvl * .025 - S.i * .04)), ok = okK();
        const w = a.map(k => k === ok ? base * 100 : (100 - base * 100) / Math.max(1, a.length - 1) * rbRand(.4, 1.6)), sum = w.reduce((x, y) => x + y, 0);
        const pc = w.map(x => Math.round(x / sum * 100)); pc[a.indexOf(ok)] += 100 - pc.reduce((x, y) => x + y, 0);
        info('📊 A plateia votou:<div class="mq-poll">' + a.map((k, j) => `<div><b>${LET[k]}</b><span class="mq-bar"><i style="width:${Math.max(0, pc[j])}%"></i></span>${Math.max(0, pc[j])}%</div>`).join('') + '</div>');
    };
    $('mqT').onclick = () => {
        if (!use('t', 'mqT')) return;
        const a = alive(), ok = okK(), pOk = Math.max(.55, .92 - lvl * .02 - S.i * .03), guess = Math.random() < pOk ? ok : shuffled(a.filter(k => k !== ok))[0];
        info(`🤖 <b>Tiko Teko:</b> «Hmm… acho que é a opção <b>${LET[guess]}</b>! Mas não tenho a certeza absoluta.»`);
    };
    S.hintFn = () => { const t = 'Elimina as respostas absurdas primeiro. Podes usar cada ajuda uma vez por ronda: 50:50, plateia ou ligar ao Tiko.'; feedback('💡 ' + t, false); info(t) };
    show();
}
/* ===== núcleo do «Constrói e Destrói» (física simples estilo Angry Birds; lógica pura) ===== */
const AB = { W: 800, H: 450, GROUND: 400, CELL: 24, G: .34, X0: 520, SX: 130, SY: 330, MAXV: 14 };
const AB_HP = { W: 3, S: 7, G: 1.2, B: .6, P: 3 };
function abBlock(k, c, r, w, h, x0) {
    const C = AB.CELL; return { k, hp: AB_HP[k], x: x0 + c * C, y: AB.GROUND - (r + h) * C, pw: w * C, ph: h * C, vy: 0, fall: false, y0: 0 };
}
function abParse(rows, x0 = AB.X0) {
    const out = [], n = rows.length;
    rows.forEach((row, i) => {
        const r = n - 1 - i; let c = 0;
        while (c < row.length) {
            const ch = row[c];
            if (ch === '.') { c++; continue }
            if (ch === ch.toLowerCase() && /[a-z]/.test(ch)) { let e = c; while (e < row.length && row[e] === ch) e++; out.push(abBlock(ch.toUpperCase(), c, r, e - c, 1, x0)); c = e; continue }
            out.push(abBlock(ch, c, r, 1, 1, x0)); c++;
        }
    });
    return out;
}
function abNew(blocks, shots) { return { blocks, shots: shots.slice(), proj: null, t: 0, dirty: true, pcDead: false, used: 0, boom: [], ev: [] } }
const abBugs = w => w.blocks.filter(b => b.k === 'B').length;
const abOverlapX = (a, b) => Math.min(a.x + a.pw, b.x + b.pw) - Math.max(a.x, b.x);
function abSettle(w) {
    const st = w.blocks.filter(b => !b.fall).sort((a, b) => (b.y + b.ph) - (a.y + a.ph)), ok = [];
    for (const b of st) {
        let sup = 0;
        if (b.y + b.ph >= AB.GROUND - .5) sup = b.pw;
        else for (const s of ok) if (s.k !== 'B' && Math.abs(s.y - (b.y + b.ph)) < 1.5) sup += Math.max(0, abOverlapX(b, s));
        if (sup >= b.pw / 2 - .1) ok.push(b); else { b.fall = true; b.vy = 0; b.y0 = b.y }
    }
}
function abKill(w, b) { w.blocks.splice(w.blocks.indexOf(b), 1); w.dirty = true; w.ev.push(b.k === 'B' ? 'bug' : 'block') }
function abHurt(w, b, d, p) {
    if (b.k === 'B') { abKill(w, b); return true }
    if (b.k === 'P') { b.hp -= d * .8; w.ev.push('pc'); if (b.hp <= 0) { w.pcDead = true; abKill(w, b); return true } return false }
    b.hp -= d; if (b.hp <= 0) { abKill(w, b); return true } return false;
}
function abLaunch(w, kind, angDeg, pow, from) {
    const a = angDeg * Math.PI / 180, v = pow / 100 * AB.MAXV, k = { r: [11, 1], h: [14, 1.9], b: [11, 1], e: [11, 1.3] }[kind];
    w.proj = { x: from ? from.x : AB.SX, y: from ? from.y : AB.SY, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, r: k[0], pw: k[1], kind, t: 0, still: 0, done: false, enemy: !!from };
    w.used++;
}
function abLaunchV(w, x, y, vx, vy, pw) { w.proj = { x, y, vx, vy, r: 11, pw: pw || .85, kind: 'e', t: 0, still: 0, done: false, enemy: true }; w.used++ }
/* tiro balístico: de (x0,y0) para (tx,ty) em T imagens */
function abAim(x0, y0, tx, ty, T) { return { vx: (tx - x0) / T, vy: (ty - y0 - AB.G * T * (T + 1) / 2) / T } }
function abExplode(w, p) {
    w.boom.push({ x: p.x, y: p.y, t: 14 });
    for (const b of w.blocks.slice()) {
        const cx = b.x + b.pw / 2, cy = b.y + b.ph / 2, d = Math.hypot(cx - p.x, cy - p.y);
        if (d < 75) { if (b.k === 'B') { if (d < 70) abKill(w, b) } else abHurt(w, b, 9 * (1 - d / 75), p) }
    }
    p.done = true;
}
function abStep(w) {
    w.t++;
    for (const b of w.blocks) if (b.fall) {
        b.vy += .42; const ny = b.y + b.vy; let landed = false;
        const cand = [];
        for (const s of w.blocks) {
            if (s === b || s.fall || abOverlapX(b, s) <= 1) continue;
            if (b.y + b.ph <= s.y + 1 && ny + b.ph >= s.y) { if (s.k === 'B') { abKill(w, s); continue } cand.push(s) }
        }
        if (cand.length) {
            const top = Math.min(...cand.map(s => s.y)), at = cand.filter(s => Math.abs(s.y - top) < 1.5);
            const sup = at.reduce((a, s) => a + Math.max(0, abOverlapX(b, s)), 0);
            if (sup >= b.pw / 2 - .1) { b.y = top - b.ph; landed = true }
            else { const cx = at.reduce((a, s) => a + s.x + s.pw / 2, 0) / at.length; b.x += (b.x + b.pw / 2 >= cx ? 1 : -1) * 3.2 }
        }
        if (!landed && ny + b.ph >= AB.GROUND) { b.y = AB.GROUND - b.ph; landed = true }
        if (landed) { b.fall = false; if (b.k === 'B' && b.y - b.y0 > 30) { abKill(w, b) } b.vy = 0; w.dirty = true } else if (!cand.length || b.fall) b.y = ny;
    }
    if (w.dirty) { w.dirty = false; abSettle(w) }
    const p = w.proj;
    if (p && !p.done) {
        p.t++; p.vy += AB.G; p.x += p.vx; p.y += p.vy;
        for (const b of w.blocks.slice()) {
            const cx = Math.max(b.x, Math.min(p.x, b.x + b.pw)), cy = Math.max(b.y, Math.min(p.y, b.y + b.ph)), dx = p.x - cx, dy = p.y - cy, d2 = dx * dx + dy * dy;
            if (d2 > p.r * p.r) continue;
            let nx, ny;
            if (d2 > .0001) { const d = Math.sqrt(d2); nx = dx / d; ny = dy / d; p.x += nx * (p.r - d); p.y += ny * (p.r - d) }
            else { const l = p.x - b.x, rr = b.x + b.pw - p.x, t = p.y - b.y, bt = b.y + b.ph - p.y, m = Math.min(l, rr, t, bt); if (m === l) { nx = -1; ny = 0 } else if (m === rr) { nx = 1; ny = 0 } else if (m === t) { nx = 0; ny = -1 } else { nx = 0; ny = 1 } }
            const vn = p.vx * nx + p.vy * ny;
            if (p.kind === 'b') { abExplode(w, p); break }
            const dead = vn < -1 ? abHurt(w, b, -vn * p.pw * .75 + Math.hypot(p.vx, p.vy) * .08, p) : false;
            if (dead) { p.vx *= .8; p.vy *= .8 }
            else if (vn < 0) { p.vx -= 1.25 * vn * nx; p.vy -= 1.25 * vn * ny; p.vx *= .9 }
        }
        if (p.y + p.r >= AB.GROUND) { p.y = AB.GROUND - p.r; if (p.kind === 'b') { abExplode(w, p) } else { if (Math.abs(p.vy) > 1.5) p.vy = -p.vy * .3; else p.vy = 0; p.vx *= .86 } }
        if (Math.abs(p.vx) < .2 && Math.abs(p.vy) < .5 && p.y + p.r >= AB.GROUND - 1) p.still++; else p.still = 0;
        if (p.still > 25 || p.t > 520 || p.x > AB.W + 60 || p.x < -60) p.done = true;
    }
    w.boom = w.boom.filter(e => --e.t > 0);
}
const abSettled = w => !w.blocks.some(b => b.fall) && !w.dirty;
function abRunShot(w, kind, ang, pow, maxT = 900) {
    abLaunch(w, kind, ang, pow); let k = 0;
    while (k++ < maxT) { abStep(w); if (w.proj.done && abSettled(w)) { if (w.t > 0) { w.proj = null; break } } }
    for (let i = 0; i < 60 && !abSettled(w); i++) abStep(w);
    w.proj = null;
}
const abClone = w => ({ ...w, blocks: w.blocks.map(b => ({ ...b })), shots: w.shots.slice(), proj: null, boom: [], ev: [] });
function abBestShot(w, kind) {
    let best = null;
    for (let a = 10; a <= 76; a += 4) for (let pw = 38; pw <= 100; pw += 8) {
        const c = abClone(w), before = abBugs(c); abRunShot(c, kind, a, pw);
        const sc = (before - abBugs(c)) * 1000 + (w.blocks.length - c.blocks.length);
        if (!best || sc > best.sc) best = { sc, c, a, pw };
    }
    return best;
}
function abGreedy(w0, kinds) {
    let w = abClone(w0), shots = 0;
    for (const kind of kinds) { if (!abBugs(w)) break; w = abBestShot(w, kind).c; shots++ }
    return { ok: !abBugs(w), shots, left: abBugs(w) };
}

/* ---------------------------------------------------------------------
   5) CONSTRÓI E DESTRÓI — estilo Angry Birds: destruir estruturas com uma
   fisga e construir defesas com blocos (24 níveis; construção nos 4, 8, 12…)
   --------------------------------------------------------------------- */
const AB_DESTROY = [{ "rows": [".....", ".W.BB", "SWWWW"], "kinds": ["r", "r", "r"] }, { "rows": [".....", ".....", "..B..", ".sss.", ".W.W.", ".W.W.", ".WBW."], "kinds": ["r", "r", "r"] }, { "rows": ["......", "......", "..B...", ".wwww.", ".W..W.", ".WB.W."], "kinds": ["r", "r", "r"] }, { "rows": [".....", "B.WWW", "WWWWS"], "kinds": ["r", "r", "r"] }, { "rows": ["....", "....", "BBW.", "WWSW"], "kinds": ["r", "r", "r"] }, { "rows": [".B....", "SS.BGG", "WWGSWW"], "kinds": ["r", "r", "r"] }, { "rows": [".....", ".....", "..B..", ".sss.", ".S.S.", ".SBS."], "kinds": ["r", "r", "h", "r"] }, { "rows": ["......", "......", "..BBB.", "WSWGSS"], "kinds": ["r", "r", "h", "r"] }, { "rows": ["......", ".B...B", ".W.B.S", "GSSGWW"], "kinds": ["r", "r", "h", "r"] }, { "rows": [".BB..B", "SGWBSW", "SSSWSG", "WWWWWS"], "kinds": ["r", "r", "h", "r"] }, { "rows": ["....B..", "BBWSG..", "SSSSSS.", "SSSSWSW"], "kinds": ["r", "r", "h", "r"] }, { "rows": [".......", ".....BW", "B...BGS", "SBSSSGW", "SGGWWSS"], "kinds": ["r", "r", "h", "r"] }, { "rows": [".B...", "BWWGB", "WWWSW", "SWWSS", "SWSSS"], "kinds": ["r", "h", "r", "b", "r"] }, { "rows": ["...B.B", "...GSS", ".BSWSS", "BSSSWW", "GWWSSS", "SSWSWG"], "kinds": ["r", "h", "r", "b", "r"] }, { "rows": ["...B....", "S.SSB..B", "SWGSWB.S", "SSSSSWWW", "WSSSSSWS", "SSGSSWWS"], "kinds": ["r", "h", "r", "b", "r"] }, { "rows": ["........", "..B.....", "BBGW.SBS", "SWSGWSSW", "WSSSGWSS"], "kinds": ["r", "h", "r", "b", "r"] }, { "rows": ["......", "......", "B..B..", "SSGSBB", "WSSSSW", "SSSSSS"], "kinds": ["r", "h", "r", "b", "r"] }, { "rows": [".......", ".......", "...B...", "..BWB..", "B.SSS.B", "SWSSSSS"], "kinds": ["r", "h", "r", "b", "r"] }];
const AB_BUILD = [{ "shots": [{ "T": 58 }], "counts": { "W": 6, "S": 2, "G": 0 }, "ep": 0.8, "sol": [{ "c": 2, "r": 0, "k": "W" }, { "c": 2, "r": 1, "k": "W" }, { "c": 2, "r": 2, "k": "W" }, { "c": 2, "r": 3, "k": "W" }, { "c": 2, "r": 4, "k": "W" }, { "c": 0, "r": 0, "k": "S" }, { "c": 0, "r": 1, "k": "S" }] }, { "shots": [{ "T": 58 }, { "T": 66 }], "counts": { "W": 6, "S": 4, "G": 2 }, "ep": 0.8, "sol": [{ "c": 2, "r": 0, "k": "W" }, { "c": 2, "r": 1, "k": "W" }, { "c": 2, "r": 2, "k": "W" }, { "c": 1, "r": 0, "k": "S" }, { "c": 1, "r": 1, "k": "S" }, { "c": 1, "r": 2, "k": "S" }, { "c": -1, "r": 2, "k": "S" }] }, { "shots": [{ "T": 58 }, { "T": 80 }], "counts": { "W": 6, "S": 6, "G": 2 }, "ep": 0.75, "sol": [{ "c": 2, "r": 0, "k": "S" }, { "c": 2, "r": 1, "k": "S" }, { "c": 2, "r": 2, "k": "S" }, { "c": 2, "r": 3, "k": "S" }, { "c": -1, "r": 2, "k": "S" }, { "c": -1, "r": 3, "k": "S" }] }, { "shots": [{ "T": 55 }, { "T": 70 }, { "T": 88 }], "counts": { "W": 6, "S": 8, "G": 2 }, "ep": 0.75, "sol": [{ "c": 0, "r": 0, "k": "S" }, { "c": 0, "r": 1, "k": "S" }, { "c": 0, "r": 2, "k": "S" }, { "c": 1, "r": 0, "k": "W" }, { "c": 1, "r": 1, "k": "W" }, { "c": 1, "r": 2, "k": "W" }, { "c": -1, "r": 2, "k": "S" }, { "c": -1, "r": 3, "k": "S" }] }, { "shots": [{ "T": 55 }, { "T": 66 }, { "T": 80 }, { "T": 94 }], "counts": { "W": 6, "S": 10, "G": 2 }, "ep": 0.7, "sol": [{ "c": 0, "r": 0, "k": "S" }, { "c": 0, "r": 1, "k": "S" }, { "c": 0, "r": 2, "k": "S" }, { "c": 0, "r": 3, "k": "S" }, { "c": 0, "r": 4, "k": "S" }, { "c": -1, "r": 2, "k": "S" }, { "c": -1, "r": 3, "k": "S" }, { "c": -1, "r": 4, "k": "S" }] }, { "shots": [{ "T": 52 }, { "T": 66 }, { "T": 82 }, { "T": 98 }], "counts": { "W": 8, "S": 10, "G": 3 }, "ep": 0.7, "sol": [{ "c": 0, "r": 0, "k": "S" }, { "c": 0, "r": 1, "k": "S" }, { "c": 0, "r": 2, "k": "S" }, { "c": 0, "r": 3, "k": "S" }, { "c": 0, "r": 4, "k": "S" }, { "c": -1, "r": 2, "k": "S" }, { "c": -1, "r": 3, "k": "S" }, { "c": -1, "r": 4, "k": "S" }] }];
const AB_BUILD_LV = [4, 8, 12, 16, 20, 24];
const AB_KIND = { r: ['🤖', 'Robô'], h: ['🦾', 'Robô pesado'], b: ['💣', 'Bomba'] };
const AB_COL = { W: '#c98f4a', S: '#9aa3b5', G: '#a8ecff', P: '#4a6cf7' };
const AB_NAME = { W: ['🟫', 'Madeira'], S: ['⬜', 'Pedra'], G: ['🟦', 'Vidro'] };

function gameBuild() {
    stopRunner();
    const bi = AB_BUILD_LV.indexOf(lvl), isB = bi >= 0, B = isB ? AB_BUILD[bi] : null;
    const D = isB ? null : AB_DESTROY[lvl - 1 - AB_BUILD_LV.filter(x => x < lvl).length];
    const { W, H, GROUND: GR, CELL: CL } = AB, CX = 168, PCX = 120, CANX = 770, CANY = 372;
    const S = g = { finished: false, raf: 0, over: false, phase: isB ? 'build' : 'aim', ang: 40, pow: 70, si: 0, ei: 0, wait: 0, settling: 0, lay: [], sel: 'W', left: isB ? { ...B.counts } : {}, ghost: false, drag: false, hover: null, w: null };
    const mkBuildWorld = () => { const bl = [abBlock('P', 0, 0, 2, 2, PCX)]; S.lay.forEach(b => bl.push(abBlock(b.k, b.c, b.r, 1, 1, CX))); return abNew(bl, []) };
    S.w = isB ? mkBuildWorld() : abNew(abParse(D.rows), D.kinds);
    const pal = isB ? ['W', 'S', 'G'].filter(k => B.counts[k] > 0).map(k => `<button data-t="${k}" aria-pressed="${k === 'W'}">${AB_NAME[k][0]} ${AB_NAME[k][1]} (<b id="abN${k}">${S.left[k]}</b>)</button>`).join('') : '';
    $('game').innerHTML = `<div class="vr-hud"><span>${isB ? '🖥️ Protege o PC do Tiko' : '🐞 Bugs: <b id="abBugs">0</b>'}</span><span id="abInfo"></span></div>
    <div class="vr-stage rb-stage"><canvas id="abCanvas" width="${W}" height="${H}" role="img" aria-label="${isB ? 'Constrói uma defesa de blocos para proteger o computador do Tiko' : 'Lança robôs com a fisga para destruir a estrutura e os bugs'}"></canvas></div>
    ${isB ? `<div class="ab-ctl" id="abPal" role="group" aria-label="Blocos">${pal}<button id="abGo" class="primary">▶ Atacar!</button><button id="abClear">🧹 Limpar</button></div>`
            : `<div class="ab-ctl"><label>Ângulo <input type="range" id="abAng" min="5" max="85" value="40" aria-label="Ângulo do tiro"> <b id="abAngV">40°</b></label><label>Força <input type="range" id="abPow" min="25" max="100" value="70" aria-label="Força do tiro"> <b id="abPowV">70%</b></label><button id="abFire" class="primary">🚀 Lançar!</button></div>`}
    <p class="pixel-note">${isB ? 'Toca numa casa livre para pôr o bloco escolhido (tem de ter apoio por baixo). Toca num bloco para o retirar. Depois carrega em Atacar! — os vírus vão disparar contra o PC.' : 'Puxa a fisga com o dedo ou o rato (ou usa os controlos de ângulo e força) e lança. Derruba as estruturas para destruir todos os bugs!'}</p>
    <p id="abMsg" class="rb-msg" role="status">${isB ? 'Constrói uma defesa e carrega em Atacar!' : 'Escolhe o ângulo e a força e lança!'}</p>
    <div class="runner-controls"><button id="abRestart">↻ RECOMEÇAR</button></div>`;
    const cv = $('abCanvas'), ctx = cv.getContext('2d'), msg = t => { $('abMsg').textContent = t };
    const info = () => { if (isB) $('abInfo').textContent = S.phase === 'enemy' ? '🦠 Os vírus atacam!' : `🧱 Blocos usados: ${S.lay.length}`; else { $('abBugs').textContent = abBugs(S.w); const k = D.kinds[S.si]; $('abInfo').textContent = k ? `Tiro ${S.si + 1}/${D.kinds.length}: ${AB_KIND[k][0]} ${AB_KIND[k][1]}` : '' } };
    const sync = () => { if (!isB) { $('abAng').value = S.ang; $('abPow').value = S.pow; $('abAngV').textContent = Math.round(S.ang) + '°'; $('abPowV').textContent = Math.round(S.pow) + '%' } };
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height } };
    const cellOf = p => ({ c: Math.floor((p.x - CX) / CL), r: Math.floor((GR - p.y) / CL) });
    const base = c => c < 0 ? 2 : 0;
    function lose(t) {
        S.over = !isB; feedback(t, true); msg(t); rbTone(150, .3, 'sawtooth');
        if (isB) { S.w = mkBuildWorld(); S.phase = 'build'; S.settling = 0; $('abPal').querySelectorAll('button').forEach(b => b.disabled = false); info() }
        else { $('abMsg').insertAdjacentHTML('beforeend', ' <button id="abTry" class="primary">Tentar novamente</button>'); $('abTry').onclick = gameBuild; $('abTry').focus() }
    }
    function win() {
        S.over = true; rbTone(880, .12); setTimeout(() => rbTone(1175, .2), 130);
        if (isB) { msg('🛡️ O PC ficou a salvo!'); finish(`🛡️ O PC do Tiko ficou a salvo! Construíste uma defesa com ${S.lay.length} blocos.`) }
        else { msg('💥 Bugs destruídos!'); finish(`💥 Destruíste todos os bugs com ${S.si} ${S.si === 1 ? 'tiro' : 'tiros'}!`) }
    }
    function afterShot() {
        const w = S.w;
        if (isB) {
            S.ei++; if (w.pcDead || !w.blocks.some(b => b.k === 'P')) { lose('💥 O computador do Tiko foi atingido! Constrói uma defesa mais forte.'); return }
            if (S.ei >= B.shots.length) { win(); return } S.wait = 40; return;
        }
        S.si++; if (!abBugs(w)) { win(); return }
        if (S.si >= D.kinds.length) { lose('Ficaste sem tiros e ainda há bugs vivos!'); return }
        S.phase = 'aim'; msg('Boa! Ainda há bugs. Lança outra vez!'); info();
    }
    function launchEnemy() { const sh = B.shots[S.ei], a = abAim(CANX, CANY, 144, 376, sh.T); abLaunchV(S.w, CANX, CANY, a.vx, a.vy, B.ep); rbTone(200, .15, 'sawtooth'); info() }
    function fire() {
        if (S.phase !== 'aim' || S.over) return; const kind = D.kinds[S.si]; abLaunch(S.w, kind, S.ang, S.pow); S.phase = 'fly'; rbTone(420, .12); msg('');
    }
    function tick() {
        if (S.over) return;
        if (S.phase === 'fly' || S.phase === 'enemy') {
            const w = S.w;
            if (S.phase === 'enemy' && !w.proj && S.settling === 0) { if (S.wait-- <= 0) launchEnemy() }
            abStep(w);
            if (w.proj && w.proj.done) { w.proj = null; S.settling = 25 }
            if (S.settling > 0 && !w.proj && abSettled(w) && --S.settling === 0) afterShot();
        }
    }
    function drawBlock(b) {
        if (b.k === 'B') { ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText('🐞', b.x + b.pw / 2, b.y + b.ph / 2 + 1); return }
        ctx.fillStyle = AB_COL[b.k]; rbRound(ctx, b.x + 1, b.y + 1, b.pw - 2, b.ph - 2, 4); ctx.fill(); ctx.strokeStyle = '#0007'; ctx.lineWidth = 2; ctx.stroke();
        if (b.k === 'P') { ctx.font = '36px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText('🖥️', b.x + b.pw / 2, b.y + b.ph / 2); return }
        const r = b.hp / AB_HP[b.k];
        if (r < .75) { ctx.strokeStyle = '#0008'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(b.x + 5, b.y + 6); ctx.lineTo(b.x + b.pw / 2, b.y + b.ph / 2); if (r < .4) ctx.lineTo(b.x + b.pw - 6, b.y + 7); ctx.stroke() }
    }
    function draw() {
        const w = S.w, sky = ctx.createLinearGradient(0, 0, 0, GR); sky.addColorStop(0, '#6ec6ff'); sky.addColorStop(1, '#d9f2ff'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#a5e08a'; ctx.beginPath(); ctx.ellipse(300, GR, 260, 70, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.ellipse(640, GR, 200, 90, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#5dbb53'; ctx.fillRect(0, GR, W, H - GR); ctx.fillStyle = '#3f9a3a'; ctx.fillRect(0, GR, W, 6);
        if (!isB) {
            ctx.fillStyle = '#7a4a22'; ctx.fillRect(AB.SX - 5, AB.SY + 10, 10, GR - AB.SY - 10); ctx.fillRect(AB.SX - 14, AB.SY, 8, 18); ctx.fillRect(AB.SX + 6, AB.SY, 8, 18);
            const k = D.kinds[S.si];
            if (S.phase === 'aim' && k) {
                const a = S.ang * Math.PI / 180, v = S.pow / 100 * AB.MAXV, bx = AB.SX - Math.cos(a) * S.pow * .5, by = AB.SY + Math.sin(a) * S.pow * .5;
                ctx.strokeStyle = '#3b2412'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(AB.SX - 12, AB.SY + 2); ctx.lineTo(bx, by); ctx.lineTo(AB.SX + 12, AB.SY + 2); ctx.stroke();
                ctx.fillStyle = '#fff9'; for (let t = 1; t < 90; t += 3) { const x = AB.SX + Math.cos(a) * v * t, y = AB.SY - Math.sin(a) * v * t + AB.G * t * (t + 1) / 2; if (y > GR) break; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill() }
                ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(AB_KIND[k][0], bx, by);
            }
            ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; D.kinds.forEach((kk, i) => { if (i > S.si) ctx.fillText(AB_KIND[kk][0], 28 + (i - S.si - 1) * 30, GR + 22) });
        } else { ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText('🦠', CANX, CANY - 4); ctx.fillStyle = '#555'; ctx.fillRect(CANX - 30, CANY + 18, 60, GR - CANY - 18) }
        if (isB && S.phase === 'build') {
            ctx.strokeStyle = '#ffffff88'; ctx.lineWidth = 1; for (let c = -2; c <= 8; c++) for (let r = base(c); r < base(c) + 7; r++) ctx.strokeRect(CX + c * CL + .5, GR - (r + 1) * CL + .5, CL - 1, CL - 1);
            if (S.hover && S.hover.c >= -2 && S.hover.c <= 8 && S.hover.r >= base(S.hover.c) && S.hover.r < base(S.hover.c) + 7) { ctx.fillStyle = '#ffffff88'; ctx.fillRect(CX + S.hover.c * CL, GR - (S.hover.r + 1) * CL, CL, CL) }
            if (S.ghost) { ctx.setLineDash([4, 3]); ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2; B.sol.forEach(b => ctx.strokeRect(CX + b.c * CL + 2, GR - (b.r + 1) * CL + 2, CL - 4, CL - 4)); ctx.setLineDash([]) }
        }
        w.blocks.forEach(drawBlock);
        const p = w.proj; if (p) { ctx.font = (p.kind === 'h' ? 32 : 26) + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(p.kind === 'e' ? '🦠' : AB_KIND[p.kind][0], p.x, p.y) }
        w.boom.forEach(e => { ctx.fillStyle = 'rgba(255,200,60,' + (e.t / 16) + ')'; ctx.beginPath(); ctx.arc(e.x, e.y, 75 * (1 - e.t / 16) + 10, 0, 7); ctx.fill() });
        ctx.textBaseline = 'alphabetic';
    }
    let last = 0, acc = 0;
    function loop(t) {
        if (g !== S) return; if (!last) last = t; acc += Math.min(60, t - last); last = t;
        while (acc >= 1000 / 60) { tick(); acc -= 1000 / 60 } draw(); info(); if (!S.over) S.raf = requestAnimationFrame(loop);
    }
    cv.addEventListener('pointerdown', e => {
        const p = pos(e);
        if (isB) {
            if (S.phase !== 'build') return; const { c, r } = cellOf(p); if (c < -2 || c > 8 || r < base(c) || r >= base(c) + 7) return;
            const at = S.lay.find(b => b.c === c && b.r === r);
            if (at) { S.lay.filter(b => b.c === c && b.r >= r).forEach(b => { S.left[b.k]++ }); S.lay = S.lay.filter(b => !(b.c === c && b.r >= r)); rbTone(300, .05) }
            else if (r === base(c) || S.lay.some(b => b.c === c && b.r === r - 1)) {
                if (S.left[S.sel] > 0) { S.left[S.sel]--; S.lay.push({ c, r, k: S.sel }); rbTone(520, .05) } else msg('Já não tens mais blocos desse tipo!')
            } else msg('O bloco precisa de apoio por baixo: põe-no em cima do chão, do PC ou de outro bloco.');
            ['W', 'S', 'G'].forEach(k => { const el = $('abN' + k); if (el) el.textContent = S.left[k] }); S.w = mkBuildWorld(); return;
        }
        if (S.phase === 'aim' && Math.hypot(p.x - AB.SX, p.y - AB.SY) < 70) { S.drag = true; cv.setPointerCapture(e.pointerId) }
    });
    cv.addEventListener('pointermove', e => {
        const p = pos(e);
        if (isB) { S.hover = cellOf(p); return }
        if (!S.drag) return; const dx = AB.SX - p.x, dy = AB.SY - p.y;
        S.ang = Math.max(5, Math.min(85, Math.atan2(dy, dx) * 180 / Math.PI)); S.pow = Math.max(25, Math.min(100, Math.hypot(dx, dy) / 80 * 100)); sync();
    });
    cv.addEventListener('pointerup', () => { if (S.drag) { S.drag = false; fire() } });
    cv.addEventListener('pointerleave', () => { S.hover = null });
    if (isB) {
        $('abPal').addEventListener('click', e => {
            const b = e.target.closest('button[data-t]'); if (!b || S.phase !== 'build') return; S.sel = b.dataset.t;
            $('abPal').querySelectorAll('button[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        });
        $('abClear').onclick = () => { if (S.phase !== 'build') return; S.lay.forEach(b => S.left[b.k]++); S.lay = [];['W', 'S', 'G'].forEach(k => { const el = $('abN' + k); if (el) el.textContent = S.left[k] }); S.w = mkBuildWorld() };
        $('abGo').onclick = () => {
            if (S.phase !== 'build') return; if (!S.lay.length) { msg('Constrói primeiro alguma defesa!'); return }
            S.w = mkBuildWorld(); S.phase = 'enemy'; S.ei = 0; S.wait = 40; S.settling = 0; msg('Os vírus estão a atacar! 🦠'); $('abPal').querySelectorAll('button').forEach(b => b.disabled = true);
        };
        S.hintFn = () => { S.ghost = !S.ghost; const t = S.ghost ? '💡 Mostrei a tracejado uma defesa que funciona. Podes fazer diferente!' : 'Dica escondida.'; feedback(t, false); msg(t) };
    } else {
        $('abAng').oninput = e => { S.ang = +e.target.value; sync() }; $('abPow').oninput = e => { S.pow = +e.target.value; sync() };
        $('abFire').onclick = fire;
        S.hintFn = () => {
            if (S.phase !== 'aim') return; const k = D.kinds[S.si]; if (!k) return; const b = abBestShot(S.w, k);
            S.ang = b.a; S.pow = b.pw; sync(); const t = `💡 Experimenta ângulo ${b.a}° e força ${b.pw}%.`; feedback(t, false); msg(t);
        };
    }
    $('abRestart').onclick = gameBuild; sync(); draw(); info(); S.raf = requestAnimationFrame(loop);
}

/* ---------------------------------------------------------------------
   6) JOGO DO GALO — contra o Tiko Teko (24 níveis)
   --------------------------------------------------------------------- */
const GA_ERR = [.85, .8, .75, .7, .65, .6, .55, .5, .45, .4, .36, .32, .28, .24, .2, .17, .14, .11, 0, 0, 0, 0, 0, 0];
const GA_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const gaGoal = l => l <= 8 ? 2 : l <= 16 ? 3 : 4;
function gaWinner(b) { for (const [a, c, d] of GA_LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'D' : null }
function gaScore(b, turn, me) {
    const w = gaWinner(b); if (w) return w === 'D' ? 0 : w === me ? 1 : -1;
    const other = turn === 'X' ? 'O' : 'X'; let best = turn === me ? -2 : 2;
    for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = turn; const s = gaScore(b, other, me); b[i] = null; best = turn === me ? Math.max(best, s) : Math.min(best, s) }
    return best;
}
function gaBest(b, me) {
    const other = me === 'X' ? 'O' : 'X', sc = [];
    for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = me; sc.push([i, gaScore(b, other, me)]); b[i] = null }
    const m = Math.max(...sc.map(x => x[1])); return sc.filter(x => x[1] === m).map(x => x[0]);
}
function gaMove(b, err) {
    const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    if (Math.random() < err) return free[Math.floor(Math.random() * free.length)];
    const best = gaBest(b, 'O'); return best[Math.floor(Math.random() * best.length)];
}
const GA_SAY = {
    start: ['Vamos jogar! Eu sou o ⭕.', 'Prepara-te, humano! 🤖', 'Que comece o jogo do galo!'],
    move: ['Hmm… boa jogada!', 'Estou a pensar… 🤔', 'A minha vez!', 'Interessante…'],
    win: ['Ganhei! 😎 Queres a desforra?', 'Fui mais rápido desta vez! 🤖'],
    lose: ['Ganhaste! Parabéns! 👏', 'Boa! Foste melhor do que eu! 🏆'],
    draw: ['Empate! Jogas muito bem! 🤝', 'Ninguém ganhou desta vez!']
};
const gaPick = k => GA_SAY[k][Math.floor(Math.random() * GA_SAY[k].length)];

function gameGalo() {
    stopRunner();
    const err = GA_ERR[lvl - 1], goal = gaGoal(lvl);
    const S = g = { finished: false, b: Array(9).fill(null), pts: 0, games: 0, over: false, turn: 'X', hl: -1, wait: false };
    $('game').innerHTML = `<div class="ga-wrap"><div class="ga-top"><div class="ga-tiko"><img src="TIKO_TECO.png" alt="Tiko Teko, o teu adversário" width="96"><p class="ga-say" id="gaSay" role="status"></p></div>
    <div><div class="ga-board" id="gaBoard" role="group" aria-label="Tabuleiro do jogo do galo">${Array.from({ length: 9 }, (_, i) => `<button class="ga-cell" data-i="${i}" aria-label="Casa ${i + 1}, vazia"></button>`).join('')}</div></div></div>
    <p class="ga-stat" id="gaStat" aria-live="polite"></p>
    <p class="pixel-note">Tu jogas com ❌ e o Tiko Teko com ⭕. Vitória = 2 pontos · empate = 1 ponto. Junta ${goal} pontos para passar de nível${err === 0 ? ' — o Tiko joga na perfeição: não percas!' : '.'}</p>
    <div class="runner-controls"><button id="gaNext" class="primary hidden">▶ Jogar outra vez</button><button id="gaRestart">↻ RECOMEÇAR O NÍVEL</button></div></div>`;
    const cells = () => [...$('gaBoard').querySelectorAll('.ga-cell')], say = t => { $('gaSay').textContent = t };
    function paint() {
        cells().forEach((el, i) => { const v = S.b[i]; el.textContent = v === 'X' ? '❌' : v === 'O' ? '⭕' : ''; el.disabled = !!v || S.over || S.turn !== 'X'; el.classList.toggle('hint', S.hl === i); el.setAttribute('aria-label', `Casa ${i + 1}, ${v === 'X' ? 'tua (X)' : v === 'O' ? 'do Tiko (O)' : 'vazia'}`) });
        $('gaStat').textContent = `⭐ Pontos: ${S.pts}/${goal} · 🎮 Jogos: ${S.games}`;
    }
    function endGame() {
        const w = gaWinner(S.b); S.over = true; S.turn = '-'; S.games++;
        if (w === 'X') { S.pts += 2; say(gaPick('lose')); rbTone(880, .12) } else if (w === 'D') { S.pts += 1; say(gaPick('draw')) } else { say(gaPick('win')); feedback('O Tiko ganhou este jogo. Tenta outra vez!', true); rbTone(150, .25, 'sawtooth') }
        paint();
        if (S.pts >= goal) { finish(`🎉 Venceste o Tiko Teko neste nível com ${S.pts} pontos em ${S.games} ${S.games === 1 ? 'jogo' : 'jogos'}!`); return }
        $('gaNext').classList.remove('hidden'); $('gaNext').focus();
    }
    function tiko() {
        S.wait = true; paint();
        setTimeout(() => {
            if (g !== S || S.over) return; const i = gaMove(S.b, err); S.b[i] = 'O'; S.wait = false; rbTone(300, .08);
            if (gaWinner(S.b)) { endGame(); return } S.turn = 'X'; say(gaPick('move')); paint();
        }, 600);
    }
    function newGame() {
        S.b = Array(9).fill(null); S.over = false; S.hl = -1; $('gaNext').classList.add('hidden'); say(gaPick('start'));
        if (S.games % 2 === 1) { S.turn = 'O'; tiko() } else { S.turn = 'X'; paint() }
    }
    $('gaBoard').addEventListener('click', e => {
        const el = e.target.closest('.ga-cell'); if (!el || S.over || S.turn !== 'X') return; const i = +el.dataset.i; if (S.b[i]) return;
        S.b[i] = 'X'; S.hl = -1; rbTone(520, .06); if (gaWinner(S.b)) { endGame(); return } S.turn = 'O'; tiko();
    });
    $('gaNext').onclick = newGame; $('gaRestart').onclick = gameGalo;
    S.hintFn = () => { if (S.over || S.turn !== 'X') return; const best = gaBest(S.b, 'X'); S.hl = best[Math.floor(Math.random() * best.length)]; paint(); const t = `💡 Experimenta a casa ${S.hl + 1}.`; feedback(t, false); say(t) };
    newGame();
}

/* ---------------------------------------------------------------------
   7) PROCURA AS TECLAS — atividade: encontrar teclas e transcrever textos
   --------------------------------------------------------------------- */
const KH_TEXTS = [
    ['Fila do meio', 'asdf jklç asdf jklç'], ['Fila de cima', 'qwer tyui op qwer tyui op'], ['Fila de baixo', 'zxcv bnm zxcv bnm'],
    ['Palavras de TIC', 'rato teclado ecrã monitor'], ['Mais palavras', 'internet wifi router email'], ['Maiúsculas e pontuação', 'Olá! Eu sou o Tiko Teko.'],
    ['O computador', 'O computador tem teclado, rato e monitor.'], ['A Internet', 'A Internet liga computadores de todo o mundo.'], ['Segurança', 'Uma palavra-passe forte tem letras, números e símbolos!'],
    ['Robótica', 'Os robôs usam sensores para ver o mundo e motores para se mexerem.'], ['Ficheiros', 'Cada ficheiro tem um nome e uma extensão, como foto.jpg ou texto.docx.'],
    ['Texto final', 'A tecnologia ajuda-nos todos os dias: pesquisamos na Internet, falamos com amigos e aprendemos coisas novas. Mas devemos usá-la com cuidado e fazer pausas!']
];
const KH_ROWS = [['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', "'"], ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ç'], ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '-']];
const KH_SHIFT = { '!': '1', '"': '2', '/': '7', '(': '8', ')': '9', '=': '0', '?': "'", ':': '.', ';': ',', '_': '-' };
const khBase = c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function khMatch(typed, expect) {
    if (typed === expect) return true;
    if (expect.toLowerCase() === 'ç') return false;
    const e = khBase(expect); if (e === expect) return false;               // só aceita a letra sem acento quando o texto tem acento
    return typed === e && (typed === typed.toUpperCase()) === (expect === expect.toUpperCase());
}
function gameKeyHunt() {
    stopRunner();
    const [title, text] = KH_TEXTS[lvl - 1], chars = [...text];
    const S = g = { finished: false, i: 0, ok: 0, bad: 0, t0: 0, shift: false, hint: false, wrongHere: false, over: false };
    const mode = lvl <= 6 ? 'sempre' : lvl <= 9 ? 'erro' : 'dica';
    const keyBtn = ch => `<button class="kh-key" data-ch="${ch}" tabindex="-1" aria-label="Tecla ${ch.toUpperCase()}">${ch.toUpperCase()}</button>`;
    $('game').innerHTML = `<div class="kh-wrap"><p class="kh-title">⌨️ <b>${esc(title)}</b> — transcreve o texto. ${mode === 'sempre' ? 'A tecla seguinte acende-se.' : mode === 'erro' ? 'A tecla só se acende se errares.' : 'Desta vez procura as teclas sozinho! (Há o botão de dica.)'}</p>
    <div class="kh-text" id="khText" aria-live="off"></div>
    <div class="kh-board" id="khBoard" role="group" aria-label="Teclado no ecrã">${KH_ROWS.map(r => `<div class="kh-row">${r.map(keyBtn).join('')}</div>`).join('')}<div class="kh-row"><button class="kh-key kh-shift" data-ch="shift" tabindex="-1">⇧ Shift</button><button class="kh-key kh-space" data-ch=" " tabindex="-1">Espaço</button></div></div>
    <p class="kh-stat" id="khStat" role="status"></p><p class="pixel-note">Podes escrever no teclado do computador ou tocar nas teclas do ecrã. Para letras com acento podes usar a letra sem acento.</p>
    <div class="runner-controls"><button id="khRestart">↻ RECOMEÇAR</button></div></div>`;
    const need = () => { const ch = chars[S.i]; if (ch === undefined) return null; const sh = ch !== ch.toLowerCase() || KH_SHIFT[ch]; const base = KH_SHIFT[ch] || (ch.toLowerCase() === 'ç' ? 'ç' : khBase(ch).toLowerCase()); return { base, shift: !!sh } };
    function paint(flash) {
        $('khText').innerHTML = chars.map((c, i) => `<span class="${i < S.i ? 'done' : i === S.i ? 'cur' : ''}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
        const n = need(), show = n && (mode === 'sempre' || (mode === 'erro' && S.wrongHere) || (mode === 'dica' && S.hint));
        $('khBoard').querySelectorAll('.kh-key').forEach(k => { const ch = k.dataset.ch; k.classList.toggle('want', !!show && ((ch === n.base) || (ch === 'shift' && n.shift))); k.classList.toggle('shift-on', ch === 'shift' && S.shift); k.classList.toggle('bad', flash === ch) });
        const secs = S.t0 ? Math.round((Date.now() - S.t0) / 1000) : 0;
        $('khStat').textContent = `Letras: ${S.i}/${chars.length} · Erros: ${S.bad}${S.t0 ? ' · ⏱️ ' + secs + ' s' : ''}`;
    }
    function done() {
        S.over = true; window._dzKey = null; const secs = Math.max(1, (Date.now() - S.t0) / 1000), acc = Math.round(S.ok / (S.ok + S.bad) * 100), wpm = Math.round(chars.length / 5 / (secs / 60));
        if (acc < 70) { feedback(`Precisão de ${acc}%. Precisas de pelo menos 70% — tenta outra vez!`, true); $('khStat').insertAdjacentHTML('beforeend', ' <button id="khTry" class="primary">Tentar novamente</button>'); $('khTry').onclick = gameKeyHunt; $('khTry').focus(); return }
        rbTone(880, .12); finish(`Texto transcrito! ⏱️ ${Math.round(secs)} s · ${wpm} palavras por minuto · ${acc}% de precisão.`);
    }
    function type(ch) {
        if (S.over) return; if (!S.t0) S.t0 = Date.now(); const exp = chars[S.i];
        if (khMatch(ch, exp)) { S.ok++; S.i++; S.wrongHere = false; S.hint = false; S.shift = false; rbTone(500 + (S.i % 8) * 40, .04); if (S.i >= chars.length) { paint(); done(); return } paint() }
        else { S.bad++; mistakes++; S.wrongHere = true; rbTone(150, .1, 'sawtooth'); paint(khBase(ch).toLowerCase()) }
    }
    window._dzKey = (e, down) => { if (!down || S.over) return; if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); type(e.key) } };
    $('khBoard').addEventListener('click', e => {
        const b = e.target.closest('.kh-key'); if (!b || S.over) return; const ch = b.dataset.ch;
        if (ch === 'shift') { S.shift = !S.shift; paint(); return }
        const n = need(), exp = chars[S.i]; let out = ch;
        if (S.shift) { out = ch.toUpperCase(); const sym = Object.keys(KH_SHIFT).find(k => KH_SHIFT[k] === ch); if (sym && sym === exp) out = sym }
        S.shift = false; type(out);
    });
    S.hintFn = () => { if (S.over) return; S.hint = true; paint(); const n = need(); const t = n ? `💡 A próxima tecla é «${chars[S.i] === ' ' ? 'Espaço' : chars[S.i]}»${n.shift ? ' (com Shift)' : ''}.` : ''; feedback(t, false) };
    $('khRestart').onclick = gameKeyHunt; paint();
}
