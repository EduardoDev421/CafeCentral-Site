/* 
===============================================
1 PARTE - CAPTURAR OS DADOS DO FORM NO HTML
===============================================
*/
// 1. Pega o formulário pelo ID que colocamos no HTML
const form = document.getElementById("formContato");
const botaoEnviar = form.querySelector(".btnEnviar");


// 2. Chama função para ficar "ouvindo" o momento que o 
//usuário clicar no botão Enviar
form.addEventListener("submit", async function(event){
    // 3. Impedir que a página recarregue
        //(comportamento padrão da tag form)
    event.preventDefault(); 

    // 4. Lê e salva o que o usuário digitou em cada campo
    // Alterado para 'name' e 'message' para bater com seu HTML
    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const assunto = document.getElementById("assunto").value;
    const mensagem = document.getElementById("mensagem").value.trim();

    // 5. Agrupa os dados em um "objeto js"(como uma caixa organizadora)
    const novaMensagem = {nome, email, assunto ,mensagem};

    // 6. Desativa o botão enquanto envia, pra evitar duplo clique
    botaoEnviar.disabled = true;
    const textoOriginalBotao = botaoEnviar.textContent;
    botaoEnviar.textContent = "Enviando...";

    /* 
    ===============================================
    2 PARTE - TRATAR E ENVIAR OS DADOS PARA O SERVIDOR
    ===============================================
    */
    try{
        // 6. Envia os dados para o servidor usando fetch()
        const resposta = await fetch("http://localhost:3000/mensagem",{
            method:"POST", // POST = estamos enviando dados
            headers: {
                "Content-Type":"application/json" // avisa que formato é JSON
            },
            body: JSON.stringify(novaMensagem)
                // Converte o objeto para texto JSON
        });
        
        // 7. Checagem que faltava: o fetch não falha sozinho em erro 4xx/5xx
        if (!resposta.ok){
            throw new Error (`O Servidor respondeu com erro ${resposta.status}`);
        }

        const dados = await resposta.text();

        // 4. Feedback visual em vez de alert() bloqueante
        mostrarFeedback(dados, "sucesso");
        form.reset();

    } catch (erro) {
        mostrarFeedback(`Erro ao enviar: ${erro.message}`, "erro");
    } finally {
        // 5. Sempre reabilita o botão, deu certo ou errado
        botaoEnviar.disabled = false;
        botaoEnviar.textContent = textoOriginalBotao;
    }
});

// Função simples pra mostrar mensagem na tela, sem travar com alert()
function mostrarFeedback(mensagem, tipo){
    let Feedback = document.getElementById("formFeedback");

    // Cria a caixa de Feedback uma vez só, se ainda não existir
    if (!Feedback) {
        Feedback = document.createElement("p");
        Feedback.id = "formFeedback";
        form.insertAdjacentElement("afterend", Feedback);
    }

    Feedback.textContent = mensagem;
    Feedback.style.color = tipo === "sucesso" ? "#8fd694" : "#e07a5f";
    Feedback.style.textAlign = "center";
    Feedback.style.marginTop = "10px";
}



