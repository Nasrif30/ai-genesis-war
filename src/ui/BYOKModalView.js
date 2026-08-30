// ==========================================================================
// BYOK MODAL VIEW (Bring Your Own Keys & Summoned Tribe Preview)
// ==========================================================================

import { keyManager } from '../ai/KeyManager.js';
import { LLMService } from '../ai/LLMService.js';
import { PROVIDER_LORE } from '../ai/ProviderRegistry.js';
import { multiverseManager } from '../engine/MultiverseManager.js';
import { Universe } from '../engine/Universe.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class BYOKModalView {
  constructor() {
    this.modal = document.getElementById('modal-byok');
    this.btnOpen = document.getElementById('btn-open-byok');
    this.btnSave = document.getElementById('btn-save-keys');
    this.btnModeSim = document.getElementById('btn-mode-sim');
    this.btnModeBYOK = document.getElementById('btn-mode-byok');
    this.statusText = document.getElementById('byok-status-text');
    this.modeDesc = document.getElementById('engine-mode-description');
    this.chkRoundRobin = document.getElementById('chk-round-robin');
    this.chkAutoUpgrade = document.getElementById('chk-auto-upgrade');

    this.btnRandomWar = document.getElementById('btn-random-provider-war');
    this.tribePreviewCard = document.getElementById('summoned-tribe-preview-card');

    this.inputs = this.modal.querySelectorAll('.key-input');
    this.customEndpointInput = document.getElementById('custom-endpoint-url');

    this.setupListeners();
    this.loadCurrentKeys();
    this.renderSummonedTribePreview('openai');
  }

  setupListeners() {
    if (this.btnOpen) {
      this.btnOpen.addEventListener('click', () => this.open());
    }

    const closeBtn = this.modal.querySelector('.modal-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    if (this.btnSave) {
      this.btnSave.addEventListener('click', () => this.saveKeys());
    }

    if (this.btnModeSim) {
      this.btnModeSim.addEventListener('click', () => this.setMode('simulated'));
    }
    if (this.btnModeBYOK) {
      this.btnModeBYOK.addEventListener('click', () => this.setMode('byok'));
    }

    // Key Test Buttons
    this.modal.querySelectorAll('.btn-test-key').forEach(btn => {
      btn.addEventListener('click', async () => {
        const provider = btn.getAttribute('data-provider');
        const input = this.modal.querySelector(`.key-input[data-provider="${provider}"]`);
        const key = input ? input.value.trim() : '';

        btn.textContent = 'Testing...';
        btn.disabled = true;

        const isValid = await LLMService.testKey(provider, key);
        btn.disabled = false;
        if (isValid) {
          btn.textContent = 'Valid';
          btn.style.color = '#34d399';
        } else {
          btn.textContent = 'Error';
          btn.style.color = '#f43f5e';
        }
      });
    });

    // Input focus updates preview card
    this.inputs.forEach(input => {
      input.addEventListener('focus', () => {
        const provider = input.getAttribute('data-provider');
        this.renderSummonedTribePreview(provider);
      });
    });

    // Random Provider War Button
    if (this.btnRandomWar) {
      this.btnRandomWar.addEventListener('click', () => {
        this.triggerRandomProviderWar();
      });
    }
  }

  renderSummonedTribePreview(provider) {
    if (!this.tribePreviewCard) return;
    const prov = PROVIDER_LORE[provider] || PROVIDER_LORE['openai'];

    this.tribePreviewCard.innerHTML = `
      <div class="summoned-header">
        <span class="summoned-tag" style="color: ${prov.color};">SUMMONED API TRIBE</span>
        <h3 class="summoned-title" style="color: ${prov.color};">${prov.tribeName}</h3>
        <span class="summoned-epithet">"${prov.archetype}"</span>
      </div>
      <p class="summoned-desc">${prov.mythos}</p>
      <div class="summoned-destiny">
        <span class="destiny-label">Ascended Destiny:</span>
        <p class="destiny-text">${prov.civName} — "${prov.scriptureQuote}"</p>
      </div>
    `;
  }

  triggerRandomProviderWar() {
    soundEngine.playWarAlarm();

    const newUniv = new Universe({
      name: `Dimension War-Zone ${Math.floor(Math.random() * 90 + 10)}`,
      stage: 'tribal',
      climate: 'volcanic',
      civCount: 4,
      energyAbundance: 2.2,
      cataclysmFrequency: 3
    });

    multiverseManager.universes.push(newUniv);
    multiverseManager.activeUniverseId = newUniv.id;
    this.close();

    const warEvent = {
      type: 'war',
      category: 'war',
      title: 'Random Provider War Dimension Ignited',
      text: `${newUniv.name} has been seeded with rival API tribes in a high-entropy sector.`,
      timestamp: new Date().toLocaleTimeString()
    };
    newUniv.historyEvents.push(warEvent);
    multiverseManager.dispatchChronicleEvent(warEvent);
  }

  open() {
    this.modal.classList.remove('hidden');
    this.loadCurrentKeys();
    soundEngine.playClick();
  }

  close() {
    this.modal.classList.add('hidden');
    soundEngine.playClick();
  }

  loadCurrentKeys() {
    const keys = keyManager.getAllKeys();
    this.inputs.forEach(input => {
      const provider = input.getAttribute('data-provider');
      if (keys[provider]) {
        input.value = keys[provider];
      }
    });

    if (this.customEndpointInput) {
      this.customEndpointInput.value = keyManager.getCustomEndpoint();
    }

    this.chkRoundRobin.checked = keyManager.isRoundRobinEnabled();
    this.chkAutoUpgrade.checked = keyManager.isAutoUpgradeEnabled();
    this.setMode(keyManager.getMode(), false);
  }

  saveKeys() {
    this.inputs.forEach(input => {
      const provider = input.getAttribute('data-provider');
      const val = input.value.trim();
      if (val) {
        keyManager.saveKey(provider, val);
      }
    });

    if (this.customEndpointInput) {
      keyManager.setCustomEndpoint(this.customEndpointInput.value.trim());
    }

    keyManager.setRoundRobin(this.chkRoundRobin.checked);
    keyManager.setAutoUpgrade(this.chkAutoUpgrade.checked);

    this.close();
    soundEngine.playClick();
  }

  setMode(mode, save = true) {
    if (save) keyManager.setMode(mode);

    if (mode === 'simulated') {
      this.btnModeSim.classList.add('active');
      this.btnModeBYOK.classList.remove('active');
      this.statusText.textContent = 'Keys (Sim AI)';
      this.modeDesc.textContent = 'Using built-in high-fidelity procedural neural engine. Zero token cost.';
    } else {
      this.btnModeBYOK.classList.add('active');
      this.btnModeSim.classList.remove('active');
      this.statusText.textContent = 'Keys (Live API)';
      this.modeDesc.textContent = 'Direct live API calls to your configured model endpoints. Multi-provider round robin enabled.';
    }
  }
}
