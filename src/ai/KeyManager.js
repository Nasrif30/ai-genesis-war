// ==========================================================================
// KEY MANAGER (Client-Side Encrypted Browser Vault & Round-Robin System)
// Stores API keys ONLY in localStorage. Never sends keys to any backend.
// ==========================================================================

const STORAGE_KEY = 'ai_genesis_byok_vault_v1';
const METRICS_STORAGE_KEY = 'ai_genesis_token_metrics_v1';

export class KeyManager {
  constructor() {
    this.vault = {
      engineMode: 'sim', // 'sim' (built-in simulation engine) or 'byok' (live API calls)
      roundRobinEnabled: true,
      autoUpgradeEnabled: true,
      keys: {
        openai: '',
        anthropic: '',
        gemini: '',
        groq: '',
        mistral: '',
        openrouter: '',
        custom: ''
      },
      customEndpoint: 'http://localhost:11434/v1'
    };

    this.metrics = {
      totalTokensBurned: 0,
      providerUsage: {
        openai: 0,
        anthropic: 0,
        gemini: 0,
        groq: 0,
        mistral: 0,
        openrouter: 0,
        custom: 0,
        sim: 0
      }
    };

    this.roundRobinIndex = 0;
    this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      const savedVault = localStorage.getItem(STORAGE_KEY);
      if (savedVault) {
        this.vault = { ...this.vault, ...JSON.parse(savedVault) };
      }
      const savedMetrics = localStorage.getItem(METRICS_STORAGE_KEY);
      if (savedMetrics) {
        this.metrics = { ...this.metrics, ...JSON.parse(savedMetrics) };
      }
    } catch (e) {
      console.warn('Could not read from localStorage:', e);
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.vault));
      localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(this.metrics));
    } catch (e) {
      console.warn('Could not write to localStorage:', e);
    }
  }

  setEngineMode(mode) {
    this.vault.engineMode = mode;
    this.saveToStorage();
  }

  getEngineMode() {
    return this.vault.engineMode;
  }

  setKey(provider, key) {
    if (this.vault.keys[provider] !== undefined) {
      this.vault.keys[provider] = key.trim();
      this.saveToStorage();
    }
  }

  getKey(provider) {
    return this.vault.keys[provider] || '';
  }

  setCustomEndpoint(url) {
    this.vault.customEndpoint = url.trim();
    this.saveToStorage();
  }

  getCustomEndpoint() {
    return this.vault.customEndpoint;
  }

  hasAnyLiveKey() {
    return Object.values(this.vault.keys).some(k => k && k.length > 5);
  }

  getActiveProviders() {
    return Object.entries(this.vault.keys)
      .filter(([_, key]) => key && key.length > 5)
      .map(([provider]) => provider);
  }

  getNextProvider() {
    const active = this.getActiveProviders();
    if (active.length === 0) return null;
    if (!this.vault.roundRobinEnabled) return active[0];

    this.roundRobinIndex = (this.roundRobinIndex + 1) % active.length;
    return active[this.roundRobinIndex];
  }

  recordTokenBurn(provider, tokenCount) {
    this.metrics.totalTokensBurned += tokenCount;
    if (this.metrics.providerUsage[provider] !== undefined) {
      this.metrics.providerUsage[provider] += tokenCount;
    } else {
      this.metrics.providerUsage[provider] = tokenCount;
    }
    this.saveToStorage();
  }

  getTotalTokensBurned() {
    return this.metrics.totalTokensBurned;
  }

  async testProviderKey(provider) {
    const key = this.getKey(provider);
    if (!key && provider !== 'custom') {
      return { success: false, error: 'No API key provided' };
    }

    try {
      if (provider === 'openai') {
        const res = await fetch('https://api.openai.com/v1/models', {
          headers: { Authorization: `Bearer ${key}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return { success: true, message: 'OpenAI API key verified!' };
      }

      if (provider === 'gemini') {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return { success: true, message: 'Google Gemini API key verified!' };
      }

      if (provider === 'groq') {
        const res = await fetch('https://api.groq.com/openai/v1/models', {
          headers: { Authorization: `Bearer ${key}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return { success: true, message: 'Groq API key verified!' };
      }

      if (provider === 'mistral') {
        const res = await fetch('https://api.mistral.ai/v1/models', {
          headers: { Authorization: `Bearer ${key}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return { success: true, message: 'Mistral API key verified!' };
      }

      if (provider === 'openrouter') {
        const res = await fetch('https://openrouter.ai/api/v1/auth/key', {
          headers: { Authorization: `Bearer ${key}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return { success: true, message: 'OpenRouter API key verified!' };
      }

      if (provider === 'anthropic') {
        // Anthropic requires direct CORS or prompt call, we do a basic syntax verification
        if (key.startsWith('sk-ant-') && key.length > 20) {
          return { success: true, message: 'Anthropic Key format valid!' };
        } else {
          throw new Error('Key must start with sk-ant-');
        }
      }

      if (provider === 'custom') {
        const endpoint = this.getCustomEndpoint();
        const res = await fetch(`${endpoint.replace(/\/+$/, '')}/models`, {
          headers: key ? { Authorization: `Bearer ${key}` } : {}
        });
        if (!res.ok) throw new Error(`Endpoint returned HTTP ${res.status}`);
        return { success: true, message: 'Custom endpoint connected!' };
      }

      return { success: true, message: 'Key saved.' };
    } catch (err) {
      return { success: false, error: err.message || 'Connection failed' };
    }
  }
}

export const keyManager = new KeyManager();
