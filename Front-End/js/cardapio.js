const BuscarItens = document.getElementById("BuscarItens");
const filtroTipo = document.getElementById("filtroTipo");
const filtroCategoria = document.getElementById("filtroCategoria");
const ordenacao = document.getElementById("ordenacao");

const ListaItens = document.getElementById("ListaItens");

let produtosCardapio = [];
let produtosOriginais = [];

console.log("JavaScript do cardápio carregado!");

function mostrarProdutos(produtos) {

    ListaItens.innerHTML = ""

    if (produtos.length === 0) {

        ListaItens.innerHTML = `
            <div class="nenhumProduto">
                <h3>Nenhum produto encontrado</h3>
                <p>Não encontramos produtos para os filtros selecionados.</p>
            </div>
        `;

        return;
    }


    produtos.forEach(item => {
        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
            <div class="Card">
                <div class="cardImg">  
                    <img src="${item.img}" alt="${item.titulo}">  
                </div>  

                <div class="cardinfo">  
                    <h3>${item.titulo}</h3>  
                    <p>${item.desc}</p>  
                    <span class="preco">R$ ${item.preco.toFixed(2)}</span>  
                
                    <div class="cardBotoes">  
                        <a href="detalhes.html?id=${item.id}">  
                            <button class="btndetalhes">
                                Ver detalhes
                            </button>  
                        </a>  

                        <button class="btncarrinho">
                            Adicionar  
                        </button>  
                    </div>  
                </div>
            </div>
        `;
        
        ListaItens.appendChild(card);
    })
}

fetch("../data/cardapio.json")
    .then(resposta => {
        return resposta.json();
    })
    .then(produtos => {

        produtosCardapio = produtos;
        produtosOriginais = [...produtos]

        mostrarProdutos(produtosCardapio);
});

function aplicarFiltro() {

    const tipoSelecionado = filtroTipo.value;
    const CategoriaSelecionado = filtroCategoria.value;
    const OrdemSelecionado = ordenacao.value;

    let resultado = [...produtosCardapio];

    if (tipoSelecionado !== "") {

        resultado = resultado.filter(item => {
            return item.tipo === tipoSelecionado;
        });
    }

    if (CategoriaSelecionado !== "") {

        resultado = resultado.filter(item => {
            return item.categoria === CategoriaSelecionado;
        })
    }

    if (OrdemSelecionado !== "menor-preco") {

        resultado.sort((a, b) => {
            return a.preco - b.preco;
        });
    }

    if (OrdemSelecionado === "maior-preco") {

        resultado.sort((a, b) => {

            return b.preco - a.preco;

        });

    }

    if (OrdemSelecionado === "az") {

        resultado.sort((a, b) => {

            return a.titulo.localeCompare(b.titulo);

        });

    }

    if (OrdemSelecionado === "za") {

        resultado.sort((a, b) => {

            return b.titulo.localeCompare(a.titulo);

        });

    }

    mostrarProdutos(resultado);

}

filtroTipo.addEventListener("change", function () {

    aplicarFiltro();

});

filtroCategoria.addEventListener("change", function () {

    aplicarFiltro();

});

ordenacao.addEventListener("change", function () {

    aplicarFiltro();

});

BuscarItens.addEventListener("input", function () {

    aplicarFiltro();

});