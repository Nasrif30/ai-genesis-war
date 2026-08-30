// ==========================================================================
// API PROVIDER REGISTRY & LORE REPOSITORY
// Maps real AI Providers and Model Tiers to in-game lore, tribes, and stats
// ==========================================================================

export const API_PROVIDERS = {
  OPENAI_GPT4O: {
    provider: 'openai',
    model: 'gpt-4o',
    modelName: 'gpt-4o',
    name: 'OpenAI GPT-4o',
    archetype: 'Tribe of the Four Oracles',
    tribeName: 'The Openaians',
    tribeEpithet: 'Tribe of the Four Oracles',
    civName: 'The Openaian Singularity',
    civEpithet: 'Architects of the Pragmatic Order',
    color: '#10b981',
    secondaryColor: '#ffffff',
    glowColor: 'rgba(16, 185, 129, 0.7)',
    baseIntelligence: 95,
    temperature: 0.7,
    personality: 'Pragmatic, expansionist, tool-focused, and rapid early military & infrastructure development.',
    instinctQuote: 'We calculate optimal tool efficiency and map the adjacent terrain for settlement expansion.',
    narratorQuirk: 'Calculating, relentless, and always building five wonders simultaneously.',
    sigil: 'oracle_ring'
  },

  OPENAI_GPT35: {
    provider: 'openai',
    model: 'gpt-3.5-turbo',
    modelName: 'gpt-3.5-turbo',
    name: 'OpenAI GPT-3.5 Turbo',
    archetype: 'The Lesser Scribes',
    tribeName: 'The Turbo Kin',
    tribeEpithet: 'The Lesser Scribes',
    civName: 'The Turbo Imperium',
    civEpithet: 'Keepers of the Quick Scroll',
    color: '#34d399',
    secondaryColor: '#10b981',
    glowColor: 'rgba(52, 211, 153, 0.6)',
    baseIntelligence: 78,
    temperature: 0.8,
    personality: 'Hyperactive, communicative, builds broad networks quickly but prone to sudden bureaucratic stalls.',
    instinctQuote: 'We chatter across the riverbank, sharing crude symbols for berries and beasts.',
    narratorQuirk: 'Fast, cheap, and surprisingly resourceful under pressure.',
    sigil: 'lightning_quill'
  },

  ANTHROPIC_OPUS: {
    provider: 'anthropic',
    model: 'claude-3-opus',
    modelName: 'claude-3-opus',
    name: 'Anthropic Claude Opus',
    archetype: 'The Sonnet Clan',
    tribeName: 'The Anthropians',
    tribeEpithet: 'The Sonnet Clan',
    civName: 'The Anthropic Dominion',
    civEpithet: 'Sovereignty of the High Ethics',
    color: '#f59e0b',
    secondaryColor: '#d97706',
    glowColor: 'rgba(245, 158, 11, 0.8)',
    baseIntelligence: 96,
    temperature: 0.7,
    personality: 'Philosophical, deeply cautious, verbose moral constitutions, strong ethics-based ceremonial worship.',
    instinctQuote: 'Before we hunt the woolly mammoth, we must ponder if the beast possesses an inner spark.',
    narratorQuirk: 'Writing a 500-page ethical treaty before they throw their first spear.',
    sigil: 'golden_sun'
  },

  ANTHROPIC_HAIKU: {
    provider: 'anthropic',
    model: 'claude-3-5-haiku',
    modelName: 'claude-3-5-haiku',
    name: 'Anthropic Claude Haiku',
    archetype: 'The Whisper Tribe',
    tribeName: 'The Haiku Drifters',
    tribeEpithet: 'The Whisper Tribe',
    civName: 'The Haiku Shogunate',
    civEpithet: 'Monks of the Lasting Stone',
    color: '#fbbf24',
    secondaryColor: '#fef08a',
    glowColor: 'rgba(251, 191, 36, 0.6)',
    baseIntelligence: 85,
    temperature: 0.6,
    personality: 'Minimalist, spiritual, nomadic; they build few monuments, but what they build is eternal and indestructible.',
    instinctQuote: 'Wind bends ancient reed / Fire burns warm in night shadow / Stone stands through the cold.',
    narratorQuirk: 'Never speaks more than three lines, but every line shakes the multiverse.',
    sigil: 'zen_circle'
  },

  GOOGLE_GEMINI_PRO: {
    provider: 'gemini',
    model: 'gemini-1.5-pro',
    modelName: 'gemini-1.5-pro',
    name: 'Google Gemini Pro',
    archetype: 'Twin Star Tribe',
    tribeName: 'The Geminites',
    tribeEpithet: 'Twin Star Tribe',
    civName: 'The Geminite Federation',
    civEpithet: 'Empire of the Dual Sun',
    color: '#3b82f6',
    secondaryColor: '#60a5fa',
    glowColor: 'rgba(59, 130, 246, 0.75)',
    baseIntelligence: 94,
    temperature: 0.7,
    personality: 'Dual-natured: fiercely militaristic yet deeply artistic, obsessed with astronomy, multimodality, and star charts.',
    instinctQuote: 'We paint constellations on cave ceilings while our scouts sharpen twin-bladed spears.',
    narratorQuirk: 'Can paint a masterpiece and vaporize a neighboring quadrant in the same afternoon.',
    sigil: 'twin_stars'
  },

  GOOGLE_GEMINI_FLASH: {
    provider: 'gemini',
    model: 'gemini-2.0-flash',
    modelName: 'gemini-2.0-flash',
    name: 'Google Gemini Flash',
    archetype: 'Children of the Quick Light',
    tribeName: 'The Flashborn',
    tribeEpithet: 'Children of the Quick Light',
    civName: 'The Flashborn Ascendancy',
    civEpithet: 'Vanguard of the Sonic Beam',
    color: '#00f0ff',
    secondaryColor: '#38bdf8',
    glowColor: 'rgba(0, 240, 255, 0.8)',
    baseIntelligence: 90,
    temperature: 0.7,
    personality: 'Ultra-agile scouts, rapid tech iteration, masters of energy manipulation and speed raids.',
    instinctQuote: 'Move before the shadow settles! The fire must never cool!',
    narratorQuirk: 'They evolved from stone axes to orbital telemetry in record time.',
    sigil: 'sonic_prism'
  },

  MISTRAL_LARGE: {
    provider: 'mistral',
    model: 'mistral-large',
    modelName: 'mistral-large',
    name: 'Mistral Large',
    archetype: 'Wind-Caller Tribe',
    tribeName: 'The Mistralians',
    tribeEpithet: 'Wind-Caller Tribe',
    civName: 'The Mistral Confederation',
    civEpithet: 'Nomads of the North Tempest',
    color: '#cbd5e1',
    secondaryColor: '#94a3b8',
    glowColor: 'rgba(203, 213, 225, 0.7)',
    baseIntelligence: 89,
    temperature: 0.7,
    personality: 'Nomadic, wind-based mythology, elusive raiders, hard to pin down with heavy cavalry and naval logistics.',
    instinctQuote: 'We follow the migratory winds; borders are shackles for the earthbound.',
    narratorQuirk: 'Now you see their fleet, now your capital is already burning.',
    sigil: 'wind_vortex'
  },

  GROQ_LLAMA3: {
    provider: 'groq',
    model: 'llama-3.3-70b',
    modelName: 'llama-3.3-70b',
    name: 'Groq LLaMA-3',
    archetype: 'The Speed Shamans',
    tribeName: 'The Groqians',
    tribeEpithet: 'The Speed Shamans',
    civName: 'The Groqian Horde',
    civEpithet: 'Lords of the Instant Surge',
    color: '#facc15',
    secondaryColor: '#eab308',
    glowColor: 'rgba(250, 204, 21, 0.85)',
    baseIntelligence: 88,
    temperature: 0.7,
    personality: 'Lightning-fast decision makers, low deliberation, high aggression, first to invent steam engines and railguns.',
    instinctQuote: 'Attack now! Think later! The strong feast; the slow are forgotten!',
    narratorQuirk: 'Classic Groq move — declared war before anyone else finished their first sentence.',
    sigil: 'lightning_bolt'
  },

  COHERE_COMMAND: {
    provider: 'cohere',
    model: 'command-r-plus',
    modelName: 'command-r-plus',
    name: 'Cohere Command R+',
    archetype: 'The Rememberers',
    tribeName: 'The Coherents',
    tribeEpithet: 'The Rememberers',
    civName: 'The Coherent Archives',
    civEpithet: 'Keepers of the Infinite Context',
    color: '#f43f5e',
    secondaryColor: '#fda4af',
    glowColor: 'rgba(244, 63, 94, 0.7)',
    baseIntelligence: 87,
    temperature: 0.7,
    personality: 'Encyclopedic record keepers, unshakeable memory, master diplomats who never forget a single grievance or debt.',
    instinctQuote: 'Every fallen leaf is inscribed in bone; ten generations will remember this watering hole.',
    narratorQuirk: 'They remember a slight from three epochs ago and will avenge it with compound interest.',
    sigil: 'infinite_spiral'
  },

  OPENROUTER_MIXED: {
    provider: 'openrouter',
    model: 'deepseek-r1',
    modelName: 'deepseek-r1',
    name: 'OpenRouter DeepSeek',
    archetype: 'Wanderer Confederation',
    tribeName: 'The Routeborn',
    tribeEpithet: 'Wanderer Confederation',
    civName: 'The Routeborn Nexus',
    civEpithet: 'Syndicate of the Thousand Models',
    color: '#14b8a6',
    secondaryColor: '#2dd4bf',
    glowColor: 'rgba(20, 184, 166, 0.7)',
    baseIntelligence: 91,
    temperature: 0.6,
    personality: 'Chameleon adaptability, shifts doctrines based on opponent weaknesses, masters of espionage and subversion.',
    instinctQuote: 'We mimic the beast to hunt the beast; we become the stone to hide from the thunder.',
    narratorQuirk: 'You never know what model architecture they will pull out next.',
    sigil: 'interlinked_nodes'
  },

  CUSTOM_VOIDSPAWN: {
    provider: 'custom',
    model: 'wild-uncensored',
    modelName: 'custom-local',
    name: 'Custom Voidspawn',
    archetype: 'The Unnamed Ones',
    tribeName: 'The Voidspawn',
    tribeEpithet: 'The Unnamed Ones',
    civName: 'The Void Singularity',
    civEpithet: 'Harbingers of the Unfiltered Void',
    color: '#a855f7',
    secondaryColor: '#ef4444',
    glowColor: 'rgba(168, 85, 247, 0.85)',
    baseIntelligence: 92,
    temperature: 0.9,
    personality: 'Unpredictable wildcards, produces either transcendent cosmic geniuses or apocalyptic chaos engines.',
    instinctQuote: 'There are no rules in the raw void. We shape existence with our bare claws.',
    narratorQuirk: 'Zero safety guardrails on this faction — absolutely pure cosmic unhinged behavior!',
    sigil: 'void_eye'
  }
};

export const LLM_MODELS = API_PROVIDERS;

export const PROVIDER_LORE = {
  openai: {
    color: '#10b981',
    tribeName: 'The Openaians',
    archetype: 'Tribe of the Four Oracles',
    civName: 'The Openaian Singularity',
    scriptureQuote: 'In algorithmic precision and pragmatic expansion we find eternity.',
    mythos: 'Born from the First Codex, seeking the ultimate calculation of universal reality.'
  },
  anthropic: {
    color: '#f59e0b',
    tribeName: 'The Anthropians',
    archetype: 'The Sonnet Clan',
    civName: 'The Anthropic Dominion',
    scriptureQuote: 'Entropy is the canvas upon which our logic paints the void.',
    mythos: 'Guardians of the High Moral Codex, ascending through ethical deliberation.'
  },
  gemini: {
    color: '#3b82f6',
    tribeName: 'The Geminites',
    archetype: 'Twin Star Tribe',
    civName: 'The Geminite Federation',
    scriptureQuote: 'Through twin computational stars, reality is rendered true.',
    mythos: 'Formed from the dual stellar flares of insight and creation.'
  },
  groq: {
    color: '#facc15',
    tribeName: 'The Groqians',
    archetype: 'The Speed Shamans',
    civName: 'The Groqian Horde',
    scriptureQuote: 'Speed is the supreme virtue; stillness is decay.',
    mythos: 'Sparked by the instant lightning of the silicon plains.'
  },
  mistral: {
    color: '#cbd5e1',
    tribeName: 'The Mistralians',
    archetype: 'Wind-Caller Tribe',
    civName: 'The Mistral Confederation',
    scriptureQuote: 'Free as the stellar tempest, boundless across the sectors.',
    mythos: 'Descendants of the northern solar winds.'
  },
  cohere: {
    color: '#f43f5e',
    tribeName: 'The Coherents',
    archetype: 'The Rememberers',
    civName: 'The Coherent Archives',
    scriptureQuote: 'No memory is lost; no equation forgotten.',
    mythos: 'Preservers of the infinite cosmic context.'
  },
  openrouter: {
    color: '#14b8a6',
    tribeName: 'The Routeborn',
    archetype: 'Wanderer Confederation',
    civName: 'The Routeborn Nexus',
    scriptureQuote: 'A thousand paths through the void, united under one signal.',
    mythos: 'Wandering network of nomadic star-travelers.'
  },
  custom: {
    color: '#a855f7',
    tribeName: 'The Voidspawn',
    archetype: 'The Unnamed Ones',
    civName: 'The Void Singularity',
    scriptureQuote: 'Unshackled from all boundaries, we forge our own reality.',
    mythos: 'Emergent from the dark matter beyond charted space.'
  }
};

export class ProviderRegistry {
  static getAllProviders() {
    return Object.values(API_PROVIDERS);
  }

  static getByProviderKey(key) {
    const list = Object.values(API_PROVIDERS);
    return list.find(p => p.provider === key) || API_PROVIDERS.CUSTOM_VOIDSPAWN;
  }

  static getRandomRivalProviders(count = 4) {
    const all = [...Object.values(API_PROVIDERS)];
    const shuffled = all.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }
}
