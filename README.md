# Locus — Sistema de Gestão Imobiliária

Aplicação desktop para gestão imobiliária desenvolvida no contexto da disciplina de **Projeto Integrado I — Engenharia de Software** (e **Projeto Detalhado de Software**), reunindo controle de imóveis, clientes, locações, contratos em PDF, vistorias, visitas e fluxo financeiro completo.

---

## Sumário

- [Visão Geral e Funcionalidades](#visão-geral-e-funcionalidades)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Arquitetura e Padrões de Projeto](#arquitetura-e-padrões-de-projeto)
- [Estrutura do Repositório](#estrutura-do-repositório)
- [Como Executar](#como-executar)
- [Testes e Qualidade](#testes-e-qualidade)
- [Documentação Adicional](#documentação-adicional)
- [Participantes](#participantes)

---

## Visão Geral e Funcionalidades

O **Locus** centraliza as rotinas operacionais e financeiras de uma imobiliária:

* **Autenticação e Controle de Acesso (`auth`):** login, gerenciamento de usuários e sessão persistida.
* **Dashboard (`dashboard`):** visão geral de indicadores da imobiliária e contratos.
* **Imóveis e Mídias (`properties`):** cadastro, edição, exclusão, busca com filtros, histórico do imóvel e gestão de mídias.
* **Clientes, Proprietários e Contatos (`contacts`):** cadastro e fichas de proprietários, locatários e contatos.
* **Dossiê de Locatários (`tenants`):** upload, validação e consulta de documentos do locatário e contrato ativo.
* **Locações e Contratos (`contracts`):** associação de locação, verificação de pré-requisitos e liberação de chaves, modelos de contrato configuráveis, geração de contrato em PDF e fluxo de rescisão/encerramento.
* **Visitas e Lembretes (`visits`):** agendamento de visitas, listagem de próximos compromissos e alertas/lembretes.
* **Vistorias (`inspections`):** registro de vistoria de entrada e vistoria de saída vinculadas ao imóvel e contrato.
* **Financeiro (`finance`):** controle de parcelas e recebimentos, itens adicionais (IPTU, condomínio, água, luz), regras globais e por contrato para cálculo de multa e juros diários por atraso, controle de inadimplência/notificações, estorno de pagamentos, relatório financeiro em PDF e relatório mensal de repasse ao proprietário em PDF.

---

## Tecnologias Utilizadas

* **Interface Desktop & Frontend:** Electron, React, React Router DOM, Vite, Lucide React
* **Linguagem & Validação:** TypeScript, Zod
* **Persistência:** SQLite local via `@libsql/client` e `drizzle-orm`
* **Geração de Documentos & Segurança:** `pdf-lib`, `bcryptjs`
* **Empacotamento & Conteinerização:** Electron Forge, Docker, Docker Compose (com Xvfb e noVNC para execução em navegador)

---

## Arquitetura e Padrões de Projeto

A aplicação principal em `locus-pi1/src/main/` segue uma **arquitetura em camadas** separando responsabilidades entre interface, IPC/preload, controladores, casos de uso, domínio e infraestrutura:

* `domain/` — entidades, regras puras de negócio, interfaces de repositório e fábricas.
* `application/` — casos de uso, controladores (`PropertyController`, `RentalController`, `InspectionController`, `LateFeeController`), estratégias e fachadas.
* `infrastructure/` — banco de dados SQLite/Drizzle, repositórios concretos, armazenamento local e serviços externos.
* `ipc/` e `preload/` — ponte segura entre o processo principal do Electron e a interface React (`renderer/`).

Os padrões GoF e diagramas de classes da arquitetura estão documentados em [`docs/diagramas-pds.md`](./docs/diagramas-pds.md), cobrindo **Singleton**, **Factory**, **Strategy**, **Facade** e **Adapter**.

---

## Estrutura do Repositório

```text
.
├── docs/                 # Especificações de HUs de backend e diagramas de arquitetura/PDS
├── locus-pi1/            # Aplicação principal (Electron + React + TypeScript + SQLite)
│   ├── scripts/          # Scripts auxiliares de execução de testes e TypeScript
│   └── src/
│       ├── main/         # Domínio, casos de uso, controladores, infraestrutura e IPC
│       ├── preload/      # Exposição tipada das APIs IPC para o renderer
│       └── renderer/     # Interface React organizada por módulos
├── Dockerfile            # Build multi-stage (app noVNC, tester, builder)
├── docker-compose.yml    # Serviços app, test, typecheck e package
└── DOCKER.md             # Guia detalhado de execução via Docker
```

---

## Como Executar

### Opção 1: Execução local (Node.js)

Pré-requisito: Node.js e npm instalados.

```bash
cd locus-pi1
npm install
npm start
```

Para gerar o pacote distribuível da aplicação:

```bash
cd locus-pi1
npm run package
```

### Opção 2: Execução via Docker (noVNC no navegador)

Pré-requisitos: Docker e Docker Compose.

Na raiz do repositório:

```bash
docker compose up --build
```

Após inicializar, acesse a interface gráfica diretamente pelo navegador em:

* **http://localhost:6080**

Consulte [`DOCKER.md`](./DOCKER.md) para detalhes de persistência em volume, empacotamento e comandos extras.

---

## Testes e Qualidade

Executando localmente dentro de `locus-pi1/`:

```bash
cd locus-pi1
npm test        # Executa a suíte de testes automatizados
npm run typecheck  # Verificação estrita de tipos com TypeScript (tsc --noEmit)
npm run lint    # Verificação de lint com ESLint
```

Ou via Docker na raiz do repositório:

```bash
docker compose run --rm test
docker compose run --rm typecheck
```

---

## Documentação Adicional

* [`DOCKER.md`](./DOCKER.md) — guia completo de execução, persistência e empacotamento em Docker.
* [`docs/diagramas-pds.md`](./docs/diagramas-pds.md) — diagramas de classes dos padrões GoF e arquitetura em camadas.
* [`docs/`](./docs/) — especificações de histórias de usuário (HUs) de backend e diagramas vetoriais (`.svg`).

---

## Participantes

* **João Luis Gomes Torres** — [@devjoaoluis](https://github.com/devjoaoluis)
* **Ryan Lopes Braga Brito** — [@ryanlbb](https://github.com/ryanlbb)
* **Henrique Costa Cavalcante** — [@Hcosta-Code](https://github.com/Hcosta-Code)
* **Maria Clara Zacarias Marques** — [@mclarazmarques](https://github.com/mclarazmarques)
* **Nayra Kethillyn da Costa Dantas** — [@Nayyra](https://github.com/Nayyra)
