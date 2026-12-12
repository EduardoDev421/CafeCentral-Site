const botaoMenu = document.querySelector(".botaoMenu");
const menuPrincipal = document.getElementById("menuPrincipal");

if (botaoMenu && menuPrincipal) {
    botaoMenu.addEventListener("click", () => {
        const aberto = menuPrincipal.classList.toggle("aberto");
        botaoMenu.setAttribute("aria-expanded", String(aberto));
        botaoMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
        botaoMenu.textContent = aberto ? "✕" : "☰";
    });
}