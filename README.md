# Minigames-Pokemon

Projeto desenvolvido para a disciplina de Programação para Internet, ministrada pelo professor Daniel Aguiar, na turma INFO3V do curso Técnico em Informática do IFRN – Campus Parnamirim.

## Equipe

- Alanderson de Lima Soares
- Alexandre do Nascimento Cardoso
- Douglas Ryan Targino Mesquita
- Gabriel Nascimento de Lima

**Professores responsáveis:**
- Daniel Aguiar — Programação para Internet.
- Aline Gomes — Orientação de Física.

## Sobre o projeto

O projeto tem como objetivo aplicar os conhecimentos adquiridos ao longo da disciplina de Programação para Internet, integrando conceitos de Física e lógica digital.

A proposta consiste no desenvolvimento de uma plataforma com minigames educativos inspirados no universo Pokémon. Por meio de simulações e elementos interativos, os usuários podem explorar diferentes conteúdos, modificar parâmetros e observar os resultados de suas ações.

## Minigames

### ObliCatch

Minigame baseado no conceito de lançamento oblíquo. O jogador controla parâmetros como ângulo de lançamento, velocidade inicial e gravidade para arremessar uma Pokébola e tentar atingir um Pokémon.

A simulação apresenta a trajetória do lançamento, vetores de velocidade, medidas físicas e histórico das tentativas.

### PotenVolt

Minigame baseado nos conceitos de energia potencial gravitacional e energia cinética. O jogador interage com um Pokémon em diferentes pistas, observando seu movimento e as transformações de energia durante o percurso.

É possível alterar parâmetros como massa, gravidade e resistência, além de acompanhar os valores das energias envolvidas.

### MagneGates

Minigame voltado ao estudo da lógica digital. O jogador trabalha com portas lógicas, tabelas-verdade e mapas de Karnaugh para compreender o funcionamento e a simplificação de circuitos lógicos.

## Tecnologias utilizadas

### Frontend

- **React:** biblioteca JavaScript utilizada na construção das interfaces e organização dos componentes.
- **JavaScript:** linguagem utilizada para implementar as funcionalidades e a lógica dos minigames.
- **Vite:** ferramenta utilizada no desenvolvimento e na compilação do frontend.
- **Tailwind CSS:** framework utilizado para estilização das interfaces.
- **React Router:** gerenciamento da navegação entre as páginas.
- **SVG:** utilizado na construção de elementos gráficos das simulações, como trajetórias, vetores e pistas.

### Backend

- **Python:** linguagem utilizada no desenvolvimento do servidor.
- **Flask:** framework responsável pela aplicação backend e pelas rotas da API.
- **Flask-SQLAlchemy:** integração entre Flask e SQLAlchemy para gerenciamento do banco de dados.
- **Flask-Migrate:** gerenciamento das migrações do banco de dados.
- **SQLAlchemy:** ORM utilizado na comunicação com o banco de dados.
- **Flask-JWT-Extended:** biblioteca utilizada na autenticação por tokens JWT.
- **Flask-CORS:** responsável pela configuração do acesso entre diferentes origens.
- **Werkzeug Security:** utilizado na geração e verificação de hashes de senhas.
- **Email Validator:** biblioteca utilizada na validação de endereços de e-mail.

### Banco de dados

- **PostgreSQL:** banco de dados relacional utilizado em produção.
- **Neon:** serviço utilizado para hospedagem do banco PostgreSQL.
- **SQLite:** utilizado como alternativa para execução local quando não há uma conexão PostgreSQL configurada.

### Hospedagem e versionamento

- **GitHub Pages:** hospedagem do frontend.
- **Render:** hospedagem do backend.
- **Neon:** hospedagem do banco de dados.
- **Git e GitHub:** versionamento e colaboração durante o desenvolvimento.

## Funcionalidades do sistema

- Cadastro e autenticação de usuários.
- Login utilizando tokens JWT.
- Consulta dos dados do usuário autenticado.
- Integração entre frontend e backend por meio de uma API.
- Armazenamento e consulta de informações no banco de dados.
- Sistema de comentários.
- Registro e acompanhamento de progresso.
- Minigames interativos com parâmetros configuráveis.
- Histórico e visualização de resultados das simulações.

## Arquitetura do projeto

O projeto é dividido em duas aplicações independentes:

**Frontend:** responsável pela interface com o usuário, navegação, funcionamento dos minigames e comunicação com o backend.

**Backend:** responsável pelo processamento das requisições, autenticação, gerenciamento dos dados e comunicação com o banco de dados.

A comunicação entre as aplicações ocorre por meio de requisições HTTP, com troca de informações no formato JSON.

## Estrutura do projeto

```text
Minigames-Pokemon/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── extensions.py
│   │   └── __init__.py
│   │
│   ├── migrations/
│   ├── instance/
│   ├── requirements.txt
│   └── run.py
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   │   └── games/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Como executar o projeto

### Pré-requisitos

- Python instalado.
- Node.js e npm instalados.
- Git instalado.

### 1. Clonando o repositório

```bash
git clone https://github.com/Flask-Web-Development/2026-ppi-Minigames-Pokemon.git
```

Acesse a pasta do projeto:

```bash
cd 2026-ppi-Minigames-Pokemon
```

### 2. Executando o backend

Acesse a pasta do backend:

```powershell
cd backend
```

Crie um ambiente virtual:

```powershell
python -m venv venv
```

Ative o ambiente virtual:

```powershell
.\venv\Scripts\Activate.ps1
```

Instale as dependências:

```bash
pip install -r requirements.txt
```

Configure as variáveis de ambiente necessárias para a execução.

Para aplicar as migrações do banco de dados, execute:

```bash
flask --app run.py db upgrade
```

Depois, inicie o servidor:

```bash
python run.py
```

Por padrão, o backend estará disponível em:

```text
http://127.0.0.1:5000
```

### 3. Executando o frontend

Abra outro terminal e, a partir da pasta raiz do projeto, acesse o frontend:

```powershell
cd frontend
```

Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

O Vite exibirá o endereço para acessar a aplicação, normalmente:

```text
http://localhost:5173
```

### 4. Banco de dados e configuração

O backend utiliza a variável de ambiente `DATABASE_URL` para definir a conexão com o banco de dados.

Quando configurada, a aplicação utiliza o banco correspondente à URL informada. Caso contrário, utiliza SQLite para a execução local.

A chave de autenticação JWT pode ser definida pela variável `JWT_SECRET_KEY`. Quando não configurada, o projeto utiliza o mecanismo local de geração e armazenamento de chave.

A variável `FRONTEND_ORIGINS` permite configurar as origens autorizadas pelo CORS.

Em produção, essas configurações são definidas no ambiente de hospedagem. Credenciais e chaves privadas não devem ser enviadas ao repositório.

**Observação:** para utilizar o frontend e o backend localmente em conjunto, verifique se a URL da API configurada no frontend aponta para o endereço local do backend.
