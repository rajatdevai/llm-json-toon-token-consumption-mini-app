// analyze.js - Read input files and analyze token consumption
const fs = require('fs');
const path = require('path');
const { simpleTokenizer } = require('./tokenizer');

// Function to analyze JSON input
function analyzeJSON(input) {
  const serialized = JSON.stringify(input);
  const tokens = simpleTokenizer(serialized);
  
  return {
    inputType: 'JSON',
    content: serialized,
    totalTokens: tokens.length,
    tokenSample: tokens.slice(0, 10).join(', ') + (tokens.length > 10 ? '...' : ''),
    message: `JSON must be serialized (stringified) before sending to LLM, adding overhead from quotes, braces, etc.`,
  };
}

// Function to analyze TOON input (plain text format)
function analyzeTOON(input) {
  // TOON is already in text format, just count tokens directly
  const tokens = simpleTokenizer(input);
  
  // For comparison, show what it would be like if we had to serialize it as JSON
  const asJSON = JSON.stringify(input);
  const jsonTokens = simpleTokenizer(asJSON);
  
  return {
    inputType: 'TOON (Plain Text)',
    content: input,
    nativeTokenCount: tokens.length,
    ifSerializedAsJSON: jsonTokens.length,
    tokenSample: tokens.slice(0, 10).join(', ') + (tokens.length > 10 ? '...' : ''),
    message: `TOON format is plain text without JSON overhead. Can be sent directly to LLM.`,
  };
}

// Main analysis function
function analyzeFiles() {
  console.log('\n' + '='.repeat(80));
  console.log('  🔍 LLM TOKEN CONSUMPTION ANALYZER - JSON vs TOON Format');
  console.log('='.repeat(80) + '\n');

  // File paths
  const jsonFilePath = path.join(__dirname, 'json-input.json');
  const toonFilePath = path.join(__dirname, 'toon-input.txt');

  let jsonResult = null;
  let toonResult = null;

  try {
    // Analyze JSON input
    if (fs.existsSync(jsonFilePath)) {
      console.log('📄 READING JSON INPUT FILE: json-input.json');
      console.log('-'.repeat(80));
      const jsonRawContent = fs.readFileSync(jsonFilePath, 'utf8');
      const jsonData = JSON.parse(jsonRawContent);
      console.log('Raw Content:');
      console.log(jsonRawContent);
      console.log('\n');

      jsonResult = analyzeJSON(jsonData);
      console.log('📊 JSON FORMAT ANALYSIS:');
      console.log(`   Format:              ${jsonResult.inputType}`);
      console.log(`   Serialized String:   ${jsonResult.content}`);
      console.log(`   Total Tokens:        ${jsonResult.totalTokens}`);
      console.log(`   Token Sample:        ${jsonResult.tokenSample}`);
      console.log(`   Explanation:         ${jsonResult.message}`);
      console.log('\n');
    } else {
      console.log('⚠️  JSON input file not found: json-input.json\n');
    }

    // Analyze TOON input
    if (fs.existsSync(toonFilePath)) {
      console.log('📄 READING TOON INPUT FILE: toon-input.txt');
      console.log('-'.repeat(80));
      const toonData = fs.readFileSync(toonFilePath, 'utf8').trim();
      console.log('Raw Content (Plain Text):');
      console.log(toonData);
      console.log('\n');

      toonResult = analyzeTOON(toonData);
      console.log('📊 TOON FORMAT ANALYSIS:');
      console.log(`   Format:              ${toonResult.inputType}`);
      console.log(`   Content:             ${toonResult.content}`);
      console.log(`   Total Tokens:        ${toonResult.nativeTokenCount}`);
      console.log(`   Token Sample:        ${toonResult.tokenSample}`);
      console.log(`   If Sent as JSON:     ${toonResult.ifSerializedAsJSON} tokens (overhead: +${toonResult.ifSerializedAsJSON - toonResult.nativeTokenCount})`);
      console.log(`   Explanation:         ${toonResult.message}`);
      console.log('\n');
    } else {
      console.log('⚠️  TOON input file not found: toon-input.txt\n');
    }

    // Comparison summary
    if (jsonResult && toonResult) {
      console.log('='.repeat(80));
      console.log('  📊 DETAILED COMPARISON');
      console.log('='.repeat(80) + '\n');
      
      const jsonTokens = jsonResult.totalTokens;
      const toonTokens = toonResult.nativeTokenCount;
      
      console.log('┌─────────────────────────────────┬──────────────┬──────────────┐');
      console.log('│ Format                          │ Token Count  │ Overhead     │');
      console.log('├─────────────────────────────────┼──────────────┼──────────────┤');
      console.log(`│ JSON (Serialized)               │ ${jsonTokens.toString().padEnd(12)} │ +${(jsonTokens - toonTokens).toString().padEnd(11)}│`);
      console.log(`│ TOON (Plain Text)               │ ${toonTokens.toString().padEnd(12)} │ baseline     │`);
      console.log('└─────────────────────────────────┴──────────────┴──────────────┘\n');
      
      const savings = ((1 - toonTokens / jsonTokens) * 100).toFixed(2);
      const savingsAbs = jsonTokens - toonTokens;
      
      if (toonTokens < jsonTokens) {
        console.log(`   💡 EFFICIENCY GAIN: ${savings}% token reduction with TOON`);
        console.log(`   💰 TOKEN SAVINGS:   ${savingsAbs} fewer tokens (${toonTokens} vs ${jsonTokens})`);
        console.log(`   🚀 RECOMMENDATION:  Use TOON format for ${savings}% better efficiency!\n`);
      } else if (toonTokens > jsonTokens) {
        const overhead = ((toonTokens / jsonTokens - 1) * 100).toFixed(2);
        console.log(`   ⚠️  OVERHEAD:       ${overhead}% more tokens with TOON in this case`);
        console.log(`   📝 NOTE:           JSON might be more efficient for this specific data structure\n`);
      } else {
        console.log(`   ⚖️  EQUAL:          Both formats use the same number of tokens\n`);
      }

      console.log('   📖 KEY INSIGHTS:');
      console.log('   • JSON adds overhead from quotes, braces, colons, etc.');
      console.log('   • TOON plain text format sends raw tokens without JSON syntax');
      console.log('   • For large payloads, TOON can save significant tokens');
      console.log('   • The efficiency gain depends on data structure complexity\n');
    }

    console.log('='.repeat(80));
    console.log('  ✅ Analysis Complete!');
    console.log('='.repeat(80) + '\n');

    console.log('💡 TIP: Modifyy json-input.json and toon-input.txt to test different inputs!\n');

  } catch (error) {
    console.error('\n❌ ERROR DURING ANALYSIS:', error.message);
    console.log('\n📋 TROUBLESHOOTING:');
    console.log('  1. Ensure json-input.json contains valid JSON');
    console.log('  2. Ensure toon-input.txt contains plain text (no special formatting needed)');
    console.log('  3. Check file encoding is UTF-8\n');
    console.log('Error details:', error.stack);
    console.log('\n');
  }
}

// Run the analysis
analyzeFiles();
