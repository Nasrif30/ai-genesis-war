// ==========================================================================
// DIVINE WHEEL HUD (Bottom Divine Hand Ribbon & Spell Casting Interface)
// ==========================================================================

import { multiverseManager } from '../engine/MultiverseManager.js';
import { DivineInterventionSystem } from '../engine/DivineIntervention.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class DivineWheelHUD {
  constructor() {
    this.btnResource = document.getElementById('btn-divine-resource');
    this.btnProphecy = document.getElementById('btn-divine-prophecy');
    this.btnMiracle = document.getElementById('btn-divine-miracle');
    this.btnSmite = document.getElementById('btn-divine-smite');
    this.btnRift = document.getElementById('btn-divine-rift');
    this.btnCataclysm = document.getElementById('btn-divine-cataclysm');

    // Prophecy Modal
    this.modalProphecy = document.getElementById('modal-prophecy');
    this.formProphecy = document.getElementById('form-send-prophecy');
    this.selectProphecyTarget = document.getElementById('select-prophecy-target');
    this.prophecyText = document.getElementById('prophecy-text');

    this.setupListeners();
    this.setupModalDismissers();
  }

  setupListeners() {
    // 1. Resource Cache
    if (this.btnResource) {
      this.btnResource.addEventListener('click', () => {
        const target = this.getTargetCiv();
        if (!target) return this.promptSelectCiv();
        if (!DivineInterventionSystem.bestowResourceCache(target)) {
          alert('Not enough Divine Mana (Requires 100 Mana).');
        }
      });
    }

    // 2. God Prophecy
    if (this.btnProphecy) {
      this.btnProphecy.addEventListener('click', () => {
        this.openProphecyModal();
      });
    }

    // 3. Cosmic Miracle
    if (this.btnMiracle) {
      this.btnMiracle.addEventListener('click', () => {
        const target = this.getTargetCiv();
        if (!target) return this.promptSelectCiv();
        if (!DivineInterventionSystem.triggerMiracle(target)) {
          alert('Not enough Divine Mana (Requires 250 Mana).');
        }
      });
    }

    // 4. Divine Smite
    if (this.btnSmite) {
      this.btnSmite.addEventListener('click', () => {
        const target = this.getTargetCiv();
        if (!target) return this.promptSelectCiv();
        if (!DivineInterventionSystem.smiteLeader(target)) {
          alert('Not enough Divine Mana (Requires 300 Mana).');
        }
      });
    }

    // 5. Dimensional Rift
    if (this.btnRift) {
      this.btnRift.addEventListener('click', () => {
        if (!DivineInterventionSystem.openDimensionalRift()) {
          alert('Not enough Divine Mana (Requires 400 Mana).');
        }
      });
    }

    // 6. Summon Cataclysm
    if (this.btnCataclysm) {
      this.btnCataclysm.addEventListener('click', () => {
        if (!DivineInterventionSystem.summonCataclysm()) {
          alert('Not enough Divine Mana (Requires 500 Mana).');
        }
      });
    }

    // Prophecy Form Submit
    if (this.formProphecy) {
      this.formProphecy.addEventListener('submit', (e) => {
        e.preventDefault();
        const civId = this.selectProphecyTarget.value;
        const text = this.prophecyText.value.trim();
        if (!text) return;

        const activeU = multiverseManager.getActiveUniverse();
        const target = activeU ? activeU.civilizations.find(c => c.id === civId) : null;
        if (target) {
          if (DivineInterventionSystem.transmitProphecy(target, text)) {
            this.modalProphecy.classList.add('hidden');
            this.prophecyText.value = '';
          } else {
            alert('Not enough Divine Mana (Requires 150 Mana).');
          }
        }
      });
    }
  }

  setupModalDismissers() {
    // Dismiss any modal when clicking close button or backdrop
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalId = btn.getAttribute('data-close-modal');
        const m = document.getElementById(modalId);
        if (m) m.classList.add('hidden');
        soundEngine.playClick();
      });
    });

    document.querySelectorAll('.cosmic-modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.add('hidden');
        }
      });
    });
  }

  getTargetCiv() {
    return multiverseManager.getSelectedCiv() || multiverseManager.getActiveUniverse().civilizations[0];
  }

  promptSelectCiv() {
    alert('Please click on a civilization node on the cosmic map first to target your divine power.');
  }

  openProphecyModal() {
    if (!this.modalProphecy) return;
    this.selectProphecyTarget.innerHTML = '';
    const activeU = multiverseManager.getActiveUniverse();
    if (activeU) {
      activeU.civilizations.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.name} (${c.epoch})`;
        this.selectProphecyTarget.appendChild(opt);
      });
    }
    this.modalProphecy.classList.remove('hidden');
    soundEngine.playClick();
  }
}
