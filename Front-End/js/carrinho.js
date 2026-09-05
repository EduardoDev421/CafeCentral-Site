const CHAVE_CARRINHO = "carrinhoCafeCentral";

export function pegarCarrinho() {
    return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
}

export function salvarCarrinho(carrinho) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
}

export function adicionarCarrinho(produto) {
    let carrinho = pegarCarrinho();

    const produtoNormalizado = {
        id: produto.id,
        nome: produto.titulo || produto.nome,
        preco: typeof produto.preco === 'string' ? parseFloat(produto.preco) : produto.preco,
        imagem: produto.img || produto.imagem,
        categoria: produto.categoria
    };

    const existe = carrinho.find(item => item.id === produtoNormalizado.id);

    if (existe) {
        existe.quantidade++;
    } else {
        carrinho.push({ ...produtoNormalizado, quantidade: 1 });
    }

    salvarCarrinho(carrinho);
    atualizarQuantidadeCarrinho();
    renderizarCarrinho(); // só faz efeito se estiver na página do carrinho

    return produtoNormalizado.nome;
}

export function removerCarrinho(id) {
    let carrinho = pegarCarrinho();
    carrinho = carrinho.filter(item => item.id != id);
    salvarCarrinho(carrinho);
    atualizarQuantidadeCarrinho();
    renderizarCarrinho();
}

export function aumentarQuantidade(id) {
    let carrinho = pegarCarrinho();
    const item = carrinho.find(produto => produto.id == id);

    if (item) {
        item.quantidade++;
        salvarCarrinho(carrinho);
        atualizarQuantidadeCarrinho();
        renderizarCarrinho();
    }
}

export function diminuirQuantidade(id) {
    let carrinho = pegarCarrinho();
    const item = carrinho.find(produto => produto.id == id);

    if (item) {
        item.quantidade--;

        if (item.quantidade <= 0) {
            carrinho = carrinho.filter(produto => produto.id != id);
        }

        salvarCarrinho(carrinho);
        atualizarQuantidadeCarrinho();
        renderizarCarrinho();
    }
}

export function calcularTotal() {
    const carrinho = pegarCarrinho();
    let total = 0;
    carrinho.forEach(item => total += item.preco * item.quantidade);
    return total;
}

export function quantidadeItens() {
    const carrinho = pegarCarrinho();
    let total = 0;
    carrinho.forEach(item => total += item.quantidade);
    return total;
}

export function limparCarrinho() {
    localStorage.removeItem(CHAVE_CARRINHO);
    atualizarQuantidadeCarrinho();
    renderizarCarrinho();
}

export function atualizarQuantidadeCarrinho() {
    const contador = document.querySelector("#contadorCarrinho");
    if (contador) {
        const quantidade = quantidadeItens();
        contador.innerHTML = quantidade;
        contador.style.display = quantidade > 0 ? 'flex' : 'none';
    }
}

/* ===========================
   RENDERIZAÇÃO (só roda na página do carrinho)
===========================*/

function renderizarCarrinho() {
    const listaCarrinho = document.querySelector("#listaCarrinho");

    // Se não existir essa div na página atual (ex: cardápio), não faz nada
    if (!listaCarrinho) return;

    const valoresTotal = document.querySelectorAll("#valorTotal");
    const carrinho = pegarCarrinho();

    if (carrinho.length === 0) {
        listaCarrinho.innerHTML = `
            <div class="carrinho-vazio">
                <h2>Seu carrinho está vazio</h2>
                <p>Adicione itens do cardápio para vê-los aqui.</p>
            </div>
        `;
    } else {
        listaCarrinho.innerHTML = carrinho.map(item => `
            <div class="produtoCarrinho">
                <img src="${item.imagem}" alt="${item.nome}">
                <div class="informacoes">
                    <h3>${item.nome}</h3>
                    <p>R$ ${item.preco.toFixed(2)} / unidade</p>
                    <div class="quantidade">
                        <button onclick="window.diminuir('${item.id}')">-</button>
                        <span>${item.quantidade}</span>
                        <button onclick="window.aumentar('${item.id}')">+</button>
                    </div>
                    <span class="subtotal">Subtotal: R$ ${(item.preco * item.quantidade).toFixed(2)}</span>
                </div>
                <button class="remover" onclick="window.remover('${item.id}')">Remover</button>
            </div>
        `).join("");
    }

    const total = calcularTotal().toFixed(2);
    valoresTotal.forEach(span => span.textContent = `R$ ${total}`);
}

// Funções globais usadas pelos botões +/-/Remover gerados dinamicamente
window.remover = function(id) {
    removerCarrinho(id);
};

window.aumentar = function(id) {
    aumentarQuantidade(id);
};

window.diminuir = function(id) {
    diminuirQuantidade(id);
};

/* ===========================
   BOTÕES FIXOS DA PÁGINA DO CARRINHO
===========================*/

const btnFinalizar = document.querySelector("#btnFinalizar");
const btnLimpar = document.querySelector("#btnLimpar");

if (btnLimpar) {
    btnLimpar.addEventListener("click", () => {
        limparCarrinho();
    });
}

if (btnFinalizar) {
    btnFinalizar.addEventListener("click", () => {
        alert("Pedido finalizado!");
    });
}

// Renderiza assim que a página carrega (se estiver na página do carrinho)
renderizarCarrinho();