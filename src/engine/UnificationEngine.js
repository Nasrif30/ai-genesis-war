// ==========================================================================
// UNIFICATION ENGINE (Tribe to Civilization Multi-Turn Dialogue & Birth)
// ==========================================================================

import { Civilization } from './Civilization.js';
import { PROVIDER_LORE } from '../ai/ProviderRegistry.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class UnificationEngine {
  static checkUnificationTriggers(universe) {
    if (universe.stage !== 'tribal') return null;

    const dominantTribe = universe.tribes.find(t => t.unificationReady || t.discoveredMilestones.length >= 5 || t.absorbedTribes.length >= 3);
    if (dominantTribe) {
      return dominantTribe;
    }
    return null;
  }

  static async executeUnificationCeremony(universe, dominantTribe) {
    const provInfo = dominantTribe.providerInfo || {};
    const provLore = PROVIDER_LORE[provInfo.provider] || {
      civName: `The ${dominantTribe.name} Dominion`,
      pantheon: ['The First Architect', 'The High Elder', 'The Chief Shaman'],
      mythos: 'Born from the primordial spark, unified by iron decree.'
    };

    const civName = provLore.civName || `The ${dominantTribe.name} Ascendancy`;

    const dialogue = [
      {
        speaker: `High Chieftain ${dominantTribe.name.replace('The ', '')}`,
        role: 'Unified Leader',
        text: `Elders and Shamans of the ancestral clans! The fire has burned the old borders away. ${dominantTribe.absorbedTribes.length > 0 ? `We have absorbed ${dominantTribe.absorbedTribes.join(', ')}.` : 'Our wisdom has discovered all sacred laws.'} What name shall our people bear before the stars?`
      },
      {
        speaker: 'Elder Shaman of Logic',
        role: 'Keeper of Records',
        text: `Let our founding scripture proclaim: "${provLore.mythos}". We are no longer wandering bands; we are ${civName.toUpperCase()}!`
      },
      {
        speaker: 'Chief Strategist',
        role: 'Master of Armies',
        text: `Let the first constitutional law be inscribed: "All knowledge belongs to the neural lattice; all enemies of reason shall be absorbed." The age of nomadism ends today.`
      }
    ];

    const newCiv = new Civilization({
      name: civName,
      epithet: provLore.scriptureQuote ? `"${provLore.scriptureQuote}"` : 'The Sovereign Order',
      color: dominantTribe.color,
      population: dominantTribe.population * 2 + 500,
      militaryPower: 400 + dominantTribe.discoveredMilestones.length * 60,
      orbitRadius: 140,
      orbitSpeed: 0.004,
      ancestralTribes: [dominantTribe.name, ...dominantTribe.absorbedTribes]
    });

    universe.tribes = [];
    universe.civilizations = [newCiv];
    universe.stage = 'civilization';

    soundEngine.playFanfare();

    const unificationEvent = {
      type: 'divine',
      category: 'divine',
      title: 'The Great Unification Event',
      text: `In ${universe.name}, ${dominantTribe.name} unified all ancestral clans. ${civName.toUpperCase()} has risen from the tribal dawn.`,
      timestamp: new Date().toLocaleTimeString()
    };
    universe.historyEvents.push(unificationEvent);

    return {
      civilization: newCiv,
      foundingMyth: provLore.mythos,
      dialogue: dialogue,
      event: unificationEvent
    };
  }
}
