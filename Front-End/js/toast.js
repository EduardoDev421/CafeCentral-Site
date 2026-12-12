let toastTimer = null;
const DURACAO_TOAST = 3000;

function esconderToast() {
    const toast = document.getElementById("toastCarrinho");
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.classList.remove("visivel");
}

function mostrarToastCarrinho(produto, quantidade, hrefCarrinho = "carrinho.html") {
    let toast = document.getElementById("toastCarrinho");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toastCarrinho";
        toast.className = "toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        toast.innerHTML = `
            <img class="toastImg" alt="">
            <div class="toastTexto">
                <span class="toastRotulo"><i aria-hidden="true">✓</i> Adicionado ao carrinho</span>
                <strong class="toastNome"></strong>
                <span class="toastQtd"></span>
            </div>
            <a class="toastBotao" href="${hrefCarrinho}">Ver carrinho</a>
            <button type="button" class="toastFechar" aria-label="Fechar aviso">×</button>
            <span class="toastBarra"></span>
        `;
        toast.querySelector(".toastFechar").addEventListener("click", esconderToast);
        document.body.appendChild(toast);
    }

    toast.querySelector(".toastBotao").href = hrefCarrinho;

    const img = toast.querySelector(".toastImg");
    img.src = produto.img;
    img.alt = produto.titulo;
    toast.querySelector(".toastNome").textContent = produto.titulo;

    const qtd = toast.querySelector(".toastQtd");
    qtd.textContent = quantidade > 1 ? `${quantidade} unidades no carrinho` : "";
    qtd.hidden = quantidade <= 1;

    toast.classList.remove("visivel");
    void toast.offsetWidth;
    toast.classList.add("visivel");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(esconderToast, DURACAO_TOAST);
}