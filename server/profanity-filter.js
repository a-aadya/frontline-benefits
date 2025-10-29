// Simple profanity filter for content moderation
const profaneWords = [
  'damn', 'hell', 'crap', 'shit', 'fuck', 'ass', 'bitch', 'bastard',
  // Add more words as needed for production use
];

function isProfane(text) {
  const lowerText = text.toLowerCase();
  return profaneWords.some(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    return regex.test(lowerText);
  });
}

function clean(text) {
  let cleanText = text;
  profaneWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    cleanText = cleanText.replace(regex, '*'.repeat(word.length));
  });
  return cleanText;
}

module.exports = {
  isProfane,
  clean
};
