const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'is', 'was', 'are', 'were', 'it', 'its', 'this',
  'that', 'my', 'your', 'near', 'around', 'lost', 'found', 'item', 'please',
  'help', 'has', 'have', 'had', 'some', 'very', 'just', 'inside', 'outside',
]);

const RELATED_CATEGORIES = {
  Electronics: ['Bags & Wallets', 'Accessories'],
  'Bags & Wallets': ['ID Cards & Documents', 'Keys', 'Electronics'],
  'ID Cards & Documents': ['Bags & Wallets'],
  Keys: ['Bags & Wallets'],
  'Jewelry & Watches': ['Clothing & Accessories'],
  'Clothing & Accessories': ['Bags & Wallets', 'Jewelry & Watches'],
};

/**
 * Tokenizes free text into normalized meaningful keywords.
 * @param {string} text
 * @returns {string[]}
 */
function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

/**
 * Computes token overlap between two arrays, supporting prefix/substring matches
 * for slight word variations (e.g., "airpod" vs "airpods").
 */
function computeKeywordOverlap(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) {
    return { ratio: 0, matchedWords: [] };
  }

  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  const matched = new Set();

  for (const wordA of setA) {
    if (setB.has(wordA)) {
      matched.add(wordA);
      continue;
    }
    for (const wordB of setB) {
      if (
        wordA.length >= 4 &&
        wordB.length >= 4 &&
        (wordA.includes(wordB) || wordB.includes(wordA))
      ) {
        matched.add(wordA.length <= wordB.length ? wordA : wordB);
      }
    }
  }

  const unionSize = new Set([...setA, ...setB]).size;
  const jaccard = unionSize ? matched.size / unionSize : 0;
  // Boost recall when a short title matches a detailed description
  const containment = matched.size / Math.min(setA.size, setB.size);
  const ratio = Math.min(1, jaccard * 0.45 + containment * 0.55);

  return { ratio, matchedWords: Array.from(matched).slice(0, 6) };
}

/**
 * Scores location proximity between two location strings.
 * Exact/substring matches score highest; shared neighborhood/city tokens score next.
 */
function scoreLocation(locA = '', locB = '') {
  const normA = locA.trim().toLowerCase();
  const normB = locB.trim().toLowerCase();
  if (!normA || !normB) return { score: 0, reason: null };

  if (normA === normB) {
    return { score: 25, reason: `Exact location match: ${locB}` };
  }
  if (normA.includes(normB) || normB.includes(normA)) {
    return { score: 20, reason: `Nearby location: ${locB}` };
  }

  const tokensA = tokenize(normA);
  const tokensB = tokenize(normB);
  const { ratio, matchedWords } = computeKeywordOverlap(tokensA, tokensB);
  if (matchedWords.length > 0) {
    return {
      score: Math.round(ratio * 18),
      reason: `Area overlap (${matchedWords.join(', ')})`,
    };
  }

  return { score: 0, reason: null };
}

/**
 * Scores temporal plausibility: a found item reported within a reasonable window
 * of a lost item's date receives up to 10 points.
 */
function scoreDateProximity(sourceItem, candidateItem) {
  if (!sourceItem.date || !candidateItem.date) return { score: 0, reason: null };

  const sourceTime = new Date(sourceItem.date).getTime();
  const candidateTime = new Date(candidateItem.date).getTime();
  const diffDays = Math.abs(candidateTime - sourceTime) / (1000 * 60 * 60 * 24);

  // Check logical chronology (found date >= lost date gets slight bonus)
  const lostTime = sourceItem.type === 'lost' ? sourceTime : candidateTime;
  const foundTime = sourceItem.type === 'found' ? sourceTime : candidateTime;
  const isChronological = foundTime >= lostTime - 1000 * 60 * 60 * 24; // 1-day tolerance

  if (diffDays <= 2 && isChronological) {
    return { score: 10, reason: 'Reported within 48 hours' };
  }
  if (diffDays <= 7 && isChronological) {
    return { score: 7, reason: 'Reported within 7 days' };
  }
  if (diffDays <= 21) {
    return { score: 4, reason: 'Reported within 3 weeks' };
  }
  return { score: 0, reason: null };
}

/**
 * Scores a single candidate item against the source item.
 * Returns { score: 0..100, reasons: string[] }.
 */
function scoreMatch(sourceItem, candidateItem) {
  let score = 0;
  const reasons = [];

  // 1. Category matching (max 30 points)
  if (sourceItem.category === candidateItem.category) {
    score += 30;
    reasons.push(`Same category: ${candidateItem.category}`);
  } else if (
    (RELATED_CATEGORIES[sourceItem.category] || []).includes(candidateItem.category)
  ) {
    score += 12;
    reasons.push(`Related category: ${candidateItem.category}`);
  }

  // 2. Keyword similarity across title, description, and tags (max 35 points)
  const sourceText = `${sourceItem.title} ${sourceItem.description} ${(sourceItem.tags || []).join(' ')}`;
  const candidateText = `${candidateItem.title} ${candidateItem.description} ${(candidateItem.tags || []).join(' ')}`;

  const titleOverlap = computeKeywordOverlap(
    tokenize(sourceItem.title),
    tokenize(candidateItem.title)
  );
  const fullOverlap = computeKeywordOverlap(
    tokenize(sourceText),
    tokenize(candidateText)
  );

  const keywordScore = Math.round(
    Math.min(35, titleOverlap.ratio * 18 + fullOverlap.ratio * 22)
  );
  if (keywordScore > 0) {
    score += keywordScore;
    const words = Array.from(
      new Set([...titleOverlap.matchedWords, ...fullOverlap.matchedWords])
    ).slice(0, 4);
    if (words.length) {
      reasons.push(`Matching keywords: ${words.join(', ')}`);
    }
  }

  // 3. Location proximity (max 25 points)
  const locationResult = scoreLocation(sourceItem.location, candidateItem.location);
  if (locationResult.score > 0) {
    score += locationResult.score;
    if (locationResult.reason) reasons.push(locationResult.reason);
  }

  // 4. Date proximity (max 10 points)
  const dateResult = scoreDateProximity(sourceItem, candidateItem);
  if (dateResult.score > 0) {
    score += dateResult.score;
    if (dateResult.reason) reasons.push(dateResult.reason);
  }

  return {
    score: Math.min(100, Math.round(score)),
    reasons,
  };
}

/**
 * Given a source item and candidate opposite-type items, returns top ranked matches.
 * @param {object} sourceItem
 * @param {object[]} candidates
 * @param {object} [options]
 * @returns {Array<{item: object, matchScore: number, matchReasons: string[]}>}
 */
function findTopMatches(sourceItem, candidates, { minScore = 25, limit = 6 } = {}) {
  return candidates
    .filter((candidate) => String(candidate._id) !== String(sourceItem._id))
    .map((candidate) => {
      const { score, reasons } = scoreMatch(sourceItem, candidate);
      return {
        item: candidate,
        matchScore: score,
        matchReasons: reasons,
      };
    })
    .filter((entry) => entry.matchScore >= minScore)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}

module.exports = {
  tokenize,
  scoreMatch,
  findTopMatches,
};
