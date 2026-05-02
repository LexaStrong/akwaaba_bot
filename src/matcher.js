import attractions from '../kb/attractions.json';
import transport from '../kb/transport.json';
import food from '../kb/food.json';
import culture from '../kb/culture.json';
import phrases from '../kb/phrases.json';

// Consolidate knowledge base
const knowledgeBase = [
  ...attractions,
  ...transport,
  ...food,
  ...culture,
  ...phrases,
];

// Pure JavaScript keyword matching engine
export const matchQuery = (query) => {
  if (!query || query.trim() === '') return [];

  const normalizedQuery = query.toLowerCase().trim();
  const tokens = normalizedQuery.split(/\s+/);
  
  const results = knowledgeBase.map(entry => {
    let score = 0;
    
    // Exact keyword match (3x weight)
    entry.keywords.forEach(keyword => {
      const lowerKeyword = keyword.toLowerCase();
      if (normalizedQuery.includes(lowerKeyword)) {
        score += 3;
      }
    });

    // Region or category match (2x weight)
    const categoryMatch = entry.category.toLowerCase() === normalizedQuery;
    const regionMatch = entry.region?.some(r => normalizedQuery.includes(r.toLowerCase()));
    
    if (categoryMatch) score += 2;
    if (regionMatch) score += 2;

    // Body text contains token (1x weight)
    const lowerBody = entry.body.toLowerCase();
    const lowerTitle = entry.title.toLowerCase();
    
    tokens.forEach(token => {
      if (token.length > 3) { // ignore short words
        if (lowerBody.includes(token)) score += 1;
        if (lowerTitle.includes(token)) score += 2;
      }
    });

    return { ...entry, score };
  });

  // Filter out zero scores and sort by highest score
  const matched = results.filter(r => r.score > 0).sort((a, b) => b.score - a.score);

  // Return top 3 results
  return matched.slice(0, 3);
};

export const getFallbackMessage = () => {
  return {
    id: 'fallback',
    isFallback: true,
    body: "I'm still learning! I couldn't find a specific answer for that. Try asking me about 'jollof', 'transport from airport', 'Kakum canopy walk', or how to say 'hello' in Twi."
  };
};
