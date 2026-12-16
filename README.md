# Pokedex Angular

[![CI](https://github.com/CesarOncala/PokedexAngular/actions/workflows/ci.yml/badge.svg)](https://github.com/CesarOncala/PokedexAngular/actions/workflows/ci.yml)

Pokédex web feita com Angular e componentes PrimeNG, consumindo a [PokéAPI](https://pokeapi.co/) para listar pokémons com paginação, busca por nome e detalhes de cada um.

**Demo:** https://pokedex-angular-self.vercel.app/pokemons

> 🇺🇸 English version below.

## Funcionalidades

- Listagem paginada de pokémons (12 por página, ou 15/20/30) com o `Paginator` do PrimeNG.
- Busca por nome ou número ao pressionar Enter (ignora maiúsculas e espaços; campo vazio volta à primeira página) e mensagem amigável quando o pokémon não existe ou a API falha.
- Card de cada pokémon com número da Pokédex, espécie, tipos, habilidades, altura, peso e estatísticas base.
- Carrossel com o sprite principal e a versão shiny.
- Acordeões com a cadeia de evolução (nomes e sprites, com destaque para o pokémon atual), lista de golpes, todos os sprites disponíveis e a lista de jogos em que o pokémon aparece.
- Página da Pokédex carregada sob demanda (lazy loading) e menu de navegação com `Tabs`, destacando a rota atual.

## Screenshots

![image](https://user-images.githubusercontent.com/52250904/145655920-ec2784f0-fbd3-4447-9aaa-af4742996377.png)
![image](https://user-images.githubusercontent.com/52250904/145656327-2f2baecf-2191-4dc3-b963-1508c2de0676.png)
![image](https://user-images.githubusercontent.com/52250904/145655818-76588b12-fd37-4b79-9524-114a0cd37d11.png)
![image](https://user-images.githubusercontent.com/52250904/161547287-0cbf5d46-7c51-4425-935d-aa8949754e94.png)
![image](https://user-images.githubusercontent.com/52250904/161547580-59b4793b-e6f5-4dae-a141-7d4685be51ae.png)
![image](https://user-images.githubusercontent.com/52250904/145655864-5d0f716c-e681-4582-8c0f-506898ea7066.png)

## Tecnologias

Angular 21 · TypeScript (strict) · RxJS · Signals · PrimeNG 21 · PrimeIcons · CSS · PokéAPI · Vitest · ESLint · Prettier · GitHub Actions · Vercel

## Arquitetura

```
src/app
├── app.config.ts / app.routes.ts   bootstrap standalone, zoneless, rota lazy /pokemons
├── layout/navbar                   menu (PrimeNG Tabs) sincronizado com o router
├── home                            página inicial
├── pokedex
│   ├── data                        modelos tipados, funções puras e PokedexService
│   ├── pokedex-page                paginação + busca
│   └── poke-card                   card de um pokémon
├── shared/load-state.ts            estados loading/loaded/error
└── theme/pokedex-preset.ts         tema PrimeNG (visual md-dark-deeppurple)
```

- **Standalone + signals + OnPush, sem zone.js:** o estado de cada tela vive em signals; `input()` → `toObservable` → `switchMap` → `toSignal` garante uma única requisição por card e descarta respostas antigas quando a entrada muda.
- **Cache por URL:** o `PokedexService` usa apenas `HttpClient` e guarda cada GET com `shareReplay`. A espécie é buscada uma vez para gênero e evoluções, e os sprites das evoluções reaproveitam os pokémons já carregados pelos cards. Requisições com erro saem do cache para permitir nova tentativa.
- **Modelos tipados:** `pokeapi.models.ts` descreve só o que é usado da PokéAPI e `pokemon.models.ts` define os view models (`PokemonDetails`, `SpeciesDetails`, `EvolutionStage`). Sem `any`, com `strict`, `strictTemplates` e `noUncheckedIndexedAccess`.
- **Funções puras testáveis:** seleção de sprites, busca profunda de sprites, achatamento da cadeia de evolução, gênero por idioma (`en` com fallback) e normalização da busca ficam em `pokemon.mappers.ts`.
- **Tratamento de erros:** a busca distingue "não encontrado" (404) de falha da API, e cada estado tem uma mensagem na tela.
- **Visual preservado:** os temas CSS legados do PrimeNG (como o `md-dark-deeppurple`) não existem mais, então o preset `PokedexPreset` recria o mesmo visual (superfícies #1e1e1e, cor primária #CE93D8, Roboto) sobre o preset Material. O PrimeNG fica na versão 21, a última major com licença MIT; a 22 exige chave de licença.

## Como rodar

```bash
npm ci
npm start              # ng serve, em http://localhost:4200
npm test               # testes unitários e de componentes (Vitest, sem navegador)
npm run test:coverage  # testes com relatório de cobertura em coverage/
npm run lint           # ESLint (angular-eslint)
npm run build          # build de produção em dist/Pokedex
```

O CI (GitHub Actions) roda lint, testes com cobertura e o build de produção a cada push e pull request. O deploy é feito pela Vercel (`vercel.json` com rewrite de SPA para rotas como `/pokemons`).

Desenvolvido por César Henrique Alves Oncala

---

## 🇺🇸 English

A web Pokédex built with Angular and PrimeNG that consumes the [PokéAPI](https://pokeapi.co/).

**Demo:** https://pokedex-angular-self.vercel.app/pokemons

### Features

- Paginated Pokémon list (12 per page, or 15/20/30) with PrimeNG's `Paginator`.
- Search by name or number on Enter (case and whitespace insensitive; an empty search goes back to the first page), with a friendly message when the Pokémon does not exist or the API fails.
- Each card shows the Pokédex number, species, types, abilities, height, weight and base stats.
- Sprite carousel with the main artwork and its shiny version.
- Accordions with the evolution chain (names and sprites, highlighting the current Pokémon), moves, every available sprite and the games where it appears.
- Lazy loaded Pokédex page and a `Tabs` navigation bar that follows the current route.

### Stack

Angular 21 · TypeScript (strict) · RxJS · Signals · PrimeNG 21 · PrimeIcons · CSS · PokéAPI · Vitest · ESLint · Prettier · GitHub Actions · Vercel

### Architecture decisions

- **Standalone components, signals and OnPush, zoneless:** screen state lives in signals; `input()` → `toObservable` → `switchMap` → `toSignal` gives one request per card and drops stale responses when the input changes.
- **Per-URL caching:** `PokedexService` uses `HttpClient` only and caches every GET with `shareReplay`. The species is fetched once for both genus and evolutions, and evolution sprites reuse Pokémon already loaded by the cards. Failed requests are evicted so they can be retried.
- **Typed models:** `pokeapi.models.ts` covers only the PokéAPI fields in use and `pokemon.models.ts` defines the view models (`PokemonDetails`, `SpeciesDetails`, `EvolutionStage`). No `any`; `strict`, `strictTemplates` and `noUncheckedIndexedAccess` are on.
- **Pure, tested helpers:** sprite selection, deep sprite search, evolution chain flattening, genus by language (`en` with fallback) and search normalization live in `pokemon.mappers.ts`.
- **Error handling:** search tells "not found" (404) apart from API failures, and every state has an on-screen message.
- **Same look and feel:** PrimeNG's legacy CSS themes (such as `md-dark-deeppurple`) no longer exist, so `PokedexPreset` recreates the original look (#1e1e1e surfaces, #CE93D8 primary, Roboto) on top of the Material preset. PrimeNG stays on 21, the last MIT-licensed major; 22 requires a license key.

### Running

```bash
npm ci
npm start              # ng serve at http://localhost:4200
npm test               # unit and component tests (Vitest, no browser needed)
npm run test:coverage  # tests with a coverage report in coverage/
npm run lint           # ESLint (angular-eslint)
npm run build          # production build in dist/Pokedex
```

CI (GitHub Actions) runs lint, tests with coverage and the production build on every push and pull request. Deployment is handled by Vercel (`vercel.json` adds an SPA rewrite for routes such as `/pokemons`).

Built by César Henrique Alves Oncala
