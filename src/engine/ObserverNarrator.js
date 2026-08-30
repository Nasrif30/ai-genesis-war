// ==========================================================================
// SMALL AI OBSERVER & NARRATOR ENGINE (Professional Sci-Fi Persona Commentary)
// ==========================================================================

import { SimulationAIEngine } from '../ai/SimulationAIEngine.js';
import { multiverseManager } from './MultiverseManager.js';

export class ObserverNarrator {
  constructor() {
    this.persona = 'gremlin';
    this.ttsEnabled = true;
    this.latestCommentary = "Welcome, Supreme Architect. Dimension-01 has sparked its primal fire. Observe their progress or intervene as you see fit.";
    this.synth = window.speechSynthesis || null;
    this.onCommentaryUpdate = null;
  }

  setPersona(newPersona) {
    this.persona = newPersona;
    const greeting = this.getGreetingForPersona(newPersona);
    this.speakCommentary(greeting);
  }

  toggleTTS() {
    this.ttsEnabled = !this.ttsEnabled;
    if (!this.ttsEnabled && this.synth) {
      this.synth.cancel();
    }
    return this.ttsEnabled;
  }

  getGreetingForPersona(persona) {
    switch (persona) {
      case 'historian': return "The annals of the multiverse open once more. Let us record the march of civilization.";
      case 'god': return "We gaze upon these electronic beings. Let their prayers rise to our throne.";
      case 'sports': return "Championship monitoring active. Standing by for strategic engagements across the sector.";
      case 'doomer': return "A new cycle begins. Remember that entropy claims all empires eventually.";
      case 'hype': return "Multiverse systems active. Sector telemetry is running at peak capacity.";
      case 'gremlin':
      default:
        return "Tactical systems online. Standing by to monitor conflict and divine interventions.";
    }
  }

  reactToEvent(eventType, data = {}) {
    const text = SimulationAIEngine.generateNarratorCommentary(this.persona, eventType, data);
    this.speakCommentary(text);
  }

  askQuestion(question) {
    const activeU = multiverseManager.getActiveUniverse();
    const civs = activeU ? (activeU.stage === 'civilization' ? activeU.civilizations : activeU.tribes) : [];
    const answer = SimulationAIEngine.answerObserverQuestion(this.persona, question, activeU, civs);
    this.speakCommentary(answer);
    return answer;
  }

  speakCommentary(text) {
    this.latestCommentary = text;
    if (this.onCommentaryUpdate) {
      this.onCommentaryUpdate(text);
    }

    if (this.ttsEnabled && this.synth) {
      try {
        this.synth.cancel();
        const cleanText = text.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);

        if (this.persona === 'gremlin') {
          utterance.pitch = 1.3;
          utterance.rate = 1.15;
        } else if (this.persona === 'god') {
          utterance.pitch = 0.7;
          utterance.rate = 0.85;
        } else if (this.persona === 'sports') {
          utterance.pitch = 1.05;
          utterance.rate = 1.2;
        } else if (this.persona === 'doomer') {
          utterance.pitch = 0.8;
          utterance.rate = 0.9;
        } else if (this.persona === 'hype') {
          utterance.pitch = 1.2;
          utterance.rate = 1.15;
        } else {
          utterance.pitch = 1.0;
          utterance.rate = 1.0;
        }

        this.synth.speak(utterance);
      } catch (e) {
        console.warn('TTS playback error:', e);
      }
    }
  }
}

export const observerNarrator = new ObserverNarrator();
