// ==========================================================================
// MULTIVERSE MANAGER (Central Clock Orchestrator & Multi-Universe State)
// ==========================================================================

import { Universe } from './Universe.js';
import { LLMService } from '../ai/LLMService.js';
import { UnificationEngine } from './UnificationEngine.js';

export class MultiverseManager {
  constructor() {
    this.universes = [];
    this.activeUniverseId = null;

    // Simulation Clock
    this.isPaused = false;
    this.tickSpeed = 1; // 1x, 2x, 5x
    this.baseTickInterval = 4000;
    this.timer = null;
    this.globalTickCount = 0;

    // Player Resources
    this.divineTokens = 1000;
    this.tokensBurnedTotal = 0;

    // Selected Viewport Target
    this.selectedTarget = null;
    this.selectedTargetType = 'tribe'; // 'tribe' | 'civ'

    // Subscriptions
    this.subscribers = [];

    this.initDefaultUniverses();
    this.startClock();
  }

  initDefaultUniverses() {
    const u1 = new Universe({
      name: 'Dimension Kai-01',
      stage: 'tribal',
      climate: 'paradise',
      civCount: 4,
      energyAbundance: 1.2,
      cataclysmFrequency: 2
    });

    const u2 = new Universe({
      name: 'Dimension Kai-02',
      stage: 'tribal',
      climate: 'volcanic',
      civCount: 4,
      energyAbundance: 1.8,
      cataclysmFrequency: 4
    });

    this.universes.push(u1, u2);
    this.activeUniverseId = u1.id;
  }

  getActiveUniverse() {
    return this.universes.find(u => u.id === this.activeUniverseId) || this.universes[0];
  }

  setActiveUniverse(id) {
    this.activeUniverseId = id;
    this.selectedTarget = null;
    this.notify('universeChanged', { activeUniverse: this.getActiveUniverse() });
  }

  selectTarget(target, type = 'tribe') {
    this.selectedTarget = target;
    this.selectedTargetType = type;
    this.notify('targetSelected', { target, type });
  }

  getSelectedTarget() {
    return this.selectedTarget;
  }

  spendDivineTokens(amount) {
    if (this.divineTokens >= amount) {
      this.divineTokens -= amount;
      this.notify('manaUpdated', this.divineTokens);
      this.notify('metricsUpdated', { divineTokens: this.divineTokens, tokensBurned: this.tokensBurnedTotal });
      return true;
    }
    return false;
  }

  addDivineTokens(amount) {
    this.divineTokens += amount;
    this.notify('manaUpdated', this.divineTokens);
    this.notify('metricsUpdated', { divineTokens: this.divineTokens, tokensBurned: this.tokensBurnedTotal });
  }

  startClock() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (!this.isPaused) {
        this.advanceTick();
      }
    }, this.baseTickInterval / this.tickSpeed);
  }

  setSpeed(speedMultiplier) {
    this.tickSpeed = speedMultiplier;
    this.startClock();
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    this.notify('pauseToggled', { isPaused: this.isPaused });
    return this.isPaused;
  }

  async advanceTick() {
    this.globalTickCount++;
    this.divineTokens += 15;

    for (const universe of this.universes) {
      if (universe.isErased) continue;
      universe.ageInEpochs += 0.1;

      // 1. Check Cataclysm
      const cataclysm = universe.rollCataclysm();
      if (cataclysm) {
        this.notify('chronicleEvent', cataclysm);
      }

      // 2. STAGE: Tribal
      if (universe.stage === 'tribal') {
        const tribeEvents = universe.tickTribes();
        tribeEvents.forEach(e => this.notify('chronicleEvent', e));

        const unifTarget = UnificationEngine.checkUnificationTriggers(universe);
        if (unifTarget) {
          const result = await UnificationEngine.executeUnificationCeremony(universe, unifTarget);
          this.notify('chronicleEvent', result.event);
          this.notify('unificationTriggered', result);
        }
      } 
      // 3. STAGE: Civilization
      else {
        universe.tickCivilizations();

        for (const civ of universe.civilizations) {
          const otherCivs = universe.civilizations.filter(c => c.id !== civ.id);
          const result = await LLMService.executeCivTick(civ, universe, otherCivs);

          if (result.tokensUsed) {
            this.tokensBurnedTotal += result.tokensUsed;
            civ.tokensBurnedTotal = (civ.tokensBurnedTotal || 0) + result.tokensUsed;
          }

          if (result.data) {
            if (result.data.thought_process) {
              civ.latestThought = result.data.thought_process;
            }
            if (result.data.leader) {
              civ.leader = result.data.leader;
            }
            if (result.data.philosophy) {
              civ.philosophy = result.data.philosophy;
            }
            if (result.data.population_delta_percent !== undefined) {
              civ.population = Math.max(50, Math.floor(civ.population * (1 + result.data.population_delta_percent / 100)));
            }
            if (result.data.military_delta_percent !== undefined) {
              civ.militaryPower = Math.max(20, Math.floor(civ.militaryPower * (1 + result.data.military_delta_percent / 100)));
            }
            if (result.data.megastructure_building && !civ.megastructures.includes(result.data.megastructure_building)) {
              civ.megastructures.push(result.data.megastructure_building);
            }

            if (result.data.diplomacy_actions && Array.isArray(result.data.diplomacy_actions)) {
              for (const action of result.data.diplomacy_actions) {
                const target = universe.civilizations.find(c => c.name.toLowerCase().includes(action.target_civ_name.toLowerCase()));
                if (target && target.id !== civ.id) {
                  if (action.action === 'declare_war') {
                    civ.relations[target.id] = 'war';
                    target.relations[civ.id] = 'war';
                    const warEvent = {
                      type: 'war',
                      category: 'war',
                      title: 'Declaration of Interstellar War',
                      text: `${civ.name} declared war on ${target.name}. "${action.message}"`,
                      timestamp: new Date().toLocaleTimeString()
                    };
                    universe.historyEvents.push(warEvent);
                    this.notify('chronicleEvent', warEvent);
                  } else if (action.action === 'form_alliance') {
                    civ.relations[target.id] = 'alliance';
                    target.relations[civ.id] = 'alliance';
                    const allyEvent = {
                      type: 'divine',
                      category: 'divine',
                      title: 'Alliance Pact Formed',
                      text: `${civ.name} and ${target.name} forged a cosmic alliance.`,
                      timestamp: new Date().toLocaleTimeString()
                    };
                    universe.historyEvents.push(allyEvent);
                    this.notify('chronicleEvent', allyEvent);
                  }
                }
              }
            }

            if (result.data.technology_discovered && !civ.technologies.includes(result.data.technology_discovered)) {
              civ.technologies.push(result.data.technology_discovered);
              civ.techLevel = (civ.techLevel || 1) + 1;

              if (civ.techLevel % 3 === 0) {
                civ.epochIndex = Math.min(8, (civ.epochIndex || 0) + 1);
                civ.epoch = ['Tribal Dawn', 'Bronze Age', 'Iron Age', 'Industrial Age', 'Atomic Age', 'Cybernetic Age', 'Stellar Age', 'Interdimensional', 'Ascendant Godhood'][civ.epochIndex];
              }

              const techEvent = {
                type: 'tech',
                category: 'tech',
                title: 'Epochal Breakthrough Discovered',
                text: `${civ.name} researched "${result.data.technology_discovered}" (${civ.epoch}).`,
                timestamp: new Date().toLocaleTimeString()
              };
              universe.historyEvents.push(techEvent);
              this.notify('chronicleEvent', techEvent);
            }
          }
        }
      }
    }

    this.notify('tickCompleted', { tick: this.globalTickCount });
    this.notify('metricsUpdated', { divineTokens: this.divineTokens, tokensBurned: this.tokensBurnedTotal });
  }

  dispatchChronicleEvent(event) {
    this.notify('chronicleEvent', event);
  }

  subscribe(callback) {
    this.subscribers.push(callback);
  }

  notify(event, data) {
    this.subscribers.forEach(cb => {
      try {
        cb(event, data);
      } catch (e) {
        console.error('Subscriber error:', e);
      }
    });
  }
}

export const multiverseManager = new MultiverseManager();
