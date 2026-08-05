# Café Central

# Contexto Profissional:
    O Café Central é uma cafeteria fictícia localizada em uma região de grande circulação de pessoas. O negócio oferece cafés especiais, bebidas quentes e frias, lanches e sobremesas, atendendo tanto para consumo local quanto para retirada. Atualmente, o Café Central não possui um site institucional. O proprietário deseja fortalecer a identidade da marca, divulgar seus produtos e facilitar o contato com os clientes por meio de um site institucional autoral.

## Objetivo: 
    Desenvolver um site institucional simples, organizado e responsivo, aplicando conceitos de HTML semântico, organização de arquivos e planejamento de software.


## Etapa 1 - Escopo
    Público-alvo: Público em geral.
    Páginas do site:
        - Home
        - Cadastro
        - Cardápio
        - CE1
        - CE2
        - Contato
        - DS1
        - DS2
        - Login
        - SL1
        - SL2
        - Sobre

## Etapa 2 - Requisitos
    Requisitos Funcionais:
        - Exibir informações sobre a cafeteria.
        - Apresentar os produtos disponíveis.
        - Disponibilizar um formulário de contato.

    Requisitos Não Funcionais:
        - Layout organizado e intuitivo.
        - Código HTML semântico e bem indentado.
        - Compatibilidade com navegadores modernos.
        - Design responsivo (se você pretende fazer).

    Requisitos Estruturais:
        - Organização padronizada das pastas.
        - Separação entre HTML, CSS e JavaScript.

## Etapa 3 - Estrutura Técnica


# Estrutura da Pastas
        cafecentral-site/
    │
    ├───── Back-End/
    │   ├── db.js
    │   ├── package-lock.json
    │   ├── package.json
    │   └── server.js
    │
    ├───── Front-End/
    │   ├── css/
    │   │    ├── auth.css
    │   │    ├── cardapio.css
    │   │    ├── contato.css
    │   │    ├── index.css
    │   │    ├── sobre.css
    │   │    └── style.css
    │   │
    │   ├── data/
    │   │    └── cardapio.json
    │   │ 
    │   ├── img/
    │   │    ├── baguete_recheada.png
    │   │    ├── bolo_red_velvet.png
    │   │    ├── brownie_de_chocolate_com_nozes.png
    │   │    ├── cafe_central_interior.png
    │   │    ├── cafe_central_logo_classic.png
    │   │    ├── cappuccino_classico.png
    │   │    ├── croissant_amanteigado.png
    │   │    ├── espresso.png
    │   │    ├──  latte_macchiato.png
    │   │    ├── mocha.png
    │   │    ├── pao_de_queijo_artesanal.png
    │   │    ├── quiche_lorraine.png
    │   │    ├── sanduiche_de_queijo_quente.png
    │   │    └── torta_de_maca_com_sorvete.png
    │   │ 
    │   ├── js/
    │   │    ├── auth.js
    │   │    ├── cardapio.js
    │   │    └── contato.js
    │   │ 
    │   ├── pages/
    │   │    ├── cadastro.html
    │   │    ├── cardapio.html
    │   │    ├── CE1.html
    │   │    ├── CE2.html
    │   │    ├── contato.html
    │   │    ├── DS1.html
    │   │    ├── DS2.html
    │   │    ├── login.html
    │   │    ├── SL1.html
    │   │    ├── SL2.html
    │   │    └── sobre.html
    │   └── index.html
    │
    ├── .gitignore 
    └── README.md


# Tecnologias:
    - HTML5
    - CSS3
    - JavaScript
    - Visual Studio Code
    - MySQL WorkBeach


## Etapa 4 -Registro das Decisões

    Durante o desenvolvimento do projeto foram adotadas as seguintes decisões:

    - Utilização de uma arquitetura separando Front-End e Back-End para facilitar a manutenção.
    - Uso de HTML5 semântico visando melhor acessibilidade e organização do código.
    - Node.js e Express.js para o desenvolvimento da API.
    - MySQL como banco de dados relacional.
    - Arquivos JSON utilizados inicialmente para simulação dos dados.
    - Interface totalmente responsiva para computadores, tablets e smartphones.
    - Código organizado em módulos visando escalabilidade.
    - Git e GitHub utilizados para versionamento do projeto.

# Objetivo Final

    Desenvolver uma aplicação web moderna e responsiva para uma cafeteria, com o objetivo de apresentar o cardápio digital, facilitar o acesso às informações do estabelecimento e oferecer uma experiência prática e intuitiva aos clientes, utilizando tecnologias de desenvolvimento web para garantir desempenho, organização e boa usabilidade.