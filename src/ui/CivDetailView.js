// ==========================================================================
// CIV & TRIBE DETAIL VIEW (Popable Entity Dossier Modal)
// ==========================================================================

import { multiverseManager } from '../engine/MultiverseManager.js';
import { LLMService } from '../ai/LLMService.js';
import { TRIBE_MILESTONES } from '../engine/Tribe.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class CivDetailView {
  constructor() {
    this.backdrop = document.getElementById('modal-dossier-backdrop');
    this.panel = document.getElementById('left-civ-inspector');
    this.btnOpen = document.getElementById('btn-open-dossier');
    this.btnClose = document.getElementById('btn-close-civ-inspector');

    this.emptyState = document.getElementById('civ-empty-state');
    this.activeDetails = document.getElementById('civ-active-details');

    // Header & identity
    this.flagContainer = document.getElementById('civ-flag-render');
    this.civName = document.getElementById('civ-name');
    this.civEpithet = document.getElementById('civ-epithet');
    this.civEpoch = document.getElementById('civ-epoch');
    this.civAIModel = document.getElementById('civ-ai-model');
    this.civBurnBar = document.getElementById('civ-burn-bar');

    // Stats
    this.statPop = document.getElementById('civ-stat-pop');
    this.statMil = document.getElementById('civ-stat-military');
    this.statTech = document.getElementById('civ-stat-tech');
    this.statAmbition = document.getElementById('civ-stat-ambition');
    this.philosophy = document.getElementById('civ-philosophy');
    this.megastructuresList = document.getElementById('civ-megastructures-list');

    // Tech tree
    this.techTreeView = document.getElementById('civ-tech-tree-view');

    // Leadership
    this.leaderName = document.getElementById('civ-leader-name');
    this.leaderTitle = document.getElementById('civ-leader-title');
    this.leaderTraits = document.getElementById('civ-leader-traits');
    this.factionsList = document.getElementById('civ-factions-list');

    // Diplomacy
    this.diplomacyList = document.getElementById('civ-diplomacy-relations');

    // AI Mind
    this.mindContext = document.getElementById('civ-mind-context');
    this.mindResponse = document.getElementById('civ-mind-response');

    this.setupTabs();
    this.setupListeners();
  }

  setupListeners() {
    // Open via top navbar button
    if (this.btnOpen) {
      this.btnOpen.addEventListener('click', () => {
        this.open();
      });
    }

    // Close buttons
    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => {
        this.close();
      });
    }

    if (this.backdrop) {
      this.backdrop.addEventListener('click', (e) => {
        if (e.target === this.backdrop) {
          this.close();
        }
      });
    }

    multiverseManager.subscribe((event, data) => {
      if (event === 'targetSelected') {
        if (data && data.target) {
          if (data.type === 'tribe') {
            this.populateTribe(data.target);
          } else {
            this.populateCiv(data.target);
          }
        }
      }
      if (event === 'tickCompleted') {
        const currentTarget = multiverseManager.getSelectedTarget();
        if (currentTarget) {
          if (multiverseManager.selectedTargetType === 'tribe') {
            this.populateTribe(currentTarget);
          } else {
            this.populateCiv(currentTarget);
          }
        }
      }
    });
  }

  open() {
    if (!this.backdrop) return;
    const currentTarget = multiverseManager.getSelectedTarget();
    if (!currentTarget) {
      const activeU = multiverseManager.getActiveUniverse();
      if (activeU) {
        const target = (activeU.stage === 'civilization' && activeU.civilizations.length > 0)
          ? activeU.civilizations[0]
          : (activeU.tribes[0] || null);
        if (target) {
          multiverseManager.selectTarget(target, activeU.stage === 'civilization' ? 'civ' : 'tribe');
        }
      }
    }

    this.backdrop.classList.remove('hidden');
    soundEngine.playClick();
  }

  close() {
    if (!this.backdrop) return;
    this.backdrop.classList.add('hidden');
    soundEngine.playClick();
  }

  setupTabs() {
    const tabBtns = document.querySelectorAll('.civ-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const targetPaneId = btn.getAttribute('data-civ-tab');
        document.querySelectorAll('.civ-tab-pane').forEach(pane => {
          pane.classList.remove('active');
        });
        const targetPane = document.getElementById(targetPaneId);
        if (targetPane) targetPane.classList.add('active');
        soundEngine.playClick();
      });
    });
  }

  populateTribe(tribe) {
    if (!tribe) return;
    this.emptyState.classList.add('hidden');
    this.activeDetails.classList.remove('hidden');

    this.civName.textContent = tribe.name;
    this.civEpithet.textContent = `"${tribe.epithet}"`;
    this.civEpoch.textContent = tribe.isFeral ? 'Feral Regression' : 'Tribal Dawn';
    
    if (this.flagContainer) {
      this.flagContainer.innerHTML = tribe.sigilSvg;
    }

    const prov = tribe.providerInfo || {};
    this.civAIModel.textContent = `${prov.provider ? prov.provider.toUpperCase() : 'API'} (${prov.model || 'Primitive'})`;
    if (this.civBurnBar) {
      this.civBurnBar.style.width = '20%';
    }

    this.statPop.textContent = `${(tribe.population || 100).toLocaleString()} Beings`;
    this.statMil.textContent = tribe.isFeral ? 'Feral Frenzy' : `Fear: ${tribe.fearLevel}%`;
    this.statTech.textContent = `Milestones: ${tribe.discoveredMilestones.length}/5`;
    this.statAmbition.textContent = tribe.unificationReady ? 'Unification Ready' : 'Survival';
    this.philosophy.textContent = `"${tribe.instinctQuote || 'We hunger. We fear the dark.'}"`;

    if (this.megastructuresList) {
      this.megastructuresList.innerHTML = `
        <span class="badge-item">Totem: ${tribe.ritualSymbol}</span>
        <span class="badge-item">Hunger: ${tribe.hungerLevel}%</span>
        <span class="badge-item">Absorbed Clans: ${tribe.absorbedTribes.length}</span>
      `;
    }

    if (this.techTreeView) {
      this.techTreeView.innerHTML = '';
      TRIBE_MILESTONES.forEach(m => {
        const unlocked = tribe.discoveredMilestones.includes(m);
        const item = document.createElement('div');
        item.className = `tech-node-item ${unlocked ? 'researched' : ''}`;
        item.innerHTML = `
          <span>${m}</span>
          <span class="tech-tag">${unlocked ? 'Discovered' : 'Locked'}</span>
        `;
        this.techTreeView.appendChild(item);
      });
    }

    if (this.leaderName) this.leaderName.textContent = `${tribe.name} Chieftain`;
    if (this.leaderTitle) this.leaderTitle.textContent = 'Primitive Elder';
    if (this.leaderTraits) {
      this.leaderTraits.innerHTML = `
        <span class="trait-tag">Intelligence: ${tribe.baseIntelligence}</span>
        <span class="trait-tag">${tribe.isFeral ? 'Feral' : 'Nomadic'}</span>
      `;
    }

    if (this.diplomacyList) {
      this.diplomacyList.innerHTML = '';
      const u = multiverseManager.getActiveUniverse();
      const rivalTribes = u ? u.tribes.filter(t => t.id !== tribe.id) : [];

      if (rivalTribes.length === 0) {
        this.diplomacyList.innerHTML = '<p class="stat-label">All rival tribes in this sector have been unified or absorbed.</p>';
      } else {
        rivalTribes.forEach(r => {
          const card = document.createElement('div');
          card.className = 'relation-card';
          card.innerHTML = `
            <span>${r.name}</span>
            <span class="relation-state-war">${r.isFeral ? 'FERAL ENEMY' : 'RIVAL CLAN'}</span>
          `;
          this.diplomacyList.appendChild(card);
        });
      }
    }

    if (this.mindContext) {
      this.mindContext.textContent = JSON.stringify({
        instinct: "You are a group of primitive beings. You are hungry. You are afraid.",
        tribe_name: tribe.name,
        provider: prov.provider,
        population: tribe.population,
        hunger: tribe.hungerLevel,
        fear: tribe.fearLevel,
        milestones: tribe.discoveredMilestones,
        absorbed_clans: tribe.absorbedTribes
      }, null, 2);
    }
    if (this.mindResponse) {
      this.mindResponse.textContent = `// Primitive Instinct Action:\n"${tribe.instinctQuote}"`;
    }

    if (window.lucide) window.lucide.createIcons();
  }

  populateCiv(civ) {
    if (!civ) return;
    this.emptyState.classList.add('hidden');
    this.activeDetails.classList.remove('hidden');

    this.civName.textContent = civ.name;
    this.civEpithet.textContent = `"${civ.epithet || 'The Sovereign Order'}"`;
    this.civEpoch.textContent = civ.epoch;
    if (this.flagContainer) {
      this.flagContainer.innerHTML = civ.sigilSvg;
    }

    const tierInfo = LLMService.getModelTierForCiv(civ);
    this.civAIModel.textContent = `${tierInfo.name} (Tier ${tierInfo.tier})`;
    if (this.civBurnBar) {
      const burnPct = Math.min(100, (civ.tokensBurnedTotal / 5000) * 100);
      this.civBurnBar.style.width = `${Math.max(15, burnPct)}%`;
    }

    this.statPop.textContent = (civ.population || 1000).toLocaleString();
    this.statMil.textContent = `${(civ.militaryPower || 100).toLocaleString()} GW`;
    this.statTech.textContent = `Tier ${civ.techLevel || 1}`;
    this.statAmbition.textContent = civ.epochIndex > 5 ? 'Ascendant' : 'Galactic Hegemony';
    this.philosophy.textContent = `"${civ.philosophy || 'In logic we trust.'}"`;

    if (this.megastructuresList) {
      this.megastructuresList.innerHTML = '';
      if (civ.ancestralTribes && civ.ancestralTribes.length > 0) {
        civ.ancestralTribes.forEach(t => {
          const badge = document.createElement('span');
          badge.className = 'badge-item';
          badge.textContent = `Ancestral Clan: ${t}`;
          this.megastructuresList.appendChild(badge);
        });
      }
      if (civ.megastructures && civ.megastructures.length > 0) {
        civ.megastructures.forEach(m => {
          const badge = document.createElement('span');
          badge.className = 'badge-item';
          badge.textContent = `Structure: ${m}`;
          this.megastructuresList.appendChild(badge);
        });
      }
    }

    if (this.techTreeView) {
      this.techTreeView.innerHTML = '';
      civ.technologies.forEach(tech => {
        const item = document.createElement('div');
        item.className = 'tech-node-item researched';
        item.innerHTML = `<span>${tech}</span><span class="tech-tag">Unlocked</span>`;
        this.techTreeView.appendChild(item);
      });
    }

    if (civ.leader) {
      this.leaderName.textContent = civ.leader.name;
      this.leaderTitle.textContent = civ.leader.title;
      if (this.leaderTraits) {
        this.leaderTraits.innerHTML = '';
        (civ.leader.traits || []).forEach(tr => {
          const tspan = document.createElement('span');
          tspan.className = 'trait-tag';
          tspan.textContent = tr;
          this.leaderTraits.appendChild(tspan);
        });
      }
    }

    if (this.diplomacyList) {
      this.diplomacyList.innerHTML = '';
      const activeU = multiverseManager.getActiveUniverse();
      const otherCivs = activeU ? activeU.civilizations.filter(c => c.id !== civ.id) : [];

      if (otherCivs.length === 0) {
        this.diplomacyList.innerHTML = '<p class="stat-label">No other civilizations in this sector.</p>';
      } else {
        otherCivs.forEach(o => {
          const rel = civ.relations[o.id] || 'neutral';
          const card = document.createElement('div');
          card.className = 'relation-card';
          let relClass = 'relation-state-peace';
          if (rel === 'war') relClass = 'relation-state-war';
          if (rel === 'vassal') relClass = 'relation-state-vassal';

          card.innerHTML = `
            <span>${o.name}</span>
            <span class="${relClass}">${rel.toUpperCase()}</span>
          `;
          this.diplomacyList.appendChild(card);
        });
      }
    }

    if (this.mindContext) {
      const activeU = multiverseManager.getActiveUniverse();
      const otherCivs = activeU ? activeU.civilizations.filter(c => c.id !== civ.id) : [];
      this.mindContext.textContent = LLMService.buildCivContext(civ, activeU, otherCivs);
    }
    if (this.mindResponse) {
      this.mindResponse.textContent = civ.latestDecision
        ? JSON.stringify(civ.latestDecision, null, 2)
        : '// Awaiting initial tick response...';
    }

    if (window.lucide) window.lucide.createIcons();
  }

  hide() {
    this.close();
  }
}
