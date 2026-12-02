(function () {
    // Usa o cliente criado em supabaseClient.js (ajuste o nome aqui se for outro).
    function pegarCliente() {
        if (typeof supabaseClient !== "undefined") return supabaseClient;
        if (typeof supabase !== "undefined" && supabase.auth) return supabase;
        return null;
    }

    const form = document.getElementById("formEsqueceu");
    const campoEmail = document.getElementById("email");
    const botao = document.getElementById("btnEnviar");
    const mensagem = document.getElementById("mensagemSenha");

    function mostrar(texto, tipo) {
        mensagem.textContent = texto;
        mensagem.className = "mensagemSenha " + (tipo || "");
    }

    form.addEventListener("submit", async function (evento) {
        evento.preventDefault();
        mostrar("");

        const email = campoEmail.value.trim();
        if (!email || !campoEmail.checkValidity()) {
            mostrar("Digite um e-mail válido.", "erro");
            campoEmail.focus();
            return;
        }

        const cliente = pegarCliente();
        if (!cliente) {
            mostrar("Não foi possível conectar ao servidor. Tente novamente mais tarde.", "erro");
            return;
        }

        botao.disabled = true;
        botao.textContent = "Enviando...";

        // O link do e-mail leva para redefinirSenha.html (mesma pasta desta página).
        const redirectTo = new URL("redefinirSenha.html", window.location.href).href;
        const { error } = await cliente.auth.resetPasswordForEmail(email, { redirectTo });

        botao.disabled = false;
        botao.textContent = "Enviar link";

        if (error) {
            // Limite de envios do Supabase (muitos pedidos seguidos).
            if (error.status === 429) {
                mostrar("Muitas tentativas. Aguarde um minuto e tente de novo.", "erro");
            } else {
                mostrar("Não foi possível enviar o e-mail. Tente novamente.", "erro");
            }
            return;
        }

        // Mensagem neutra: não revela se o e-mail tem conta ou não.
        mostrar("Se esse e-mail estiver cadastrado, você receberá um link para redefinir a senha.", "sucesso");
        form.reset();
    });
})();