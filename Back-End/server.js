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
const rateLimit = require("express-rate-limit");
const pool = require("./db.js");

if (!process.env.SESSION_SECRET) {
    console.error("SESSION_SECRET não definido no .env");
    process.exit(1);
}

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const COOKIE_NAME = "cafecentral.sid";
const PORT = process.env.PORT || 3000;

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
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

const sessionConfig = {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    name: COOKIE_NAME,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60,
        sameSite: isProduction ? "none" : "lax",
        secure: isProduction
    }
};

if (isProduction) {
    app.set("trust proxy", 1);
}

app.use(session(sessionConfig));

// Limita tentativas: 10 por 15 minutos por IP
const limiteAutenticacao = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { erro: "Muitas tentativas. Tente novamente mais tarde." }
});

const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

app.post("/mensagem", async (req, res) => {
    try {
        const { nome, email, assunto, mensagem } = req.body;

        if (!nome || !email || !assunto || !mensagem) {
            return res.status(400).json({ erro: "Preencha todos os campos" });
        }

        if (!emailValido(email)) {
            return res.status(400).json({ erro: "E-mail inválido" });
        }

        await pool.execute(
            "INSERT INTO tb_mensagem(nome_mensagem, email_mensagem, assunto_mensagem, mensagemText_mensagem) VALUES(?,?,?,?)",
            [nome, email, assunto, mensagem]
        );

        res.status(201).json({ mensagem: "Mensagem enviada com sucesso" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: "Erro interno no servidor" });
    }
});

app.post("/cadastro", limiteAutenticacao, async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({ erro: "Preencha todos os campos" });
        }

        if (!emailValido(email)) {
            return res.status(400).json({ erro: "E-mail inválido" });
        }

        if (senha.length < 8) {
            return res.status(400).json({ erro: "A senha deve ter no mínimo 8 caracteres" });
        }

        const [rows] = await pool.execute(
            "SELECT id_usuario FROM tb_Usuarios WHERE email_usuario=?",
            [email]
        );

        if (rows.length > 0) {
            return res.status(409).json({ erro: "E-mail já cadastrado" });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        await pool.execute(
            "INSERT INTO tb_Usuarios(nome_usuario, email_usuario, senha_usuario) VALUES(?,?,?)",
            [nome, email, senhaHash]
        );

        res.status(201).json({ mensagem: "Cadastro realizado com sucesso!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: "Erro ao cadastrar usuário" });
    }
});

app.post("/login", limiteAutenticacao, async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({ erro: "Preencha todos os campos" });
        }

        const [rows] = await pool.execute(
            "SELECT id_usuario, nome_usuario, email_usuario, senha_usuario FROM tb_Usuarios WHERE email_usuario=?",
            [email]
        );

        // Mensagem única: não revela se o e-mail existe
        const erroCredenciais = { erro: "E-mail ou senha inválidos" };

        if (rows.length === 0) {
            return res.status(401).json(erroCredenciais);
        }

        const usuario = rows[0];
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha_usuario);

        if (!senhaCorreta) {
            return res.status(401).json(erroCredenciais);
        }

        // Gera um novo ID de sessão (evita session fixation)
        req.session.regenerate((err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ erro: "Erro ao fazer login" });
            }

            req.session.usuario = {
                id: usuario.id_usuario,
                nome: usuario.nome_usuario,
                email: usuario.email_usuario
            };

            res.json({ mensagem: "Login realizado com sucesso!" });
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: "Erro ao fazer login" });
    }
});

app.get("/me", (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).json({ logado: false });
    }

    res.json({ logado: true, usuario: req.session.usuario });
});

app.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie(COOKIE_NAME, {
            httpOnly: true,
            sameSite: isProduction ? "none" : "lax",
            secure: isProduction
        });
        res.json({ mensagem: "Logout realizado" });
    });
});

// Tratamento global de erros
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ erro: "Erro interno no servidor" });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});