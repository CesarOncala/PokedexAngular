# Pokedex Angular

Pokédex web feita com Angular 12 e componentes PrimeNG, consumindo a [PokéAPI](https://pokeapi.co/) para listar pokémons com paginação, busca por nome e detalhes de cada um.

**Demo:** https://pokedex-angular-self.vercel.app/pokemons

> 🇺🇸 English version below.

## Funcionalidades

- Listagem paginada de pokémons (12 por página) com o `Paginator` do PrimeNG.
- Busca por nome (Enter para buscar; campo vazio volta à listagem).
- Card de cada pokémon com espécie, tipos, habilidades, altura, peso e estatísticas base.
- Carrossel com o sprite principal e a versão shiny.
- Acordeões com a cadeia de evolução (nomes e sprites), lista de golpes, todos os sprites disponíveis e a lista de jogos em que o pokémon aparece.
- Módulo da Pokédex carregado sob demanda (lazy loading) e menu de navegação com `TabMenu`.

## Screenshots

![image](https://user-images.githubusercontent.com/52250904/145655920-ec2784f0-fbd3-4447-9aaa-af4742996377.png)
![image](https://user-images.githubusercontent.com/52250904/145656327-2f2baecf-2191-4dc3-b963-1508c2de0676.png)
![image](https://user-images.githubusercontent.com/52250904/145655818-76588b12-fd37-4b79-9524-114a0cd37d11.png)
![image](https://user-images.githubusercontent.com/52250904/161547287-0cbf5d46-7c51-4425-935d-aa8949754e94.png)
![image](https://user-images.githubusercontent.com/52250904/161547580-59b4793b-e6f5-4dae-a141-7d4685be51ae.png)
![image](https://user-images.githubusercontent.com/52250904/145655864-5d0f716c-e681-4582-8c0f-506898ea7066.png)

## Tecnologias

Angular 12 · TypeScript · RxJS · PrimeNG · PrimeIcons · CSS · PokéAPI

## Como rodar

```bash
npm install
npm start   # ng serve, em http://localhost:4200
```

---

## 🇺🇸 English

A web Pokédex built with Angular 12 and PrimeNG that consumes the PokéAPI. It lists Pokémon with pagination and search by name, and each card shows species, types, abilities, height, weight, base stats, a sprite carousel (normal and shiny) and accordions with the evolution chain, moves, all sprites and the games where it appears. The Pokédex module is lazy loaded.

Demo: https://pokedex-angular-self.vercel.app/pokemons

To run: `npm install` and `npm start`, then open http://localhost:4200.
