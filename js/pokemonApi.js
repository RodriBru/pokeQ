const POKEAPI_BASE = "https://pokeapi.co/api/v2";

const POKE_TYPE_MAP = {
  normal: "normal",
  fire: "fire",
  water: "water",
  electric: "electric",
  grass: "grass",
  ice: "ice",
  fighting: "fighting",
  poison: "poison",
  ground: "ground",
  flying: "flying",
  psychic: "psychic",
  bug: "bug",
  rock: "rock",
  ghost: "ghost",
  dragon: "dragon",
  dark: "dark",
  steel: "steel",
  fairy: "fairy"
};

function normalizePokemonName(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "");
}

async function fetchPokemon(name) {
  const normalized = normalizePokemonName(name);
  if (!normalized) throw new Error("Ingresá un nombre de Pokémon.");

  const response = await fetch(`${POKEAPI_BASE}/pokemon/${encodeURIComponent(normalized)}`);
  if (!response.ok) {
    throw new Error("No encontré ese Pokémon en PokéAPI. Revisá el nombre o probá en inglés.");
  }

  const data = await response.json();

  return {
    id: data.id,
    name: data.name,
    displayName: prettifyPokemonName(data.name),
    sprite:
      data.sprites?.other?.["official-artwork"]?.front_default ||
      data.sprites?.other?.home?.front_default ||
      data.sprites?.front_default ||
      "",
    types: data.types.map(entry => POKE_TYPE_MAP[entry.type.name]).filter(Boolean),
    abilities: data.abilities.map(entry => prettifyPokemonName(entry.ability.name)),
    stats: Object.fromEntries(data.stats.map(entry => [entry.stat.name, entry.base_stat])),
    moves: data.moves.slice(0, 40).map(entry => prettifyPokemonName(entry.move.name)),
    raw: data
  };
}

function prettifyPokemonName(name) {
  return name
    .split("-")
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function inferRoleFromStats(stats) {
  const hp = stats.hp ?? 0;
  const atk = stats.attack ?? 0;
  const def = stats.defense ?? 0;
  const spa = stats["special-attack"] ?? 0;
  const spd = stats["special-defense"] ?? 0;
  const spe = stats.speed ?? 0;

  if (spe >= 100 && spa >= atk && spa >= 100) return "Special Sweeper";
  if (spe >= 95 && atk > spa && atk >= 100) return "Physical Sweeper";
  if (hp + def + spd >= 300 && Math.max(atk, spa) >= 95) return "Tank";
  if (def >= 110 && hp >= 70) return "Physical Wall";
  if (spd >= 110 && hp >= 70) return "Special Wall";
  if (Math.max(atk, spa) >= 110) return atk >= spa ? "Physical Sweeper" : "Special Sweeper";
  if (spe >= 100) return "Speed Control";
  return "Support";
}
