// ==========================================================================
// UNIVERSE CREATOR MODAL (Seed New Dimension, Tribal Mode & Physics)
// ==========================================================================

import { multiverseManager } from '../engine/MultiverseManager.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class UniverseCreatorModal {
  constructor() {
    this.modal = document.getElementById('modal-create-universe');
    this.btnOpen = document.getElementById('btn-create-universe');
    this.form = document.getElementById('form-seed-universe');

    this.inputName = document.getElementById('input-univ-name');
    this.selectCapacity = document.getElementById('select-civ-count');
    this.selectStage = document.getElementById('select-genesis-stage');
    
    this.sliderEnergy = document.getElementById('slider-energy');
    this.valEnergy = document.getElementById('val-energy-abundance');
    this.sliderTime = document.getElementById('slider-time');
    this.valTime = document.getElementById('val-time-dilation');
    this.sliderCataclysm = document.getElementById('slider-cataclysm');
    this.valCataclysm = document.getElementById('val-cataclysm-rate');

    this.setupListeners();
  }

  setupListeners() {
    if (this.btnOpen) {
      this.btnOpen.addEventListener('click', () => {
        this.open();
      });
    }

    if (this.sliderEnergy && this.valEnergy) {
      this.sliderEnergy.addEventListener('input', (e) => {
        this.valEnergy.textContent = `${e.target.value}x`;
      });
    }
    if (this.sliderTime && this.valTime) {
      this.sliderTime.addEventListener('input', (e) => {
        this.valTime.textContent = `${e.target.value}x`;
      });
    }
    if (this.sliderCataclysm && this.valCataclysm) {
      this.sliderCataclysm.addEventListener('input', (e) => {
        const rates = ['Very Low', 'Moderate', 'High', 'Severe', 'Catastrophic'];
        this.valCataclysm.textContent = rates[parseInt(e.target.value) - 1] || 'Moderate';
      });
    }

    if (this.form) {
      this.form.addEventListener('submit', (e) => {
        e.preventDefault();
        const climateInput = document.querySelector('input[name="climate-preset"]:checked');
        const climate = climateInput ? climateInput.value : 'paradise';

        const name = this.inputName.value.trim() || `Dimension Kai-${Math.floor(Math.random() * 90 + 10)}`;
        const capacity = parseInt(this.selectCapacity.value) || 4;
        const stage = this.selectStage ? this.selectStage.value : 'tribal';
        const energyAbundance = parseFloat(this.sliderEnergy.value) || 1.2;
        const timeDilation = parseFloat(this.sliderTime.value) || 1.0;
        const cataclysmRate = parseInt(this.sliderCataclysm.value) || 2;

        multiverseManager.createUniverse({
          name,
          climate,
          capacity,
          stage,
          energyAbundance,
          timeDilation,
          cataclysmRate
        });

        this.close();
      });
    }
  }

  open() {
    this.modal.classList.remove('hidden');
    soundEngine.playClick();
  }

  close() {
    this.modal.classList.add('hidden');
  }
}
