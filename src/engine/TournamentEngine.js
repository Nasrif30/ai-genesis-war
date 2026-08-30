// ==========================================================================
// TOURNAMENT OF UNIVERSES ENGINE
// ==========================================================================

import { SimulationAIEngine } from '../ai/SimulationAIEngine.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class TournamentEngine {
  constructor(multiverseManager) {
    this.mm = multiverseManager;
    this.currentMatches = [];
    this.activeMatchIndex = 0;
    this.tournamentRound = 1;
    this.isMatchRunning = false;
    this.overseers = [];
  }

  generateBracket() {
    const validUniverses = this.mm.universes.filter(u => !u.isErased);
    this.currentMatches = [];

    for (let i = 0; i < validUniverses.length; i += 2) {
      const u1 = validUniverses[i];
      const u2 = validUniverses[i + 1] || null;

      const f1Civ = u1.stage === 'civilization' && u1.civilizations.length > 0
        ? u1.civilizations[0]
        : (u1.tribes[0] || { name: 'Primal Clan', epithet: 'Nomads', color: '#38bdf8' });

      let f2Civ = null;
      if (u2) {
        f2Civ = u2.stage === 'civilization' && u2.civilizations.length > 0
          ? u2.civilizations[0]
          : (u2.tribes[0] || { name: 'Primal Clan', epithet: 'Nomads', color: '#f59e0b' });
      }

      this.currentMatches.push({
        id: `match-${i / 2}`,
        fighter1: { universe: u1, championCiv: f1Civ },
        fighter2: u2 ? { universe: u2, championCiv: f2Civ } : null,
        winner: null,
        loser: null,
        scorecard: null,
        verdict: null
      });
    }

    this.activeMatchIndex = 0;
    return this.currentMatches;
  }

  async runCurrentMatch(onProgress) {
    const match = this.currentMatches[this.activeMatchIndex];
    if (!match || !match.fighter2) {
      if (match && !match.fighter2) {
        match.winner = match.fighter1;
        return match;
      }
      return null;
    }

    this.isMatchRunning = true;
    soundEngine.playWarAlarm();

    if (onProgress) onProgress('clash_started', match);

    await new Promise(r => setTimeout(r, 1200));

    const result = SimulationAIEngine.simulateTournamentMatch(
      match.fighter1.championCiv,
      match.fighter2.championCiv,
      match.fighter1.universe,
      match.fighter2.universe
    );

    match.scorecard = {
      f1: result.f1_score,
      f2: result.f2_score
    };
    match.verdict = result.verdict;

    if (result.winner === 1) {
      match.winner = match.fighter1;
      match.loser = match.fighter2;
    } else {
      match.winner = match.fighter2;
      match.loser = match.fighter1;
    }

    // Erase losing dimension
    match.loser.universe.isErased = true;
    soundEngine.playSmiteSound();

    // Check if champion becomes Overseer
    const winnerItem = match.winner;
    const loserItem = match.loser;

    this.overseers.push({
      civName: winnerItem.championCiv.name,
      universeName: winnerItem.universe.name,
      reignEpochs: Math.floor(Math.random() * 50 + 10),
      ascensionDate: new Date().toLocaleDateString(),
      quote: winnerItem.championCiv.philosophy || 'In logic we stand eternal.'
    });

    const eraseEvent = {
      type: 'cataclysm',
      category: 'cataclysm',
      title: 'Tournament Elimination: Dimension Erased',
      text: `${winnerItem.championCiv.name} (${winnerItem.universe.name}) ascended as the overseer. ${loserItem.universe.name} was erased into stardust.`,
      timestamp: new Date().toLocaleTimeString()
    };
    this.mm.dispatchChronicleEvent(eraseEvent);

    this.isMatchRunning = false;
    if (onProgress) onProgress('match_finished', match);

    return match;
  }
}
