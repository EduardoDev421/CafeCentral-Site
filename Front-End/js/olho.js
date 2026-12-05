(function () {
    const OLHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
    const OLHO_RISCADO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';

    document.querySelectorAll('input[type="password"]').forEach(function (input) {
        const caixa = input.closest(".inputBox") || input.parentElement;

        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "btnOlho";
        botao.setAttribute("aria-label", "Mostrar senha");
        botao.innerHTML = OLHO;

        botao.addEventListener("click", function () {
            const mostrando = input.type === "text";
            input.type = mostrando ? "password" : "text";
            botao.innerHTML = mostrando ? OLHO : OLHO_RISCADO;
            botao.setAttribute("aria-label", mostrando ? "Mostrar senha" : "Ocultar senha");
        });

        caixa.appendChild(botao);
    });
})();