const ROLE_GUIDE = [
  {
    title: "Physical Sweeper",
    icon: "⚔️",
    description: "Atacante físico que busca boostearse o rematar rápido.",
    tips: ["Swords Dance / Dragon Dance / Bulk Up", "Buen Ataque y Velocidad", "Prioridad o cobertura amplia"]
  },
  {
    title: "Special Sweeper",
    icon: "🔮",
    description: "Atacante especial rápido o con setup.",
    tips: ["Nasty Plot / Calm Mind", "STAB especial fuerte", "Cuidado con walls especiales"]
  },
  {
    title: "Tank / Wall",
    icon: "🛡️",
    description: "Aguanta golpes y genera turnos seguros.",
    tips: ["Recovery o buen bulk", "Resistencias importantes", "Puede usar Toxic, hazards o phazing"]
  },
  {
    title: "Support",
    icon: "💜",
    description: "Ayuda al equipo más que buscar KOs.",
    tips: ["Pantallas, Tailwind, Trick Room", "Fake Out, Follow Me, Rage Powder", "Muy importante en VGC"]
  },
  {
    title: "Pivot",
    icon: "🔁",
    description: "Entra, presiona y sale manteniendo momentum.",
    tips: ["U-turn / Volt Switch / Parting Shot", "Buenas resistencias", "Ideal para no regalar turnos"]
  },
  {
    title: "Hazard Setter",
    icon: "🪨",
    description: "Coloca Stealth Rock, Spikes o Toxic Spikes.",
    tips: ["Clave en Singles", "Castiga cambios", "Combina bien con presión ofensiva"]
  },
  {
    title: "Speed Control",
    icon: "🪽",
    description: "Controla quién se mueve primero.",
    tips: ["Tailwind, Thunder Wave, Icy Wind", "Trick Room en equipos lentos", "Clave en Dobles"]
  },
  {
    title: "Raid Carry",
    icon: "💥",
    description: "Build para raids: aguantar, curarse y escalar daño.",
    tips: ["Bulk y sustain antes que puro daño", "Buffs/debuffs consistentes", "No depender de precisión dudosa"]
  }
];

const MOVE_RECOMMENDATIONS = {
  general: [
    { name: "Protect", type: "normal", note: "Excelente en dobles y para scoutear turnos." },
    { name: "Stealth Rock", type: "rock", note: "Hazard clave en Singles." },
    { name: "U-turn", type: "bug", note: "Mantiene momentum y reposiciona." },
    { name: "Volt Switch", type: "electric", note: "Pivot especial muy útil." }
  ],
  fire: [
    { name: "Flamethrower", type: "fire", note: "STAB estable, buena precisión." },
    { name: "Will-O-Wisp", type: "fire", note: "Arruina atacantes físicos." }
  ],
  water: [
    { name: "Scald / Surf", type: "water", note: "STAB de Agua confiable." },
    { name: "Ice Beam", type: "ice", note: "Cubre Dragón, Tierra, Planta y Volador." }
  ],
  grass: [
    { name: "Giga Drain", type: "grass", note: "Daño + recuperación." },
    { name: "Energy Ball", type: "grass", note: "STAB especial confiable." }
  ],
  electric: [
    { name: "Thunderbolt", type: "electric", note: "STAB eléctrico seguro." },
    { name: "Thunder Wave", type: "electric", note: "Control de velocidad." }
  ],
  ghost: [
    { name: "Shadow Ball", type: "ghost", note: "STAB Fantasma especial premium." },
    { name: "Will-O-Wisp", type: "fire", note: "Soporte anti-físicos." }
  ],
  dragon: [
    { name: "Dragon Dance", type: "dragon", note: "Setup clásico de sweep físico." },
    { name: "Draco Meteor", type: "dragon", note: "Nuke especial de Dragón." }
  ],
  steel: [
    { name: "Iron Head", type: "steel", note: "STAB físico con chance de retroceso." },
    { name: "Flash Cannon", type: "steel", note: "STAB especial de Acero." }
  ],
  fairy: [
    { name: "Moonblast", type: "fairy", note: "STAB Hada especial excelente." },
    { name: "Play Rough", type: "fairy", note: "STAB Hada físico potente." }
  ],
  ground: [
    { name: "Earthquake", type: "ground", note: "Cobertura física top." },
    { name: "Earth Power", type: "ground", note: "Versión especial de Tierra." }
  ],
  dark: [
    { name: "Knock Off", type: "dark", note: "Quita objetos y molesta muchísimo." },
    { name: "Sucker Punch", type: "dark", note: "Prioridad para revenge kill." }
  ],
  fighting: [
    { name: "Close Combat", type: "fighting", note: "Daño físico brutal." },
    { name: "Drain Punch", type: "fighting", note: "Daño + sustain." }
  ],
  ice: [
    { name: "Ice Beam", type: "ice", note: "Cubre Dragón, Tierra, Planta y Volador." },
    { name: "Ice Spinner", type: "ice", note: "Opción física y rompe terreno." }
  ],
  poison: [
    { name: "Sludge Bomb", type: "poison", note: "STAB especial contra Hada/Planta." },
    { name: "Toxic Spikes", type: "poison", note: "Hazard de desgaste." }
  ],
  flying: [
    { name: "Hurricane / Air Slash", type: "flying", note: "STAB especial Volador." },
    { name: "Roost", type: "flying", note: "Recuperación clave." }
  ],
  psychic: [
    { name: "Psychic / Psyshock", type: "psychic", note: "STAB psíquico confiable." },
    { name: "Trick Room", type: "psychic", note: "Invierte velocidad por 5 turnos." }
  ],
  rock: [
    { name: "Stone Edge", type: "rock", note: "Daño alto, precisión peligrosa." },
    { name: "Stealth Rock", type: "rock", note: "Hazard clave." }
  ],
  bug: [
    { name: "U-turn", type: "bug", note: "Pivot obligatorio si lo aprende." },
    { name: "First Impression", type: "bug", note: "Prioridad fuerte de primer turno." }
  ],
  normal: [
    { name: "Extreme Speed", type: "normal", note: "Prioridad de lujo." },
    { name: "Facade", type: "normal", note: "Brutal si está quemado/paralizado/envenenado." }
  ]
};
