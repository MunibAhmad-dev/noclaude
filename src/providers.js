'use strict';

// Keep this list conservative and verify user-agent names against each
// provider's current documentation before relying on it.
const PROVIDERS = Object.freeze({
  anthropic: ['ClaudeBot', 'Claude-SearchBot', 'Claude-User'],
  openai: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User'],
  google: ['Google-Extended'],
  commoncrawl: ['CCBot']
});

module.exports = { PROVIDERS };
