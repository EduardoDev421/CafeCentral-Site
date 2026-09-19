/* 
===============================================
1 PARTE - CONFIGURAR O SERVIDOR
===============================================
*/
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const pool = require("./db.js");

const app = express();

const listOrigins = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:5501",
    "http://127.0.0.1:5501",
    "https://EduardoDev421.github.io"
];

app.use(cors({
    origin: listOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

const sessionConfig = {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    name: "cafecentral-1-site.sid",
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}

if (process.env.NODE_ENV == "production") {
    app.set("trust proxy", 1),
    sessionConfig.cookie.sameSite = "none",
    sessionConfig.cookie.secure = true
} else {
    sessionConfig.cookie.sameSite = "lax",
    sessionConfig.cookie.secure = false
}

app.use(session(sessionConfig))

/* 
===============================================
2 PARTE - CRIAR ROTA E INICIAR
===============================================
*/
app.post("/mensagem", async (req, res) => {
    console.log("=== Dados recebidos do frontend ==="); // 👀 DEBUG
    console.log(req.body);                                // 👀 DEBUG
    console.log("===================================");   // 👀 DEBUG

    try {
        const nome = req.body.nome;
        const email = req.body.email;
        const assunto = req.body.assunto;
        const mensagem = req.body.mensagem;

        if (!nome || !email || !assunto || !mensagem) {
            console.log("Campo(s) vazio(s):", { nome, email, assunto, mensagem }); // 👀 DEBUG
            return res.status(400).json({ mensagem: "Preencher todos os campos" });
        }

        await pool.execute(
            "INSERT INTO tb_mensagem(nome_mensagem, email_mensagem, assunto_mensagem, mensagemText_mensagem) VALUES(?,?,?,?)",
            [nome, email, assunto, mensagem]
        );

        res.status(201).json({ mensagem: "Mensagem enviada com sucesso" });

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: "Erro interno no servidor"});
    }
});

app.post("/cadastro", async (req, res) => {
    try {
        const { nome, email, senha } = req.body

        if (!nome || !email || !senha) {
            return res.status(400).json({ erro: "Preencha todos os campos" });
        }

        const [rows] = await pool.execute(
            "SELECT id_usuario FROM tb_Usuarios WHERE email_usuario=?", [email]
        );

        if (rows.length > 0) {
            return res.status(409).json({ erro: "E-mail já cadastrado" });
        };

        const senhaHash = await bcrypt.hash(senha, 10);

        await pool.execute(
            "INSERT INTO tb_Usuarios(nome_usuario, email_usuario, senha_usuario) VALUES(?,?,?)",
            [nome, email, senhaHash]
        );

        res.status(201).json({ mensagem: "Cadastro realizado com sucesso!" });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            erro: "Erro ao cadastrar usuário"
        })
    }
});

app.post("/login", async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({ error: "Preencha todos os campos" });
        };

        const [rows] = await pool.execute(
            "SELECT * FROM tb_Usuarios WHERE email_usuario=?", [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({ erro: "Usuário não encontrado" });
        }

        const usuario = rows[0];

        if (!usuario.senha_usuario) {
            return res.status(500).json({ erro: "Erro interno: A coluna de senha não foi carregada." });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha_usuario);

        if (!senhaCorreta) {
            return res.status(401).json({ error: "Senha inválida" });
        };

        req.session.usuario = {
            id: usuario.id_usuario,
            nome: usuario.nome_usuario,
            email: usuario.email_usuario
        };

        res.json({ mensagem: "Login realizado com sucesso!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erro ao fazer login" })
    };
});

app.get("/me", (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).json({ logado: false });
    }

    res.json({
        logado: true,
        usuario: req.session.usuario
    })
});

app.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie("cafecentral.sid")
        res.json({ mensagem: "Logout realizado" });
    });
});

app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});