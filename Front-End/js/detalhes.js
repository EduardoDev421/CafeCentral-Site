// =====================================================
// CONFIGURAÇÃO: confira estes dois valores com o seu projeto
// =====================================================
// Caminho do JSON de produtos, relativo à pasta pages/ (onde fica o detalhes.html)
const JSON_URL = "../data/cardapio.json";

// Chave do localStorage onde o carrinho é guardado (a mesma que o carrinho.js lê)
const CHAVE_CARRINHO = "carrinho";
// =====================================================

const ROTULOS = {
    cafe: "Café",
    bebida: "Bebida",
    lanche: "Lanche",
    sobremesa: "Sobremesa",
    quente: "Quente",
    gelado: "Gelado",
    doce: "Doce",
    salgado: "Salgado"
};

const mensagem = document.getElementById("mensagemDetalhes");
const conteudo = document.getElementById("conteudoCardapio");
const migalhaProduto = document.getElementById("migalhaProduto");

let produtos = [];
let produto = null;

// ----- utilidades -----
const rotulo = (valor) => ROTULOS[valor] || valor;

const moeda = (valor) =>
    Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// evita que texto do JSON seja interpretado como HTML
function esc(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
}

function mostrarErro(html) {
    conteudo.hidden = true;
    mensagem.hidden = false;
    mensagem.innerHTML = html;
}

// ----- carrinho -----
function lerCarrinho() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
    } catch {
        return [];
    }
}

function adicionarAoCarrinho(item, quantidade) {
    const carrinho = lerCarrinho();
    const existente = carrinho.find((p) => p.id === item.id);

    if (existente) {
        existente.quantidade = (existente.quantidade || 1) + quantidade;
    } else {
        carrinho.push({
            id: item.id,
            titulo: item.titulo,
            preco: item.preco,
            img: item.img,
            quantidade
        });
    }

    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
}

// ----- produtos relacionados: mesmo tipo primeiro, depois mesma categoria -----
function buscarRelacionados(atual) {
    const pontos = (p) => (p.tipo === atual.tipo ? 2 : 0) + (p.categoria === atual.categoria ? 1 : 0);

    return produtos
        .filter((p) => p.id !== atual.id)
        .sort((a, b) => pontos(b) - pontos(a))
        .slice(0, 4);
}

// ----- desenho da página -----
function cartaoRelacionado(p) {
    const link = `detalhes.html?id=${encodeURIComponent(p.id)}`;

    return `
        <div class="relCard">
            <a href="${link}">
                <img src="${esc(p.img)}" alt="${esc(p.titulo)}">
            </a>
            <div class="relInfo">
                <div>
                    <h3><a href="${link}">${esc(p.titulo)}</a></h3>
                    <p class="relPreco">${moeda(p.preco)}</p>
                </div>
                <button type="button" class="btnRelCarrinho" data-acao="rapido" data-id="${esc(p.id)}"
                    aria-label="Adicionar ${esc(p.titulo)} ao carrinho">
                    <img src="../img/Icones/IconeCarrinho.svg" alt="">
                </button>
            </div>
        </div>`;
}

function desenhar() {
    const relacionados = buscarRelacionados(produto);

    document.title = `${produto.titulo} - Café Central`;
    migalhaProduto.textContent = produto.titulo;

    conteudo.innerHTML = `
        <div class="detalheTopo">
            <div class="detalheImagem">
                <img src="${esc(produto.img)}" alt="${esc(produto.titulo)}">
            </div>

            <div class="detalheInfo">
                <span class="detalheTag">${esc(rotulo(produto.tipo))}</span>
                <h1>${esc(produto.titulo)}</h1>
                <p class="detalheDesc">${esc(produto.desc)}</p>
                <p class="detalhePreco">${moeda(produto.preco)}</p>

                <div class="detalheAcoes">
                    <div class="quantidade">
                        <button type="button" data-acao="menos" aria-label="Diminuir quantidade">−</button>
                        <input type="number" id="quantidade" value="1" min="1" max="99" aria-label="Quantidade">
                        <button type="button" data-acao="mais" aria-label="Aumentar quantidade">+</button>
                    </div>

                    <button type="button" class="btnAdicionar" data-acao="adicionar">
                        <img src="../img/Icones/IconeCarrinho.svg" alt="">
                        <span>Adicionar ao Carrinho</span>
                    </button>
                </div>
            </div>
        </div>

        <ul class="detalheFaixa">
            <li>
                <span class="faixaRotulo">Tipo</span>
                <span class="faixaValor">${esc(rotulo(produto.tipo))}</span>
            </li>
            <li>
                <span class="faixaRotulo">Categoria</span>
                <span class="faixaValor">${esc(rotulo(produto.categoria))}</span>
            </li>
        </ul>

        ${relacionados.length ? `
        <section class="relacionados">
            <h2>Produtos Relacionados</h2>
            <div class="relacionadosCards">
                ${relacionados.map(cartaoRelacionado).join("")}
            </div>
        </section>` : ""}
    `;

    mensagem.hidden = true;
    conteudo.hidden = false;
}

// ----- cliques (um só ouvinte para a página inteira) -----
function lerQuantidade() {
    const campo = document.getElementById("quantidade");
    const valor = parseInt(campo.value, 10);
    return Number.isNaN(valor) ? 1 : Math.min(99, Math.max(1, valor));
}

conteudo.addEventListener("click", (evento) => {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) return;

    const campo = document.getElementById("quantidade");
    const acao = botao.dataset.acao;

    if (acao === "menos") {
        campo.value = Math.max(1, lerQuantidade() - 1);
    } else if (acao === "mais") {
        campo.value = Math.min(99, lerQuantidade() + 1);
    } else if (acao === "adicionar") {
        adicionarAoCarrinho(produto, lerQuantidade());

        const texto = botao.querySelector("span");
        texto.textContent = "Adicionado ao carrinho ✓";
        setTimeout(() => { texto.textContent = "Adicionar ao Carrinho"; }, 1500);
    } else if (acao === "rapido") {
        const item = produtos.find((p) => String(p.id) === botao.dataset.id);
        if (item) adicionarAoCarrinho(item, 1);
    }
});

// ----- início -----
async function iniciar() {
    const id = new URLSearchParams(window.location.search).get("id");

    if (!id) {
        mostrarErro('Nenhum produto foi escolhido. <a href="cardapio.html">Voltar ao cardápio</a>');
        return;
    }

    try {
        const resposta = await fetch(JSON_URL);
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        produtos = await resposta.json();
    } catch (erro) {
        console.error("Erro ao carregar os produtos:", erro);
        mostrarErro("Não foi possível carregar o produto agora. Tente novamente em instantes.");
        return;
    }

    produto = produtos.find((p) => String(p.id) === id);

    if (!produto) {
        mostrarErro('Produto não encontrado. <a href="cardapio.html">Voltar ao cardápio</a>');
        return;
    }

    desenhar();
}

iniciar();