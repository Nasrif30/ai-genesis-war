// ==========================================================================
// UNIVERSAL LLM SERVICE (BYOK Router, Auto-Upgrade & Round-Robin Orchestrator)
// ==========================================================================

import { keyManager } from './KeyManager.js';
import { PROMPTS } from './Prompts.js';
import { SimulationAIEngine } from './SimulationAIEngine.js';

export class LLMService {
  // Determine assigned model tier based on civilization tech level and auto-upgrade
  static getModelTierForCiv(civ) {
    const epoch = civ.epochIndex || 0;
    if (epoch <= 2) {
      return { tier: 1, name: 'Llama-3.3-70b / Fast Tier', costEstimate: 150 };
    } else if (epoch <= 5) {
      return { tier: 2, name: 'Gemini 2.0 Flash / Standard Tier', costEstimate: 350 };
    } else if (epoch <= 7) {
      return { tier: 3, name: 'Claude 3.5 Sonnet / Frontier Tier', costEstimate: 750 };
    } else {
      return { tier: 4, name: 'GPT-4o & DeepSeek-R1 / Ascendant Tier', costEstimate: 1200 };
    }
  }

  // Execute tick evolution query for a civilization
  static async executeCivTick(civ, universe, otherCivs) {
    const mode = keyManager.getEngineMode();
    const hasLiveKeys = keyManager.hasAnyLiveKey();

    // If using simulated mode or no live keys entered, use SimulationAIEngine
    if (mode === 'sim' || !hasLiveKeys) {
      const simResponse = SimulationAIEngine.simulateCivTick(civ, universe, otherCivs);
      keyManager.recordTokenBurn('sim', 180);
      return {
        modelUsed: 'Built-in Neural Simulator',
        tokensBurned: 180,
        data: simResponse
      };
    }

    // Attempt live LLM call with multi-provider round-robin
    const provider = keyManager.getNextProvider();
    if (!provider) {
      const simFallback = SimulationAIEngine.simulateCivTick(civ, universe, otherCivs);
      return { modelUsed: 'Simulated Fallback', tokensBurned: 150, data: simFallback };
    }

    try {
      const promptContext = this.buildCivContext(civ, universe, otherCivs);
      const response = await this.callProvider(provider, promptContext, PROMPTS.CIVILIZATION_SYSTEM);
      
      const parsed = this.cleanAndParseJSON(response.text);
      const tokenCount = response.usage || 350;
      keyManager.recordTokenBurn(provider, tokenCount);

      return {
        modelUsed: `${provider.toUpperCase()} (${response.model})`,
        tokensBurned: tokenCount,
        data: parsed,
        rawResponse: response.text
      };
    } catch (err) {
      console.warn(`LLM Provider ${provider} failed, falling back to neural engine:`, err);
      const simFallback = SimulationAIEngine.simulateCivTick(civ, universe, otherCivs);
      keyManager.recordTokenBurn('sim', 150);
      return {
        modelUsed: `Fallback (Error: ${err.message})`,
        tokensBurned: 150,
        data: simFallback
      };
    }
  }

  // Tournament Judge scoring
  static async scoreTournamentMatch(c1, c2, u1, u2) {
    const mode = keyManager.getEngineMode();
    if (mode === 'sim' || !keyManager.hasAnyLiveKey()) {
      return SimulationAIEngine.simulateTournamentMatch(c1, c2, u1, u2);
    }

    const provider = keyManager.getNextProvider();
    if (!provider) return SimulationAIEngine.simulateTournamentMatch(c1, c2, u1, u2);

    try {
      const prompt = `Champion 1: ${c1.name} (Dimension: ${u1.name}, Epoch: ${c1.epoch}, Tech: ${c1.technologies.slice(-3).join(', ')}, Military: ${c1.militaryPower}, Philosophy: "${c1.philosophy}")
Champion 2: ${c2.name} (Dimension: ${u2.name}, Epoch: ${c2.epoch}, Tech: ${c2.technologies.slice(-3).join(', ')}, Military: ${c2.militaryPower}, Philosophy: "${c2.philosophy}")

Evaluate both champions and declare the tournament winner.`;

      const response = await this.callProvider(provider, prompt, PROMPTS.TOURNAMENT_JUDGE_SYSTEM);
      const parsed = this.cleanAndParseJSON(response.text);
      keyManager.recordTokenBurn(provider, 400);
      return parsed;
    } catch (e) {
      console.warn('Judge AI live call failed, using simulator:', e);
      return SimulationAIEngine.simulateTournamentMatch(c1, c2, u1, u2);
    }
  }

  // Small AI Narrator commentary reaction
  static async getNarratorCommentary(persona, eventType, data = {}) {
    // Narrator commentary is kept ultra-responsive via simulation engine or lightweight prompt
    return SimulationAIEngine.generateNarratorCommentary(persona, eventType, data);
  }

  // Assemble context window for civilization
  static buildCivContext(civ, universe, otherCivs) {
    return JSON.stringify({
      genesis_prompt: civ.isFirstTick ? PROMPTS.GENESIS_FIRST_WORDS : "Continue evolution.",
      civilization_current_state: {
        name: civ.name,
        epoch: civ.epoch,
        population: civ.population,
        military: civ.militaryPower,
        known_technologies: civ.technologies,
        megastructures: civ.megastructures,
        current_leader: civ.leader,
        core_philosophy: civ.philosophy,
        holy_scriptures: civ.scriptures
      },
      universe_environment: {
        dimension_name: universe.name,
        climate: universe.climate,
        physics: universe.physics,
        recent_cataclysms: universe.recentEvents ? universe.recentEvents.slice(-2) : []
      },
      neighboring_civilizations: (otherCivs || []).map(o => ({
        name: o.name,
        epoch: o.epoch,
        military: o.militaryPower,
        relation_with_us: civ.relations ? civ.relations[o.id] : 'neutral'
      })),
      divine_prophecies_received: civ.pendingProphecies || []
    }, null, 2);
  }

  // Provider Dispatcher
  static async callProvider(provider, prompt, systemPrompt) {
    const key = keyManager.getKey(provider);

    if (provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7
        })
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const data = await res.json();
      return {
        text: data.choices[0].message.content,
        usage: data.usage ? data.usage.total_tokens : 300,
        model: 'gpt-4o-mini'
      };
    }

    if (provider === 'gemini') {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Context:\n${prompt}` }] }]
        })
      });
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      const text = data.candidates[0].content.parts[0].text;
      return { text, usage: 250, model: 'gemini-2.0-flash' };
    }

    if (provider === 'groq') {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7
        })
      });
      if (!res.ok) throw new Error(`Groq HTTP ${res.status}`);
      const data = await res.json();
      return {
        text: data.choices[0].message.content,
        usage: data.usage ? data.usage.total_tokens : 300,
        model: 'llama-3.3-70b'
      };
    }

    if (provider === 'mistral') {
      const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'mistral-small-latest',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ]
        })
      });
      if (!res.ok) throw new Error(`Mistral HTTP ${res.status}`);
      const data = await res.json();
      return {
        text: data.choices[0].message.content,
        usage: data.usage ? data.usage.total_tokens : 300,
        model: 'mistral-small'
      };
    }

    if (provider === 'openrouter') {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3.3-70b-instruct',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ]
        })
      });
      if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}`);
      const data = await res.json();
      return {
        text: data.choices[0].message.content,
        usage: data.usage ? data.usage.total_tokens : 300,
        model: 'llama-3.3-70b'
      };
    }

    if (provider === 'custom') {
      const endpoint = keyManager.getCustomEndpoint().replace(/\/+$/, '');
      const res = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(key ? { 'Authorization': `Bearer ${key}` } : {})
        },
        body: JSON.stringify({
          model: 'default',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ]
        })
      });
      if (!res.ok) throw new Error(`Custom Endpoint HTTP ${res.status}`);
      const data = await res.json();
      return {
        text: data.choices[0].message.content,
        usage: 300,
        model: 'custom-local'
      };
    }

    throw new Error(`Unsupported provider: ${provider}`);
  }

  static cleanAndParseJSON(raw) {
    if (!raw) throw new Error('Empty response');
    let cleaned = raw.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();
    }
    return JSON.parse(cleaned);
  }
}
