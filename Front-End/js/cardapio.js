const BuscarItens = document.getElementById("BuscarItens");
const filtroTipo = document.getElementById("filtroTipo");
const filtroCategoria = document.getElementById("filtroCategoria");
const ordenacao = document.getElementById("ordenacao");
const ListaItens = document.getElementById("ListaItens");

let produtosCardapio = [];

const formatarPreco = (v) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// ---------- Carrinho (mesmo formato do destaques.js e carrinho.js) ----------
function adicionarAoCarrinho(id) {
    const produto = produtosCardapio.find(p => p.id === id);
    if (!produto) return;

    const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    const item = carrinho.find(i => i.id === id);

    if (item) {
        item.quantidade += 1;
    } else {
        carrinho.push({
            id: produto.id,
            titulo: produto.titulo,
            preco: produto.preco,
            quantidade: 1
        });
    }

    localStorage.setItem("carrinho", JSON.stringify(carrinho));

    const quantidade = carrinho.find(i => i.id === id).quantidade;
    mostrarToastCarrinho(produto, quantidade);
}

// ---------- Exibição ----------
function mostrarProdutos(produtos) {
    if (produtos.length === 0) {
        ListaItens.innerHTML = `
            <div class="nenhumProduto">
                <h3>Nenhum produto encontrado</h3>
                <p>Não encontramos produtos para os filtros selecionados.</p>
            </div>`;
        return;
    }

    ListaItens.innerHTML = produtos.map(item => `
        <div class="card">
            <div class="cardImg">
                <img src="${item.img}" alt="${item.titulo}">
            </div>

            <div class="cardinfo">
                <h3>${item.titulo}</h3>
                <p>${item.desc}</p>
                <span class="preco">${formatarPreco(item.preco)}</span>

                <div class="cardBotoes">
                    <a class="btndetalhes" href="detalhes.html?id=${item.id}">Ver detalhes</a>
                    <button type="button" class="btncarrinho" data-id="${item.id}">Adicionar</button>
                </div>
            </div>
        </div>
    `).join("");
}

// ---------- Filtros ----------
function aplicarFiltro() {
    const busca = BuscarItens.value.trim().toLowerCase();
    let resultado = [...produtosCardapio];

    if (busca) {
        resultado = resultado.filter(i =>
            i.titulo.toLowerCase().includes(busca) ||
            i.desc.toLowerCase().includes(busca)
        );
    }
    if (filtroTipo.value) {
        resultado = resultado.filter(i => i.tipo === filtroTipo.value);
    }
    if (filtroCategoria.value) {
        resultado = resultado.filter(i => i.categoria === filtroCategoria.value);
    }

    switch (ordenacao.value) {
        case "menor-preco": resultado.sort((a, b) => a.preco - b.preco); break;
        case "maior-preco": resultado.sort((a, b) => b.preco - a.preco); break;
        case "az":          resultado.sort((a, b) => a.titulo.localeCompare(b.titulo)); break;
        case "za":          resultado.sort((a, b) => b.titulo.localeCompare(a.titulo)); break;
    }

    mostrarProdutos(resultado);
}

[filtroTipo, filtroCategoria, ordenacao].forEach(el =>
    el.addEventListener("change", aplicarFiltro)
);
BuscarItens.addEventListener("input", aplicarFiltro);

// Um único listener para todos os botões "Adicionar"
ListaItens.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".btncarrinho");
    if (botao) adicionarAoCarrinho(Number(botao.dataset.id));
});

// ---------- Carregamento ----------
async function iniciar() {
    // Exige login para ver o cardápio
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) {
        window.location.href = "login.html";
        return;
    }

    try {
        const resposta = await fetch("../data/cardapio.json");
        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

        produtosCardapio = await resposta.json();
        aplicarFiltro();
    } catch (erro) {
        console.error("Falha ao carregar o cardápio:", erro);
        ListaItens.innerHTML = "<p>Não foi possível carregar o cardápio.</p>";
    }
}

iniciar();