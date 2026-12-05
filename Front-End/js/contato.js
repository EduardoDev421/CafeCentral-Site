const form = document.getElementById("formContato");
const botaoEnviar = form.querySelector(".btnEnviar");

// Se a pessoa estiver logada, preenche nome e e-mail automaticamente
async function preencherDadosUsuario() {
    if (typeof supabaseClient === "undefined") return;

    const campoNome = document.getElementById("nome");
    const campoEmail = document.getElementById("email");

    try {
        const { data } = await supabaseClient.auth.getSession();
        const usuario = data && data.session ? data.session.user : null;
        if (!usuario) return; // deslogado: deixa os campos em branco

        if (campoEmail && !campoEmail.value) {
            campoEmail.value = usuario.email || "";
        }

        if (campoNome && !campoNome.value) {
            let nome = usuario.user_metadata && usuario.user_metadata.nome;

            // Se o nome não estiver na sessão, busca na tabela tb_usuario
            if (!nome) {
                const { data: perfil } = await supabaseClient
                    .from("tb_usuario")
                    .select("nome_usuario")
                    .eq("auth_id", usuario.id)
                    .maybeSingle();
                nome = perfil && perfil.nome_usuario;
            }

            campoNome.value = nome || "";
        }
    } catch (erro) {
        console.error("Erro ao preencher dados do contato:", erro);
    }
}

preencherDadosUsuario();

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const assunto = document.getElementById("assunto").value;
    const mensagem = document.getElementById("mensagem").value.trim();

    if (!nome || !email || !assunto || !mensagem) {
        mostrarFeedback("Preencha todos os campos.", "erro");
        return;
    }

    botaoEnviar.disabled = true;
    const textoOriginalBotao = botaoEnviar.textContent;
    botaoEnviar.textContent = "Enviando...";

    try {
        // Sem .select() no final: o visitante não tem permissão de leitura (RLS)
        const { error } = await supabaseClient.from("tb_mensagem").insert({
            nome_mensagem: nome,
            email_mensagem: email,
            assunto_mensagem: assunto,
            texto_mensagem: mensagem
        });

        if (error) throw error;

        mostrarFeedback("Mensagem enviada com sucesso!", "sucesso");
        form.reset();
        preencherDadosUsuario(); // o reset limpa tudo, então preenche de novo
    } catch (erro) {
        console.error("ERRO SUPABASE:", JSON.stringify(erro, null, 2));
        mostrarFeedback("Erro ao enviar a mensagem. Tente novamente.", "erro");
    } finally {
        botaoEnviar.disabled = false;
        botaoEnviar.textContent = textoOriginalBotao;
    }
});

function mostrarFeedback(mensagem, tipo) {
    let feedback = document.getElementById("formFeedback");

    if (!feedback) {
        feedback = document.createElement("p");
        feedback.id = "formFeedback";
        form.insertAdjacentElement("afterend", feedback);
    }

    feedback.textContent = mensagem;
    feedback.style.color = tipo === "sucesso" ? "#8fd694" : "#e07a5f";
    feedback.style.textAlign = "center";
    feedback.style.marginTop = "10px";
}