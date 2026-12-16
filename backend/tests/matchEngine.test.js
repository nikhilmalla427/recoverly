const test = require('node:test');
const assert = require('node:assert/strict');
const { scoreMatch, findTopMatches } = require('../utils/matchEngine');

test('scoreMatch assigns high score to strong opposite-type match', () => {
  const lostItem = {
    _id: '1',
    type: 'lost',
    title: 'Apple AirPods Pro in Navy Silicone Case',
    description: 'Lost near Downtown Metro Station Gate B with silver carabiner clip.',
    category: 'Electronics',
    location: 'Downtown Metro Station',
    date: new Date('2026-12-10'),
    tags: ['airpods', 'navy', 'earbuds'],
  };

  const foundItem = {
    _id: '2',
    type: 'found',
    title: 'Found AirPods Pro Wireless Earbuds Navy Case',
    description: 'Picked up at Downtown Metro Station bench with a clip.',
    category: 'Electronics',
    location: 'Downtown Metro Station',
    date: new Date('2026-12-11'),
    tags: ['airpods', 'navy'],
  };

  const result = scoreMatch(lostItem, foundItem);
  assert.ok(result.score >= 70, `Expected score >= 70, got ${result.score}`);
  assert.ok(result.reasons.length >= 3);
});

test('findTopMatches ranks relevant candidates above unrelated items', () => {
  const source = {
    _id: 'src',
    type: 'lost',
    title: 'Brown Leather Wallet',
    description: 'Contains university ID card at Central Library',
    category: 'Bags & Wallets',
    location: 'Central Library',
    date: new Date('2026-12-10'),
    tags: ['wallet', 'leather'],
  };

  const candidates = [
    {
      _id: 'unrelated',
      type: 'found',
      title: 'Red Umbrella',
      description: 'Left outside gym locker room',
      category: 'Other',
      location: 'West Gym',
      date: new Date('2026-11-01'),
      tags: ['umbrella'],
    },
    {
      _id: 'relevant',
      type: 'found',
      title: 'Found Brown Leather Wallet with ID',
      description: 'Found on 2nd floor table at Central Library',
      category: 'Bags & Wallets',
      location: 'Central Library',
      date: new Date('2026-12-11'),
      tags: ['wallet', 'brown'],
    },
  ];

  const ranked = findTopMatches(source, candidates, { minScore: 25 });
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].item._id, 'relevant');
});
