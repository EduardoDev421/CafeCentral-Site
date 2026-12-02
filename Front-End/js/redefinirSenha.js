(function () {
    function pegarCliente() {
        if (typeof supabaseClient !== "undefined") return supabaseClient;
        if (typeof supabase !== "undefined" && supabase.auth) return supabase;
        return null;
    }

    const cliente = pegarCliente();
    const form = document.getElementById("formRedefinir");
    const estado = document.getElementById("estadoLink");
    const campoSenha = document.getElementById("novaSenha");
    const campoConfirma = document.getElementById("confirmaSenha");
    const botao = document.getElementById("btnSalvar");
    const mensagem = document.getElementById("mensagemSenha");

    function mostrar(texto, tipo) {
        mensagem.textContent = texto;
        mensagem.className = "mensagemSenha " + (tipo || "");
    }

    function liberarFormulario() {
        estado.hidden = true;
        form.hidden = false;
        campoSenha.focus();
    }

    function linkInvalido() {
        estado.hidden = false;
        estado.innerHTML =
            'Este link é inválido ou expirou. <a href="esqueceuSenha.html">Peça um novo link</a>.';
    }

    if (!cliente) {
        estado.textContent = "Não foi possível conectar ao servidor. Tente novamente mais tarde.";
        return;
    }

    // Link com erro (ex.: expirado) volta com error na URL.
    const parametros = new URLSearchParams(window.location.hash.replace(/^#/, "") + "&" + window.location.search.replace(/^\?/, ""));
    if (parametros.get("error") || parametros.get("error_code")) {
        linkInvalido();
        return;
    }

    let liberado = false;

    // O Supabase lê o token da URL e dispara PASSWORD_RECOVERY.
    cliente.auth.onAuthStateChange(function (evento, sessao) {
        if (evento === "PASSWORD_RECOVERY" || (evento === "SIGNED_IN" && sessao && !liberado)) {
            liberado = true;
            liberarFormulario();
        }
    });

    // Caso o evento já tenha acontecido antes do listener, confere a sessão.
    cliente.auth.getSession().then(function (resposta) {
        if (resposta.data && resposta.data.session && !liberado) {
            liberado = true;
            liberarFormulario();
        }
    });

    // Sem sessão após alguns segundos = link inválido.
    setTimeout(function () {
        if (!liberado) linkInvalido();
    }, 4000);

    form.addEventListener("submit", async function (evento) {
        evento.preventDefault();
        mostrar("");

        const senha = campoSenha.value;
        const confirma = campoConfirma.value;

        if (senha.length < 8) {
            mostrar("A senha deve ter no mínimo 8 caracteres.", "erro");
            campoSenha.focus();
            return;
        }
        if (senha !== confirma) {
            mostrar("As senhas não coincidem.", "erro");
            campoConfirma.focus();
            return;
        }

        botao.disabled = true;
        botao.textContent = "Salvando...";

        const { error } = await cliente.auth.updateUser({ password: senha });

        if (error) {
            botao.disabled = false;
            botao.textContent = "Salvar nova senha";
            const msg = (error.message || "").toLowerCase();
            if (msg.includes("different from the old password")) {
                mostrar("A nova senha deve ser diferente da anterior.", "erro");
            } else if (msg.includes("weak") || msg.includes("at least")) {
                mostrar("Senha muito fraca. Use uma senha mais forte.", "erro");
            } else {
                mostrar("Não foi possível salvar a senha. Peça um novo link e tente de novo.", "erro");
            }
            return;
        }

        mostrar("Senha alterada com sucesso! Redirecionando para o login...", "sucesso");
        form.querySelectorAll("input").forEach(function (campo) { campo.disabled = true; });

        // Encerra a sessão de recuperação e manda para o login.
        await cliente.auth.signOut();
        setTimeout(function () {
            window.location.href = "login.html";
        }, 2500);
    });
})();