import { bulbasaurChain, link, pokemonResponse, speciesUrl, spritesFor } from '../../../testing/pokeapi-fixtures';
import type { Genus, PokemonSprites } from './pokeapi.models';
import {
  collectSpriteUrls,
  flattenEvolutionChain,
  frontSpritesFirst,
  idFromResourceUrl,
  normalizeSearchTerm,
  selectGenus,
  selectMainSprite,
  selectShinySprite,
  toPokemonDetails,
} from './pokemon.mappers';

const genus = (text: string, language: string): Genus => ({ genus: text, language: { name: language, url: '' } });

describe('pokemon.mappers', () => {
  describe('collectSpriteUrls', () => {
    it('returns every non-null leaf in depth-first order', () => {
      const urls = collectSpriteUrls({
        a: 'a.png',
        b: null,
        nested: { c: 'c.png', deeper: { d: 'd.png', e: null } },
        f: 'f.png',
      });

      expect(urls).toEqual(['a.png', 'c.png', 'd.png', 'f.png']);
    });

    it('keeps only URLs containing the fragment', () => {
      expect(collectSpriteUrls(spritesFor(25), 'shiny')).toEqual([
        expect.stringContaining('/shiny/25.png'),
        expect.stringContaining('/back/shiny/25.png'),
        expect.stringContaining('/home/shiny/25.png'),
      ]);
    });

    it('returns an empty list for an empty tree', () => {
      expect(collectSpriteUrls({})).toEqual([]);
    });
  });

  describe('frontSpritesFirst', () => {
    it('moves back sprites to the end preserving relative order', () => {
      expect(frontSpritesFirst(['back/1.png', 'front/1.png', 'back/2.png', 'front/2.png'])).toEqual([
        'front/1.png',
        'front/2.png',
        'back/1.png',
        'back/2.png',
      ]);
    });
  });

  describe('selectMainSprite', () => {
    const base: PokemonSprites = { front_default: 'default.png', other: { varied: 'any.png' } };

    it('prefers the HOME artwork', () => {
      expect(selectMainSprite(spritesFor(1))).toContain('/other/home/1.png');
    });

    it('falls back to Dream World, then the default sprite, then any sprite', () => {
      expect(selectMainSprite({ ...base, other: { dream_world: { front_default: 'dream.svg' } } })).toBe('dream.svg');
      expect(selectMainSprite(base)).toBe('default.png');
      expect(selectMainSprite({ front_default: null, versions: { old: 'old.png' } })).toBe('old.png');
    });

    it('returns null when there is no sprite at all', () => {
      expect(selectMainSprite({ front_default: null })).toBeNull();
    });
  });

  describe('selectShinySprite', () => {
    it('prefers the HOME shiny artwork', () => {
      expect(selectShinySprite(spritesFor(1))).toContain('/other/home/shiny/1.png');
    });

    it('falls back to the first front-facing shiny sprite', () => {
      expect(selectShinySprite({ front_default: null, back_shiny: 'back/shiny.png', front_shiny: 'shiny.png' })).toBe(
        'shiny.png',
      );
    });

    it('returns null when there is no front-facing shiny sprite', () => {
      expect(selectShinySprite({ front_default: 'a.png', back_shiny: 'back/shiny.png' })).toBeNull();
    });
  });

  describe('selectGenus', () => {
    const genera = [genus('たねポケモン', 'ja'), genus('Pokémon Graine', 'fr'), genus('Seed Pokémon', 'en')];

    it('selects by language name instead of array position', () => {
      expect(selectGenus(genera)).toBe('Seed Pokémon');
      expect(selectGenus(genera, 'fr')).toBe('Pokémon Graine');
    });

    it('falls back to English, then to the first entry, then to null', () => {
      expect(selectGenus(genera, 'pt-br')).toBe('Seed Pokémon');
      expect(selectGenus([genus('たねポケモン', 'ja')])).toBe('たねポケモン');
      expect(selectGenus([])).toBeNull();
    });
  });

  describe('flattenEvolutionChain', () => {
    it('lists a linear chain from the base form', () => {
      expect(flattenEvolutionChain(bulbasaurChain.chain).map(({ name }) => name)).toEqual([
        'bulbasaur',
        'ivysaur',
        'venusaur',
      ]);
    });

    it('lists branched chains in pre-order', () => {
      const eevee = link(133, 'eevee', [link(134, 'vaporeon'), link(135, 'jolteon'), link(136, 'flareon')]);
      const oddish = link(43, 'oddish', [link(44, 'gloom', [link(45, 'vileplume'), link(182, 'bellossom')])]);

      expect(flattenEvolutionChain(eevee).map(({ name }) => name)).toEqual(['eevee', 'vaporeon', 'jolteon', 'flareon']);
      expect(flattenEvolutionChain(oddish).map(({ name }) => name)).toEqual([
        'oddish',
        'gloom',
        'vileplume',
        'bellossom',
      ]);
    });

    it('returns only the species itself when it does not evolve', () => {
      expect(flattenEvolutionChain(link(128, 'tauros'))).toEqual([{ name: 'tauros', url: speciesUrl(128) }]);
    });
  });

  describe('idFromResourceUrl', () => {
    it('extracts the trailing id with or without a slash', () => {
      expect(idFromResourceUrl('https://pokeapi.co/api/v2/pokemon-species/25/')).toBe(25);
      expect(idFromResourceUrl('https://pokeapi.co/api/v2/pokemon-species/25')).toBe(25);
    });

    it('returns null when the URL has no id', () => {
      expect(idFromResourceUrl('https://pokeapi.co/api/v2/pokemon/pikachu/')).toBeNull();
    });
  });

  describe('normalizeSearchTerm', () => {
    it.each([
      ['  PIKACHU ', 'pikachu'],
      ['Mr Mime', 'mr-mime'],
      ['#025', '25'],
      ['007', '7'],
      ['   ', ''],
    ])('normalizes %j to %j', (raw, expected) => {
      expect(normalizeSearchTerm(raw)).toBe(expected);
    });
  });

  describe('toPokemonDetails', () => {
    it('maps the API payload into the view model', () => {
      const details = toPokemonDetails(pokemonResponse(1, 'bulbasaur'));

      expect(details).toEqual({
        id: 1,
        name: 'bulbasaur',
        speciesName: 'bulbasaur',
        speciesUrl: speciesUrl(1),
        types: ['grass', 'poison'],
        abilities: ['overgrow', 'chlorophyll'],
        height: 7,
        weight: 69,
        stats: [
          { name: 'hp', value: 45 },
          { name: 'attack', value: 49 },
        ],
        moves: ['cut', 'tackle'],
        games: ['red', 'yellow'],
        carouselSprites: [
          expect.stringContaining('/other/home/1.png'),
          expect.stringContaining('/other/home/shiny/1.png'),
        ],
        sprites: expect.any(Array),
      });
    });

    it('lists every sprite with back sprites last', () => {
      const { sprites } = toPokemonDetails(pokemonResponse(1, 'bulbasaur'));

      expect(sprites).toHaveLength(8);
      expect(sprites.slice(-2).every((url) => url.includes('/back/'))).toBe(true);
    });

    it('omits missing carousel sprites instead of rendering empty slides', () => {
      const details = toPokemonDetails(pokemonResponse(1, 'bulbasaur', { sprites: { front_default: 'only.png' } }));

      expect(details.carouselSprites).toEqual(['only.png']);
    });
  });
});
