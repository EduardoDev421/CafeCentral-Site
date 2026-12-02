// IDs dos produtos que aparecem em destaque (iguais aos do JSON principal)
const IDS_DESTAQUES = [9, 10, 11, 12];

const listaDestaques = document.getElementById("ListaProdutosDestaques");

function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function ajustarCaminho(caminho) {
    return caminho.replace(/^\.\.\//, "");
}

function criarCard(produto) {
    const linkDetalhes = `pages/detalhes.html?id=${produto.id}`;

    return `
        <div class="card">
            <a class="cardImagem" href="${linkDetalhes}">
                <img
                    src="${ajustarCaminho(produto.img)}"
                    alt="${produto.titulo}"
                    width="300"
                    height="300"
                    loading="lazy"
                >
            </a>

            <div class="cardInfo">
                <div>
                    <h3><a class="cardTitulo" href="${linkDetalhes}">${produto.titulo}</a></h3>
                    <p class="preco">${formatarPreco(produto.preco)}</p>
                </div>

                <button
                    type="button"
                    class="btn-carrinho"
                    data-id="${produto.id}"
                    aria-label="Adicionar ${produto.titulo} ao carrinho"
                >
                    <img src="img/Icones/IconeCarrinho.svg" alt="" width="24" height="24">
                </button>
            </div>
        </div>
    `;
}

// ---------- Carrinho (localStorage) ----------
function adicionarAoCarrinho(id, produtos) {
    const produto = produtos.find(p => p.id === id);
    if (!produto) return;

    const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    const item = carrinho.find(i => i.id === id);

    if (item) {
        item.quantidade += 1;
    } else {
        carrinho.push({ id: produto.id, titulo: produto.titulo, preco: produto.preco, quantidade: 1 });
    }

    localStorage.setItem("carrinho", JSON.stringify(carrinho));
    alert(`${produto.titulo} foi adicionado ao carrinho!`);
}

// ---------- Carregamento ----------
async function carregarDestaques() {
    if (!listaDestaques) {
        console.error("Lista de produtos em destaque não encontrada!");
        return;
    }

    try {
        const resposta = await fetch("data/cardapio.json");
        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

        const produtos = await resposta.json();
        const destaques = IDS_DESTAQUES
            .map(id => produtos.find(p => p.id === id))
            .filter(Boolean);

        listaDestaques.innerHTML = destaques.map(criarCard).join("");

        // Um único listener (delegação de eventos) no lugar de onclick inline
        listaDestaques.addEventListener("click", evento => {
            const botao = evento.target.closest(".btn-carrinho");
            if (botao) adicionarAoCarrinho(Number(botao.dataset.id), produtos);
        });
    } catch (erro) {
        console.error("Falha ao carregar os destaques:", erro);
        listaDestaques.innerHTML = "<p>Não foi possível carregar os produtos no momento.</p>";
    }
}

carregarDestaques();