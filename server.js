// server.js
const express = require('express');
const { simpleTokenizer } = require('./tokenizer');

const app = express();
app.use(express.json());

// Utility to detect TOON inputt
function isTOON(data) {
  return Array.isArray(data) && data.every(tok => tok && typeof tok.text === 'string');
}

// POST route to calculate token usage
app.post('/analyze', (req, res) => {
  const input = req.body;

  // Case 1: TOON input (array of token objects)
  if (isTOON(input)) {
    const toonNativeTokens = input.length;
    const serialized = JSON.stringify(input);
    const serializedTokens = simpleTokenizer(serialized).length;

    return res.json({
      inputType: 'TOON',
      nativeTokenCount: toonNativeTokens,
      serializedTokenCount: serializedTokens,
      efficiency: `${((1 - toonNativeTokens / serializedTokens) * 100).toFixed(2)}% fewer tokens (approx.)`,
      message: `TOON is more efficient as it encodes text as token objects directly.`,
    });
  }

  // Case 2: Normal JSON input
  const serialized = JSON.stringify(input);
  const serializedTokens = simpleTokenizer(serialized).length;

  res.json({
    inputType: 'JSON',
    totalTokens: serializedTokens,
    message: `JSON input must be serialized before sending to the LLM, consuming more tokens.`,
  });
});

// Root route
app.get('/', (req, res) => {
  res.send('LLM Token Analyzer API is running . Use POST /analyze');
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});
