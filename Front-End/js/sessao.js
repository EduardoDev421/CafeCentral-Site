// Troca o ícone de login pelo ícone de sair quando a pessoa está logada.
// Não precisa de id: procura o link para login.html dentro de .icones
// e descobre sozinho o caminho do IconeSair.svg a partir do IconeLogin.svg.
(function () {
    const link = document.querySelector('.icones a[href$="login.html"]');
    if (!link) return;

    const img = link.querySelector("img");
    if (!img) return;

    // Guarda o estado original (deslogado) para poder voltar a ele
    const original = {
        href: link.getAttribute("href"),
        src: img.getAttribute("src"),
        alt: img.getAttribute("alt"),
        label: link.getAttribute("aria-label")
    };
    const srcSair = original.src.replace(/IconeLogin\.svg$/i, "IconeSair.svg");

    function pegarCliente() {
        return (typeof supabaseClient !== "undefined") ? supabaseClient : null;
    }

    function estaLogadoPeloStorage() {
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const chave = localStorage.key(i);
                if (/^sb-.*-auth-token$/.test(chave) && localStorage.getItem(chave)) return true;
            }
        } catch (e) { /* storage indisponível */ }
        return false;
    }

    async function sair(evento) {
        evento.preventDefault();
        const cliente = pegarCliente();
        try {
            if (cliente) {
                await cliente.auth.signOut();
            } else {
                // Sem cliente: apaga a sessão guardada pelo Supabase
                Object.keys(localStorage)
                    .filter(function (k) { return /^sb-.*-auth-token$/.test(k); })
                    .forEach(function (k) { localStorage.removeItem(k); });
            }
        } catch (erro) {
            console.error("Erro ao sair:", erro);
        }
        window.location.href = original.href;
    }

    function atualizar(logado) {
        if (logado) {
            img.setAttribute("src", srcSair);
            img.setAttribute("alt", "Sair");
            link.setAttribute("aria-label", "Sair da conta");
            link.setAttribute("title", "Sair");
            link.setAttribute("href", "#");
            link.addEventListener("click", sair);
        } else {
            img.setAttribute("src", original.src);
            if (original.alt !== null) img.setAttribute("alt", original.alt);
            if (original.label !== null) link.setAttribute("aria-label", original.label);
            else link.removeAttribute("aria-label");
            link.removeAttribute("title");
            link.setAttribute("href", original.href);
            link.removeEventListener("click", sair);
        }
    }

    // Já mostra o estado certo na hora, antes de consultar o Supabase
    atualizar(estaLogadoPeloStorage());

    const cliente = pegarCliente();
    if (!cliente) return;

    cliente.auth.getSession().then(function (r) {
        atualizar(!!(r.data && r.data.session));
    });

    // Se entrar ou sair (inclusive em outra aba), atualiza sozinho
    cliente.auth.onAuthStateChange(function (_evento, sessao) {
        atualizar(!!sessao);
    });
})();