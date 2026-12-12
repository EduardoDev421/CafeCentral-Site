const lista = document.getElementById("listaCarrinho");
const elSubtotal = document.getElementById("valorSubtotal");
const elTotal = document.getElementById("valorTotal");
const btnFinalizar = document.getElementById("btnFinalizar");

let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
let catalogo = [];
let mensagemPedido = null;

const formatarPreco = (v) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function salvar() {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function imagemDoProduto(id) {
    const produto = catalogo.find(p => p.id === id);
    return produto ? produto.img : "";
}

function mostrarErro(texto) {
    let el = document.getElementById("erroPedido");
    if (!el) {
        el = document.createElement("p");
        el.id = "erroPedido";
        el.setAttribute("role", "alert");
        el.style.cssText = "color:#E0524B;text-align:center;font-size:14px;margin:0 0 12px;";
        btnFinalizar.insertAdjacentElement("beforebegin", el);
    }
    el.textContent = texto;
}

function renderizar() {
    if (carrinho.length === 0) {
        lista.innerHTML = mensagemPedido
            ? `<div class="carrinho-vazio"><h2>${mensagemPedido}</h2></div>`
            : `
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

    mostrarErro("");

    salvar();
    renderizar();
});

document.getElementById("btnLimpar").addEventListener("click", () => {
    if (carrinho.length === 0) return;
    if (confirm("Deseja esvaziar o carrinho?")) {
        carrinho = [];
        mensagemPedido = null;
        mostrarErro("");
        salvar();
        renderizar();
    }
});

btnFinalizar.addEventListener("click", async () => {
    if (carrinho.length === 0) return;

    mostrarErro("");

    const { data } = await supabaseClient.auth.getSession();
    if (!data.session) {
        mostrarErro("Faça login para finalizar seu pedido.");
        setTimeout(() => { window.location.href = "login.html"; }, 1500);
        return;
    }

    const textoOriginal = btnFinalizar.textContent;
    btnFinalizar.disabled = true;
    btnFinalizar.textContent = "Enviando...";

    const itens = carrinho.map(i => ({ produto_id: String(i.id), quantidade: i.quantidade }));
    const { error } = await supabaseClient.from("itens_pedido").insert(itens);

    btnFinalizar.disabled = false;
    btnFinalizar.textContent = textoOriginal;

    if (error) {
        console.error("Falha ao finalizar o pedido:", error);
        mostrarErro("Não foi possível finalizar o pedido. Tente novamente.");
        return;
    }

    carrinho = [];
    salvar();
    mensagemPedido = "Pedido finalizado! Obrigado pela preferência.";
    renderizar();
});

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