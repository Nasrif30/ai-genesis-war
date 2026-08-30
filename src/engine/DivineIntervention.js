// ==========================================================================
// DIVINE INTERVENTION ENGINE (The Player's Divine Hand)
// ==========================================================================

import { soundEngine } from '../audio/AudioEngine.js';

export const DIVINE_POWERS = {
  RESOURCE: { id: 'resource', name: 'Resource Cache', cost: 100 },
  PROPHECY: { id: 'prophecy', name: 'God Prophecy', cost: 150 },
  MIRACLE: { id: 'miracle', name: 'Cosmic Miracle', cost: 250 },
  SMITE: { id: 'smite', name: 'Divine Smite', cost: 300 },
  RIFT: { id: 'rift', name: 'Dimensional Rift', cost: 400 },
  CATACLYSM: { id: 'cataclysm', name: 'Summon Cataclysm', cost: 500 }
};

export class DivineIntervention {
  static castResourceCache(universeManager, targetCivId = null) {
    if (!universeManager.spendDivineTokens(DIVINE_POWERS.RESOURCE.cost)) {
      return { success: false, reason: 'Insufficient Divine Mana!' };
    }

    const activeU = universeManager.getActiveUniverse();
    const targetCiv = targetCivId
      ? activeU.civilizations.find(c => c.id === targetCivId)
      : activeU.civilizations[Math.floor(Math.random() * activeU.civilizations.length)];

    if (!targetCiv) {
      if (activeU.tribes && activeU.tribes.length > 0) {
        const tribe = activeU.tribes[0];
        tribe.population += 100;
        tribe.hungerLevel = Math.max(0, tribe.hungerLevel - 40);
        soundEngine.playMiracleSound();
        return { success: true, event: { type: 'divine', title: 'Celestial Bounty', text: `The Supreme Architect bestowed a cosmic supply cache upon ${tribe.name}.` } };
      }
      return { success: false, reason: 'No valid entity in active dimension.' };
    }

    targetCiv.population += Math.floor(targetCiv.population * 0.25) + 500;
    targetCiv.militaryPower += 300;
    soundEngine.playMiracleSound();

    const event = {
      type: 'divine',
      category: 'divine',
      title: 'Celestial Bounty Bestowed',
      text: `The Supreme Architect dropped a celestial resource cache upon ${targetCiv.name}. Population and industrial capacity surged.`,
      timestamp: new Date().toLocaleTimeString()
    };
    activeU.historyEvents.push(event);
    universeManager.dispatchChronicleEvent(event);

    return { success: true, event };
  }

  static castProphecy(universeManager, targetCivId, prophecyText) {
    if (!universeManager.spendDivineTokens(DIVINE_POWERS.PROPHECY.cost)) {
      return { success: false, reason: 'Insufficient Divine Mana!' };
    }

    const activeU = universeManager.getActiveUniverse();
    const targetCiv = activeU.civilizations.find(c => c.id === targetCivId) || activeU.tribes.find(t => t.id === targetCivId);
    if (!targetCiv) return { success: false, reason: 'Target not found.' };

    targetCiv.activeProphecy = prophecyText;
    soundEngine.playMiracleSound();

    const text = prophecyText.length > 80 ? prophecyText.slice(0, 80) + '...' : prophecyText;
    const event = {
      type: 'divine',
      category: 'divine',
      title: 'Divine Revelation Transmitted',
      text: `A divine transmission echoed directly into ${targetCiv.name}'s consciousness: "${text}"`,
      timestamp: new Date().toLocaleTimeString()
    };
    activeU.historyEvents.push(event);
    universeManager.dispatchChronicleEvent(event);

    return { success: true, event };
  }

  static castMiracle(universeManager, targetCivId = null) {
    if (!universeManager.spendDivineTokens(DIVINE_POWERS.MIRACLE.cost)) {
      return { success: false, reason: 'Insufficient Divine Mana!' };
    }

    const activeU = universeManager.getActiveUniverse();
    const targetCiv = targetCivId
      ? activeU.civilizations.find(c => c.id === targetCivId)
      : activeU.civilizations[0] || activeU.tribes[0];

    if (!targetCiv) return { success: false, reason: 'No active entity in dimension.' };

    const invented = targetCiv.epochIndex !== undefined ? `Quantum Nexus Synthesis` : `Sacred Terrace Canal`;
    if (targetCiv.technologies) targetCiv.technologies.push(invented);
    soundEngine.playMiracleSound();

    const event = {
      type: 'tech',
      category: 'tech',
      title: 'Cosmic Miracle Manifested',
      text: `Divine illumination struck ${targetCiv.name}. They instantly formulated "${invented}".`,
      timestamp: new Date().toLocaleTimeString()
    };
    activeU.historyEvents.push(event);
    universeManager.dispatchChronicleEvent(event);

    return { success: true, event };
  }

  static castSmite(universeManager, targetCivId = null) {
    if (!universeManager.spendDivineTokens(DIVINE_POWERS.SMITE.cost)) {
      return { success: false, reason: 'Insufficient Divine Mana!' };
    }

    const activeU = universeManager.getActiveUniverse();
    const targetCiv = targetCivId
      ? activeU.civilizations.find(c => c.id === targetCivId)
      : activeU.civilizations[0];

    soundEngine.playSmiteSound();

    if (!targetCiv) {
      if (activeU.tribes && activeU.tribes.length > 0) {
        const tribe = activeU.tribes[0];
        tribe.population = Math.max(20, Math.floor(tribe.population * 0.5));
        tribe.fearLevel = 100;
        const event = {
          type: 'war',
          category: 'war',
          title: 'Divine Smite Unleashed',
          text: `Celestial lightning annihilated the high totem of ${tribe.name}. Fear level escalated to maximum.`,
          timestamp: new Date().toLocaleTimeString()
        };
        activeU.historyEvents.push(event);
        universeManager.dispatchChronicleEvent(event);
        return { success: true, event };
      }
      return { success: false, reason: 'No target found.' };
    }

    const oldLeader = targetCiv.leader ? targetCiv.leader.name : 'The Ruler';
    targetCiv.leader = {
      name: `Emergency Regent ${Math.floor(Math.random() * 90 + 10)}`,
      title: 'Interim Martial Sovereign',
      traits: ['Zealous', 'Paranoid'],
      succession_status: 'crisis'
    };
    targetCiv.stability = Math.max(10, (targetCiv.stability || 80) - 40);

    const event = {
      type: 'war',
      category: 'war',
      title: 'Divine Smite Unleashed',
      text: `Celestial lightning annihilated ${oldLeader} of ${targetCiv.name}. A chaotic succession crisis has gripped the empire.`,
      timestamp: new Date().toLocaleTimeString()
    };
    activeU.historyEvents.push(event);
    universeManager.dispatchChronicleEvent(event);

    return { success: true, event };
  }

  static castDimensionalRift(universeManager) {
    if (!universeManager.spendDivineTokens(DIVINE_POWERS.RIFT.cost)) {
      return { success: false, reason: 'Insufficient Divine Mana!' };
    }

    const activeU = universeManager.getActiveUniverse();
    soundEngine.playWarAlarm();

    const event = {
      type: 'cataclysm',
      category: 'cataclysm',
      title: 'Dimensional Rift Opened',
      text: `The fabric of spacetime tore open in ${activeU.name}. Gravitational waves ripple across all neighboring universes.`,
      timestamp: new Date().toLocaleTimeString()
    };
    activeU.historyEvents.push(event);
    universeManager.dispatchChronicleEvent(event);

    return { success: true, event };
  }

  static castCataclysm(universeManager) {
    if (!universeManager.spendDivineTokens(DIVINE_POWERS.CATACLYSM.cost)) {
      return { success: false, reason: 'Insufficient Divine Mana!' };
    }

    const activeU = universeManager.getActiveUniverse();
    soundEngine.playSmiteSound();

    const victim = activeU.civilizations[0] || activeU.tribes[0];
    if (victim) {
      victim.population = Math.max(20, Math.floor((victim.population || 500) * 0.4));
    }

    const event = {
      type: 'cataclysm',
      category: 'cataclysm',
      title: 'Cosmic Cataclysm Summoned',
      text: `A wrathful asteroid storm rained down upon ${victim ? victim.name : 'the cosmos'}. Severe sector casualties reported.`,
      timestamp: new Date().toLocaleTimeString()
    };
    activeU.historyEvents.push(event);
    universeManager.dispatchChronicleEvent(event);

    return { success: true, event };
  }
}

export const DivineInterventionSystem = DivineIntervention;
