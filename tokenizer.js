const { encoding_for_model } = require('@dqbd/tiktoken');

const enc = encoding_for_model('gpt-3.5-turbo');

function simpleTokenizer(text) {
  const tokens = enc.encode(typeof text === 'string' ? text : JSON.stringify(text));
  return tokens.map(t => t.toString());
}

module.exports = { simpleTokenizer };
//myapp
