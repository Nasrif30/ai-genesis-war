// ==========================================================================
// HUD CONTROLLER (Top Navigation Bar, Universe Tabs & Speed Controls)
// ==========================================================================

import { multiverseManager } from '../engine/MultiverseManager.js';
import { keyManager } from '../ai/KeyManager.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class HUDController {
  constructor() {
    this.universeTabsContainer = document.getElementById('universe-tabs-container');
    this.metricDivineTokens = document.getElementById('metric-divine-tokens');
    this.metricTokensBurned = document.getElementById('metric-tokens-burned');
    
    this.badgeUnivName = document.getElementById('badge-universe-name');
    this.badgeClimate = document.getElementById('badge-climate');
    this.badgeAge = document.getElementById('badge-age');

    this.btnPausePlay = document.getElementById('btn-toggle-pause');
    this.iconPausePlay = document.getElementById('icon-pause-play');
    this.btnSpeed1x = document.getElementById('btn-speed-1x');
    this.btnSpeed2x = document.getElementById('btn-speed-2x');
    this.btnSpeed5x = document.getElementById('btn-speed-5x');
    this.btnStepTick = document.getElementById('btn-step-tick');

    this.btnAudioToggle = document.getElementById('btn-toggle-audio');
    this.iconAudio = document.getElementById('icon-audio');
    this.byokStatusText = document.getElementById('byok-status-text');

    this.setupListeners();
    this.renderUniverseTabs();
    this.updateAtmosphereBadge();
  }

  setupListeners() {
    // Multiverse State Subscriptions
    multiverseManager.subscribe((event, data) => {
      if (event === 'manaUpdated') {
        if (this.metricDivineTokens) {
          this.metricDivineTokens.textContent = data.toLocaleString();
        }
      }
      if (event === 'tickCompleted' || event === 'universeChanged') {
        this.updateAtmosphereBadge();
        this.renderUniverseTabs();
        if (this.metricTokensBurned) {
          this.metricTokensBurned.textContent = keyManager.getTotalTokensBurned().toLocaleString();
        }
        if (this.metricDivineTokens) {
          this.metricDivineTokens.textContent = multiverseManager.divineTokens.toLocaleString();
        }
      }
      if (event === 'universeCreated') {
        this.renderUniverseTabs();
        this.updateAtmosphereBadge();
      }
    });

    // Speed buttons
    if (this.btnSpeed1x) {
      this.btnSpeed1x.addEventListener('click', () => {
        this.setActiveSpeedButton(this.btnSpeed1x);
        multiverseManager.setSpeed(1.0);
        soundEngine.playClick();
      });
    }
    if (this.btnSpeed2x) {
      this.btnSpeed2x.addEventListener('click', () => {
        this.setActiveSpeedButton(this.btnSpeed2x);
        multiverseManager.setSpeed(2.0);
        soundEngine.playClick();
      });
    }
    if (this.btnSpeed5x) {
      this.btnSpeed5x.addEventListener('click', () => {
        this.setActiveSpeedButton(this.btnSpeed5x);
        multiverseManager.setSpeed(5.0);
        soundEngine.playClick();
      });
    }

    // Pause button
    if (this.btnPausePlay) {
      this.btnPausePlay.addEventListener('click', () => {
        const isPaused = multiverseManager.togglePause();
        soundEngine.playClick();
        if (this.iconPausePlay) {
          this.iconPausePlay.setAttribute('data-lucide', isPaused ? 'play' : 'pause');
          if (window.lucide) window.lucide.createIcons();
        }
      });
    }

    // Step tick button
    if (this.btnStepTick) {
      this.btnStepTick.addEventListener('click', () => {
        multiverseManager.advanceTick();
      });
    }

    // Audio Toggle
    if (this.btnAudioToggle) {
      this.btnAudioToggle.addEventListener('click', () => {
        const isMuted = soundEngine.toggleMute();
        if (this.iconAudio) {
          this.iconAudio.setAttribute('data-lucide', isMuted ? 'volume-x' : 'volume-2');
          if (window.lucide) window.lucide.createIcons();
        }
      });
    }
  }

  setActiveSpeedButton(activeBtn) {
    [this.btnSpeed1x, this.btnSpeed2x, this.btnSpeed5x].forEach(btn => {
      if (btn) btn.classList.remove('active');
    });
    if (activeBtn) activeBtn.classList.add('active');
  }

  renderUniverseTabs() {
    if (!this.universeTabsContainer) return;
    this.universeTabsContainer.innerHTML = '';

    multiverseManager.universes.forEach(u => {
      if (u.isErased) return;
      const tab = document.createElement('button');
      const isActive = u.id === multiverseManager.activeUniverseId;
      tab.className = `univ-tab-btn ${isActive ? 'active' : ''}`;
      tab.textContent = u.name;
      tab.addEventListener('click', () => {
        multiverseManager.setActiveUniverse(u.id);
        soundEngine.playClick();
      });
      this.universeTabsContainer.appendChild(tab);
    });
  }

  updateAtmosphereBadge() {
    const u = multiverseManager.getActiveUniverse();
    if (!u) return;

    if (this.badgeUnivName) this.badgeUnivName.textContent = u.name;
    if (this.badgeClimate) this.badgeClimate.textContent = u.climate.toUpperCase();
    if (this.badgeAge) this.badgeAge.textContent = `Age: ${Math.floor(u.ageInEpochs || 0)} Epochs`;
    
    const mode = keyManager.getEngineMode();
    if (this.byokStatusText) {
      this.byokStatusText.textContent = mode === 'sim' ? 'Keys (Sim)' : 'Keys (Live)';
    }
  }
}
