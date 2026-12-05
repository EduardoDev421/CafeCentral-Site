const formCadastro = document.getElementById("formCadastro");
const formLogin = document.getElementById("formLogin");

if (formCadastro) {
    formCadastro.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value;
        const confirmaSenha = document.getElementById("confirmaSenha").value;
        const mensagemCadastro = document.getElementById("mensagemCadastro");
        const botao = formCadastro.querySelector("button[type='submit']");

        if (!nome || !email || !senha || !confirmaSenha) {
            mensagemCadastro.textContent = "Preencha todos os campos.";
            return;
        }
        if (senha.length < 8) {
            mensagemCadastro.textContent = "A senha deve ter no mínimo 8 caracteres.";
            return;
        }
        if (senha !== confirmaSenha) {
            mensagemCadastro.textContent = "As senhas não coincidem.";
            return;
        }

        botao.disabled = true;
        mensagemCadastro.textContent = "Cadastrando...";

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email,
                password: senha,
                options: { data: { nome } }
            });

            if (error) {
                mensagemCadastro.textContent = traduzirErro(error);
                botao.disabled = false;
                return;
            }

            // E-mail já cadastrado: o Supabase devolve identities vazio
            if (data.user && data.user.identities && data.user.identities.length === 0) {
                mensagemCadastro.textContent = "E-mail já cadastrado.";
                botao.disabled = false;
                return;
            }

            await supabaseClient.auth.signOut();

            formCadastro.reset();

            if (data.session) {
                // Já está logado: vai direto para o cardápio
                mensagemCadastro.textContent = "Cadastro realizado com sucesso! Entrando...";
                setTimeout(() => {
                    window.location.href = "cardapio.html";
                }, 1000);
            } else {
                // Confirmação de e-mail ligada: ainda não há sessão
                mensagemCadastro.textContent = "Cadastro realizado! Confirme seu e-mail para entrar.";
                botao.disabled = false;
            }
        } catch (erro) {
            console.error(erro);
            mensagemCadastro.textContent = "Erro ao conectar com o servidor.";
            botao.disabled = false;
        }
    });
}

if (formLogin) {
    formLogin.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("emailLogin").value.trim();
        const senha = document.getElementById("senhaLogin").value;
        const mensagemLogin = document.getElementById("mensagemLogin");
        const botao = formLogin.querySelector("button[type='submit']");

        if (!email || !senha) {
            mensagemLogin.textContent = "Preencha os campos.";
            return;
        }

        botao.disabled = true;

        try {
            const { error } = await supabaseClient.auth.signInWithPassword({
                email,
                password: senha
            });

            if (error) {
                mensagemLogin.textContent = traduzirErro(error);
                botao.disabled = false;
                return;
            }

            window.location.href = "cardapio.html";
        } catch (erro) {
            console.error(erro);
            mensagemLogin.textContent = "Erro ao conectar com o servidor.";
            botao.disabled = false;
        }
    });
}

// Traduz os erros mais comuns (o Supabase responde em inglês)
function traduzirErro(error) {
    const msg = (error.message || "").toLowerCase();

    if (error.status === 429 || msg.includes("rate limit") || msg.includes("too many")) {
        return "Muitas tentativas. Aguarde alguns minutos e tente de novo.";
    }
    if (msg.includes("invalid login credentials")) return "E-mail ou senha inválidos.";
    if (msg.includes("email not confirmed")) return "Confirme seu e-mail antes de entrar.";
    if (msg.includes("already registered")) return "E-mail já cadastrado.";
    if (msg.includes("password should be")) return "Senha muito fraca. Use pelo menos 8 caracteres.";
    if (msg.includes("invalid email") || msg.includes("unable to validate email")) return "E-mail inválido.";

    return "Ocorreu um erro. Tente novamente.";
}