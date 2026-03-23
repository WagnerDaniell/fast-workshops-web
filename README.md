# Presença Fast — Frontend

Interface web para rastreamento de participação nos workshops trimestrais da FAST Soluções.

---

## Tecnologias

- **Angular 21** — framework principal, standalone components
- **TypeScript 5.6** — tipagem estática em todo o projeto
- **CSS puro** — estilização sem pré-processadores
- **Chart.js 4** — geração dos gráficos de participação
- **RxJS** — gerenciamento de requisições HTTP assíncronas
- **Angular Signals** — gerenciamento de estado reativo nos componentes

---

## Conceitos Angular utilizados

| Conceito | Onde foi usado |
|---|---|
| **Standalone Components** | Todos os componentes — sem NgModules |
| **Signals** (`signal`) | Estado local dos componentes (loading, erro, dados) |
| **HttpInterceptorFn** | Injeção automática do token JWT em todas as requisições |
| **CanActivateFn** | Proteção das rotas autenticadas |
| **ReactiveFormsModule** | Formulários com validação nos componentes de login, cadastro e modais |
| **inject()** | Injeção de dependência funcional (sem construtor) |
| **@Input com OnChanges** | Comunicação pai → filho no `workshop-detail` |
| **@ViewChild** | Acesso ao canvas do Chart.js após renderização |
| **Control Flow syntax** | `@if`, `@for`, `@else` no lugar de `*ngIf` e `*ngFor` |
| **forkJoin** | Requisições paralelas nos gráficos — busca stats de colaboradores e workshops simultaneamente |

---

## Bibliotecas

| Biblioteca | Versão | Para que foi usada |
|---|---|---|
| `chart.js` | ^4.4 | Gráfico de barras (participação por colaborador) e donut (colaboradores por workshop) |

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20+
- Angular CLI 21

```bash
npm install -g @angular/cli@21
```

---

## Como rodar o projeto

### 1. Clone o repositório

```bash
git clone https://github.com/WagnerDaniell/fast-workshops-web.git
cd fast-workshops-web
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o ambiente

O arquivo `src/environments/environment.ts` aponta para a API local:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api/v1'
};
```

> Certifique-se de que o backend está rodando em `http://localhost:5000` antes de iniciar o frontend.

### 4. Suba o frontend

```bash
ng serve
```

Acesse: `http://localhost:4200`

---

## Estrutura do projeto

```
src/app/
├── core/
│   ├── models/
│   │   ├── auth.model.ts          # interfaces LoginDto, RegisterDto, AuthResponse
│   │   └── workshop.model.ts      # interfaces Workshop, Colaborador, CreateWorkshopDto
│   ├── services/
│   │   ├── auth.service.ts        # login, register, logout, token
│   │   ├── workshop.service.ts    # CRUD workshops + presença
│   │   ├── colaborador.service.ts # CRUD colaboradores
│   │   └── stats.service.ts 
│   ├── interceptors/
│   │   └── auth.interceptor.ts    # injeta Bearer token automaticamente
│   └── guards/
│       └── auth.guard.ts          # protege rotas do dashboard
├── pages/
│   ├── login/                     # tela de login
│   ├── register/                  # tela de cadastro
│   ├── not-found/                 # página 404
│   └── dashboard/
│       ├── dashboard.component    # shell com sidebar e navegação por tabs
│       ├── workshop-list/         # lista de workshops com CRUD e detalhe inline
│       ├── workshop-detail/       # detalhe com ata de presença (GET /workshops/:id)
│       ├── colaborador-list/      # lista de colaboradores com CRUD
│       └── charts/                # gráficos de participação
└── environments/
    └── environment.ts             # configuração de desenvolvimento
```

---

## Funcionalidades

### Autenticação
- Login com e-mail e senha
- Cadastro de nova conta
- Token JWT armazenado no `localStorage` e injetado automaticamente em todas as requisições via interceptor
- Redirecionamento automático para login em rotas protegidas

### Workshops
- Listagem de todos os workshops com status (Realizado / Em Breve)
- Ao clicar no nome do workshop, o detalhe abre **inline na tabela** com uma chamada `GET /workshops/:id`
- Criação e edição via modal com validação de formulário
- Exclusão com modal de confirmação
- Tratamento do erro 409 (conflito de data e horário)

### Ata de presença
- Visualização dos colaboradores presentes no workshop
- Registro de presença — filtra automaticamente quem já está registrado
- Remoção de presença diretamente na lista

### Colaboradores
- Listagem com avatar gerado pelas iniciais do nome
- Criação e edição via modal
- Exclusão com confirmação

### Gráficos
- **Barras** — quantidade de workshops que cada colaborador participou
- **Donut** — distribuição de colaboradores por workshop
- Consome `GET /api/v1/stats/colaboradores-participacao` e 
  `GET /api/v1/stats/workshops-participacao` em paralelo via `forkJoin`,
  eliminando o problema de N+1 requests que existia anteriormente

---

## Rotas

| Rota | Componente | Protegida |
|---|---|---|
| `/auth/login` | LoginComponent | Não |
| `/auth/register` | RegisterComponent | Não |
| `/dashboard` | DashboardComponent | Sim |
| `/**` | NotFoundComponent | Não |

---

## Variáveis de ambiente

| Arquivo | Uso |
|---|---|
| `environment.ts` | `ng serve` (desenvolvimento) |

Para apontar para outra API, edite o `apiUrl` no arquivo correspondente.