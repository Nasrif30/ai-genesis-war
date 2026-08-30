// ==========================================================================
// UNIVERSE (DIMENSION) CLASS
// ==========================================================================

import { Civilization } from './Civilization.js';
import { Tribe } from './Tribe.js';
import { LLM_MODELS, PROVIDER_LORE } from '../ai/ProviderRegistry.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class Universe {
  constructor(options = {}) {
    this.id = options.id || `univ-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    this.name = options.name || 'Dimension Kai-01';
    this.stage = options.stage || 'tribal'; // 'tribal' | 'civilization'

    this.climate = options.climate || 'paradise'; // 'paradise' | 'volcanic' | 'ice' | 'void'
    this.physics = {
      energyAbundance: options.energyAbundance || 1.2,
      timeDilation: options.timeDilation || 1.0,
      cataclysmFrequency: options.cataclysmFrequency || 2
    };

    this.tribes = [];
    this.civilizations = [];
    this.historyEvents = [];
    this.isErased = false;
    this.ageInEpochs = 0;

    if (this.stage === 'tribal') {
      this.initTribalStage(options.civCount || 4);
    } else {
      this.initCivilizations(options.civCount || 4);
    }
  }

  initTribalStage(count = 4) {
    this.tribes = [];
    const models = Object.keys(LLM_MODELS);
    const countClamped = Math.min(count, models.length);

    for (let i = 0; i < countClamped; i++) {
      const modelKey = models[i % models.length];
      const modelConfig = LLM_MODELS[modelKey];
      const provLore = PROVIDER_LORE[modelConfig.provider] || {};

      const angle = (i / countClamped) * Math.PI * 2 + (Math.random() * 0.4 - 0.2);
      const dist = 110 + Math.random() * 80;

      const tribe = new Tribe({
        name: provLore.tribeName || `The ${modelConfig.name} Tribe`,
        epithet: modelConfig.archetype,
        color: modelConfig.color,
        glowColor: modelConfig.glowColor,
        baseIntelligence: modelConfig.baseIntelligence,
        population: Math.floor(Math.random() * 80 + 100),
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        providerInfo: {
          provider: modelConfig.provider,
          model: modelConfig.modelName,
          temperature: modelConfig.temperature
        }
      });
      this.tribes.push(tribe);
    }
  }

  initCivilizations(count = 4) {
    this.civilizations = [];
    const models = Object.keys(LLM_MODELS);
    const countClamped = Math.min(count, models.length);

    for (let i = 0; i < countClamped; i++) {
      const modelKey = models[i % models.length];
      const modelConfig = LLM_MODELS[modelKey];
      const provLore = PROVIDER_LORE[modelConfig.provider] || {};

      const civ = new Civilization({
        name: provLore.civName || `The ${modelConfig.name} Empire`,
        epithet: modelConfig.archetype,
        color: modelConfig.color,
        orbitRadius: 100 + i * 45,
        orbitSpeed: 0.003 + (countClamped - i) * 0.001,
        population: 1200 + i * 300,
        militaryPower: 450 + i * 80
      });
      this.civilizations.push(civ);
    }
  }

  tickTribes() {
    const discoveredEvents = [];

    this.tribes.forEach(tribe => {
      tribe.tickNomadicDrift();

      const discovered = tribe.tryDiscoverMilestone();
      if (discovered) {
        discoveredEvents.push({
          type: 'tech',
          category: 'tech',
          title: 'Tribal Milestone Discovered',
          text: `${tribe.name} formulated the secret of "${discovered}".`,
          timestamp: new Date().toLocaleTimeString()
        });
      }

      const otherTribesCount = this.tribes.filter(t => t.id !== tribe.id).length;
      const wentFeral = tribe.updateFeralStatus(otherTribesCount);
      if (wentFeral) {
        soundEngine.playWarAlarm();
        discoveredEvents.push({
          type: 'war',
          category: 'war',
          title: 'Tribal Clan Regressed Feral',
          text: `Isolated from the cosmos, ${tribe.name} regressed into wild marauders.`,
          timestamp: new Date().toLocaleTimeString()
        });
      }
    });

    // Check collisions
    for (let i = 0; i < this.tribes.length; i++) {
      for (let j = i + 1; j < this.tribes.length; j++) {
        const t1 = this.tribes[i];
        const t2 = this.tribes[j];
        if (!t1 || !t2) continue;

        const dist = Math.hypot(t1.x - t2.x, t1.y - t2.y);
        if (dist < 28) {
          const power1 = t1.population * (t1.isFeral ? 1.4 : 1.0) * (t1.discoveredMilestones.length + 1);
          const power2 = t2.population * (t2.isFeral ? 1.4 : 1.0) * (t2.discoveredMilestones.length + 1);

          let winner = t1;
          let loser = t2;
          if (power2 > power1) {
            winner = t2;
            loser = t1;
          }

          winner.absorb(loser);
          this.tribes = this.tribes.filter(t => t.id !== loser.id);

          discoveredEvents.push({
            type: 'war',
            category: 'war',
            title: 'Intertribal Clan Absorbed',
            text: `In a clash of spears and stones, ${winner.name} conquered and absorbed ${loser.name}.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playWarAlarm();
        }
      }
    }

    discoveredEvents.forEach(e => this.historyEvents.push(e));
    return discoveredEvents;
  }

  tickCivilizations() {
    this.civilizations.forEach(civ => {
      civ.tickOrbit();
    });
  }

  rollCataclysm() {
    const rate = this.physics.cataclysmFrequency;
    const chance = rate * 0.04;
    if (Math.random() > chance) return null;

    const types = ['meteor', 'radiation', 'rift', 'anomaly'];
    const chosenType = types[Math.floor(Math.random() * types.length)];

    let event = null;
    if (chosenType === 'meteor') {
      const victim = this.stage === 'civilization'
        ? this.civilizations[Math.floor(Math.random() * this.civilizations.length)]
        : this.tribes[Math.floor(Math.random() * this.tribes.length)];

      if (victim) {
        victim.population = Math.max(10, Math.floor(victim.population * 0.7));
        event = {
          type: 'cataclysm',
          category: 'cataclysm',
          title: 'Meteor Impact',
          text: `A meteor cluster struck ${victim.name}'s territory, causing heavy casualties.`,
          timestamp: new Date().toLocaleTimeString()
        };
      }
    } else if (chosenType === 'radiation') {
      event = {
        type: 'cataclysm',
        category: 'cataclysm',
        title: 'Cosmic Radiation Flare',
        text: `A stellar solar flare swept across ${this.name}, scrambling communications.`,
        timestamp: new Date().toLocaleTimeString()
      };
    } else {
      event = {
        type: 'cataclysm',
        category: 'cataclysm',
        title: 'Spacetime Rift Anomaly',
        text: `A localized spacetime rift opened in ${this.name}. Gravitational waves destabilized orbital trajectories.`,
        timestamp: new Date().toLocaleTimeString()
      };
    }

    if (event) {
      this.historyEvents.push(event);
      soundEngine.playSmiteSound();
    }
    return event;
  }
}
