# AutoGest — Back-end (API)

API RESTful do **AutoGest**, sistema web desenvolvido para digitalizar e centralizar a rotina operacional, financeira e de atendimento de oficinas mecânicas independentes de pequeno e médio porte — da entrada do veículo à entrega.

Projeto desenvolvido na disciplina **Projeto de Desenvolvimento de Software (Projetão)** do curso de Bacharelado em Ciência da Computação da **Universidade Federal do Agreste de Pernambuco (UFAPE)**.

## 🚀 Principais Funcionalidades (Escopo)

- **Autenticação e Segurança:** Login com e-mail e senha (JWT + hash `bcrypt`) e fluxo de recuperação de senha (`HU01`, `HU02`).
- **Controle de Acesso por Perfil (RBAC):** Permissões distintas para **Administrador**, **Atendente**, **Mecânico** e **Cliente** (`HU03`).
- **Gestão de Clientes e Veículos:** Cadastro, busca rápida e histórico completo por placa e quilometragem (`HU04`–`HU07`).
- **Ordens de Serviço (OS) e Orçamentos:** Ciclo de vida com 8 estados, registro de diagnóstico técnico, cálculo automático de orçamento e trilha de auditoria (`HU08`–`HU12`).
- **Estoque Integrado:** Baixa automática de peças via transações ACID (impedindo saldo negativo) e alertas de estoque mínimo (`HU13`–`HU15`).
- **Agenda, Financeiro e Relatórios:** Agendamentos sem conflito, pagamentos (incluindo parciais), contas a pagar e relatórios gerenciais (`HU16`–`HU19`).

## 🛠️ Tecnologias Utilizadas

- **Runtime / Framework:** Node.js + [NestJS](https://nestjs.com/) (TypeScript)
- **Banco de Dados:** PostgreSQL 16 (transações ACID)
- **Conteinerização:** Docker e Docker Compose
- **Segurança:** JWT, `bcrypt` e controle de acesso por papéis (RBAC)
- **Validação:** `class-validator` e `class-transformer`

## ⚙️ Pré-requisitos

Instale antes de iniciar o projeto:

| Recurso | Versão recomendada | Verificação |
| --- | --- | --- |
| Node.js | 20 LTS ou superior | `node --version` |
| npm | Incluído no Node.js | `npm --version` |
| Docker Desktop | Versão atual com Compose | `docker --version` |
| Docker Compose | V2 (`docker compose`) | `docker compose version` |
| Git | Qualquer versão recente | `git --version` |

No Windows, mantenha o Docker Desktop em execução antes de subir o banco de dados. A API foi preparada para usar PostgreSQL na porta `5432` e a aplicação NestJS na porta `3000`.

### Instalação no Windows

1. Instale o [Node.js](https://nodejs.org/).
2. Instale o [Docker Desktop](https://www.docker.com/products/docker-desktop/).
3. Na instalação do Docker Desktop, habilite o engine Docker/WSL2, caso solicitado.
4. Reinicie o terminal após as instalações.
5. Abra o Docker Desktop e aguarde a mensagem indicando que o Docker está em execução.

#### Docker não reconhecido no PowerShell

Se o comando abaixo falhar com `docker : O termo 'docker' não é reconhecido`:

```powershell
docker --version
```

O Docker Desktop ainda não está instalado ou não foi inicializado corretamente. Instale-o pelo site oficial e reinicie o Windows após a instalação. Depois, confirme os dois executáveis:

```powershell
Test-Path "C:\Program Files\Docker\Docker\Docker Desktop.exe"
Test-Path "C:\Program Files\Docker\Docker\resources\bin\docker.exe"
```

Ambas as verificações devem retornar `True`.

Se o Docker Desktop estiver instalado, mas o comando continuar indisponível, procure por **Docker Desktop** no Menu Iniciar, abra-o e aguarde o status **Engine running**. Em seguida, reinicie o PowerShell e execute:

```powershell
docker --version
docker compose version
```

Se o Docker Desktop informar que o WSL2 está desativado ou não disponível, habilite os componentes obrigatórios em um PowerShell como administrador:

```powershell
wsl --install
```

Reinicie o Windows, abra o Docker Desktop novamente e aguarde o engine iniciar. Em seguida, valide:

```powershell
docker ps
docker compose ps
```

### Instalação no Linux ou macOS

1. Instale Node.js 20+ e npm.
2. Instale Docker Engine ou Docker Desktop.
3. Confirme que o usuário consegue executar Docker sem erro:

```bash
docker run --rm hello-world
```

## 🚀 Configuração e Como Executar

### 1. Clone o repositório

```bash
git clone https://github.com/equipe-autogest/autogest-backend.git
cd autogest-backend
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux/macOS ou Git Bash:**

```bash
cp .env.example .env
```

Revise o arquivo `.env`. Para desenvolvimento local, o conteúdo padrão do [`.env.example`](.env.example) é suficiente:

```env
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=autogest
DB_PASSWORD=autogest_dev
DB_DATABASE=autogest
DB_SYNCHRONIZE=true

JWT_SECRET=replace-this-with-a-long-random-secret
JWT_EXPIRES_IN_SECONDS=3600

SEED_PASSWORD=Autogest@123
```

> ⚠️ Antes de colocar em produção, substitua `JWT_SECRET` por um valor aleatório longo, altere todas as credenciais do banco e configure `DB_SYNCHRONIZE=false`. O TypeORM não deve recriar o esquema automaticamente em produção.

### 4. Construa e suba PostgreSQL e a API

```bash
docker compose up -d --build
```

O comando constrói a imagem de produção da API com o `Dockerfile`, inicia o PostgreSQL, aguarda o healthcheck do banco, executa o seed e inicia o servidor NestJS. Confira os dois serviços:

```bash
docker compose ps
docker compose logs -f api
```

Os dois serviços devem ficar ativos e a API pronta em `http://localhost:3000`.

Dados do banco:

- Host: `localhost`
- Porta: `5432`
- Banco: `autogest`
- Usuário: `autogest`
- Senha: `autogest_dev`

Os dados são armazenados no volume Docker `autogest_postgres_data`. Eles permanecem após `docker compose down` e são apagados somente por `docker compose down -v`.

### 5. Usuários criados pelo seed

Na primeira inicialização da API, o seed cria os seguintes usuários, caso ainda não existam:

| Perfil | E-mail | Senha |
| --- | --- | --- |
| `ADMIN` | `admin@autogest.local` | `Autogest@123` |
| `ATENDENTE` | `atendente@autogest.local` | `Autogest@123` |
| `MECANICO` | `mecanico@autogest.local` | `Autogest@123` |
| `CLIENTE` | `cliente@autogest.local` | `Autogest@123` |

A senha pode ser alterada pela variável `SEED_PASSWORD` no `.env`. O seed é idempotente e não substitui usuários já cadastrados.

Para desenvolver fora do Docker, também é possível iniciar localmente:

```bash
npm install
npm run seed
npm run start:dev
```

## 🔐 Testando a API

### Login

**PowerShell:**

```powershell
$login = Invoke-RestMethod -Method Post `
  -Uri http://localhost:3000/auth/login `
  -ContentType 'application/json' `
  -Body '{"email":"admin@autogest.local","senha":"Autogest@123"}'

$token = $login.access_token
```

**Bash, Git Bash ou terminal com curl:**

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@autogest.local","senha":"Autogest@123"}'
```

Guarde o campo `access_token` da resposta e envie-o como Bearer token nas rotas protegidas.

### Usuário autenticado

```powershell
Invoke-RestMethod -Uri http://localhost:3000/usuarios/me `
  -Headers @{ Authorization = "Bearer $token" }
```

### Rota de teste financeira

```powershell
Invoke-RestMethod -Uri http://localhost:3000/financeiro/teste `
  -Headers @{ Authorization = "Bearer $token" }
```

O perfil `ADMIN` recebe HTTP `200`. Um usuário `MECANICO` recebe HTTP `403`.

### Criar usuário como administrador

```powershell
Invoke-RestMethod -Method Post `
  -Uri http://localhost:3000/usuarios `
  -Headers @{ Authorization = "Bearer $token" } `
  -ContentType 'application/json' `
  -Body '{"nome":"Novo Mecânico","email":"novo.mecanico@autogest.local","senha":"SenhaSegura123","perfil":"MECANICO"}'
```

## 🔑 Endpoints Disponíveis

| Método | Rota | Controle de acesso |
| --- | --- | --- |
| `POST` | `/auth/login` | Público |
| `POST` | `/auth/forgot-password` | Público |
| `POST` | `/auth/reset-password` | Público |
| `GET` | `/usuarios/me` | Usuário autenticado |
| `POST` | `/usuarios` | Apenas `ADMIN` |
| `GET` | `/financeiro/teste` | Apenas `ADMIN` |

Todas as rotas protegidas usam o cabeçalho:

```http
Authorization: Bearer SEU_ACCESS_TOKEN
```

## 🎨 Integração com o Front-end

O front-end deve iniciar separadamente em `http://localhost:5173`. Configure a URL da API no projeto de front-end:

```env
VITE_API_URL=http://localhost:3000
```

Armazene o `access_token` retornado pelo login e envie-o em cada requisição protegida.

O CORS já está habilitado no backend para:

```text
http://localhost:5173
```

Perfis disponíveis no JWT e nos controles de acesso:

- `ADMIN`
- `ATENDENTE`
- `MECANICO`
- `CLIENTE`

## ♻️ Redefinição de Senha

Solicitar redefinição:

```powershell
Invoke-RestMethod -Method Post `
  -Uri http://localhost:3000/auth/forgot-password `
  -ContentType 'application/json' `
  -Body '{"email":"admin@autogest.local"}'
```

Em ambiente de desenvolvimento, o link com o token aparece no terminal da API. O token expira após uma hora.

Executar redefinição:

```powershell
Invoke-RestMethod -Method Post `
  -Uri http://localhost:3000/auth/reset-password `
  -ContentType 'application/json' `
  -Body '{"token":"TOKEN_DO_LINK_NO_CONSOLE","nova_senha":"NovaSenhaSegura123"}'
```

## 🧹 Comandos Úteis

Parar o banco mantendo os dados:

```bash
docker compose down
```

Ver logs do PostgreSQL:

```bash
docker compose logs -f postgres
```

Apagar banco e dados para reiniciar o ambiente:

```bash
docker compose down -v
docker compose up -d --build
```

Formatar os arquivos TypeScript:

```bash
npm run format
```

Recompilar:

```bash
npm run build
```

## ✅ Checklist para começar o front-end

- [ ] Node.js 20+ instalado.
- [ ] Docker Desktop aberto e em execução.
- [ ] Dependências instaladas com `npm install`.
- [ ] Arquivo `.env` criado a partir de `.env.example`.
- [ ] PostgreSQL e API iniciados com `docker compose up -d --build`.
- [ ] Seed inicial executado pelo container da API.
- [ ] Serviços confirmados com `docker compose ps`.
- [ ] Login administrativo testado em `http://localhost:3000`.
- [ ] Rota `/usuarios/me` testada com Bearer token.
- [ ] Rota `/financeiro/teste` testada pelo perfil `ADMIN`.

## 👥 Equipe Executora

- **Ricaelle Nascimento Teixeira Pontes** — Gerente de Projeto / Product Owner
- **João Victor Iane Góis Presideu** — Analista de Requisitos / UX & Prototipação
- **Mauro Vinícius Ramos da Silva** — Desenvolvedor Back-end / Banco de Dados
- **José Alves de Oliveira Neto** — Desenvolvedor Front-end / Testes

## 🔗 Repositórios e Protótipo

- **Front-end:** [equipe-autogest/autogest-frontend](https://github.com/equipe-autogest/autogest-frontend)
- **Protótipo Interativo (Figma):** [Acessar protótipo](https://www.figma.com/make/nU8Zbp3AmoGm8eyPlJqn4M/Sistema-AutoGest-Oficina?fullscreen=1&t=kgnZVDz6YG2iq46n-1&code-node-id=0-6)

## 📄 Licença

Este projeto está sob a licença **MIT** para fins acadêmicos durante a fase do MVP.