const lista = document.getElementById("listaCarrinho");
const elSubtotal = document.getElementById("valorSubtotal");
const elTotal = document.getElementById("valorTotal");

let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
let catalogo = [];

const formatarPreco = (v) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function salvar() {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function imagemDoProduto(id) {
    const produto = catalogo.find(p => p.id === id);
    return produto ? produto.img : ""; // o JSON já usa ../img/, correto dentro de /pages
}

function renderizar() {
    if (carrinho.length === 0) {
        lista.innerHTML = `
            <div class="carrinho-vazio">
                <h2>Seu carrinho está vazio</h2>
                <p>Que tal conhecer o nosso cardápio?</p>
            </div>`;
        elSubtotal.textContent = formatarPreco(0);
        elTotal.textContent = formatarPreco(0);
        return;
    }

    lista.innerHTML = carrinho.map(item => `
        <article class="produtoCarrinho">
            <img src="${imagemDoProduto(item.id)}" alt="${item.titulo}" width="100" height="100">

            <div class="informacoes">
                <h3>${item.titulo}</h3>
                <p>${formatarPreco(item.preco)} / unidade</p>

                <div class="quantidade">
                    <button type="button" data-acao="menos" data-id="${item.id}"
                            aria-label="Diminuir quantidade de ${item.titulo}">−</button>
                    <span>${item.quantidade}</span>
                    <button type="button" data-acao="mais" data-id="${item.id}"
                            aria-label="Aumentar quantidade de ${item.titulo}">+</button>
                </div>

                <p class="subtotal">Subtotal: ${formatarPreco(item.preco * item.quantidade)}</p>
            </div>

            <button type="button" class="remover" data-acao="remover" data-id="${item.id}">Remover</button>
        </article>
    `).join("");

    const total = carrinho.reduce((soma, i) => soma + i.preco * i.quantidade, 0);
    elSubtotal.textContent = formatarPreco(total);
    elTotal.textContent = formatarPreco(total);
}

// Um único listener para todos os botões da lista
lista.addEventListener("click", (evento) => {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const item = carrinho.find(i => i.id === id);
    if (!item) return;

    if (botao.dataset.acao === "mais") item.quantidade += 1;
    if (botao.dataset.acao === "menos") item.quantidade -= 1;

    if (botao.dataset.acao === "remover" || item.quantidade <= 0) {
        carrinho = carrinho.filter(i => i.id !== id);
    }

    salvar();
    renderizar();
});

document.getElementById("btnLimpar").addEventListener("click", () => {
    if (carrinho.length === 0) return;
    if (confirm("Deseja esvaziar o carrinho?")) {
        carrinho = [];
        salvar();
        renderizar();
    }
});

document.getElementById("btnFinalizar").addEventListener("click", () => {
    if (carrinho.length === 0) {
        alert("Seu carrinho está vazio.");
        return;
    }
    alert("Pedido finalizado! (aqui entra a etapa de pagamento)");
});

// Busca as imagens no cardápio (o carrinho guarda só id, título, preço e quantidade)
async function iniciar() {
    try {
        const resposta = await fetch("../data/cardapio.json");
        if (resposta.ok) catalogo = await resposta.json();
    } catch (erro) {
        console.error("Não foi possível carregar as imagens:", erro);
    }
    renderizar();
}

iniciar();