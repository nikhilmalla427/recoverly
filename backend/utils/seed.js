const connectDB = require('../config/db');
const User = require('../models/User');
const Item = require('../models/Item');
const Message = require('../models/Message');

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Item.deleteMany({}),
    Message.deleteMany({}),
  ]);

  const [alex, priya, admin] = await User.create([
    {
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'Password123!',
      phone: '+1 555-234-8890',
      role: 'user',
    },
    {
      name: 'Priya Nair',
      email: 'priya@example.com',
      password: 'Password123!',
      phone: '+1 555-876-4412',
      role: 'user',
    },
    {
      name: 'Platform Admin',
      email: 'admin@lostandfound.app',
      password: 'AdminPassword123!',
      role: 'admin',
    },
  ]);

  const now = Date.now();
  const daysAgo = (days) => new Date(now - days * 24 * 60 * 60 * 1000);

  const items = await Item.create([
    {
      title: 'Apple AirPods Pro (2nd Gen) in Navy Silicone Case',
      description:
        'Lost my AirPods Pro charging case inside a matte navy silicone sleeve with a silver carabiner clip near the Downtown Metro Station Gate B.',
      category: 'Electronics',
      type: 'lost',
      location: 'Downtown Metro Station, Gate B',
      date: daysAgo(2),
      image:
        'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80',
      contactInfo: 'alex@example.com',
      contactPreference: 'both',
      reward: '$30 reward',
      tags: ['airpods', 'apple', 'navy case', 'earbuds'],
      userId: alex._id,
      status: 'open',
    },
    {
      title: 'Found Wireless Earbuds in Dark Blue Silicone Sleeve',
      description:
        'Picked up a pair of white Apple wireless earbuds inside a dark blue silicone protective case on the Downtown Metro platform bench around 6 PM.',
      category: 'Electronics',
      type: 'found',
      location: 'Downtown Metro Platform',
      date: daysAgo(1),
      image:
        'https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&w=900&q=80',
      contactPreference: 'in-app',
      isAnonymous: true,
      identifyingHint: 'Tell me what kind of clip is attached to the case.',
      tags: ['airpods', 'earbuds', 'blue case', 'metro'],
      userId: priya._id,
      status: 'open',
    },
    {
      title: 'Brown Leather Bifold Wallet with University ID',
      description:
        'Misplaced a slim brown leather wallet near Central Library 3rd floor reading tables. Contains transit card and student ID.',
      category: 'Bags & Wallets',
      type: 'lost',
      location: 'Central Library, 3rd Floor',
      date: daysAgo(4),
      image:
        'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',
      contactInfo: '+1 555-234-8890',
      contactPreference: 'phone',
      tags: ['wallet', 'leather', 'student id', 'library'],
      userId: alex._id,
      status: 'open',
    },
    {
      title: 'Found Brown Leather Wallet near Central Library Café',
      description:
        'Turned in at the Central Library main help desk after finding it by the ground floor café tables. Contains a university ID card.',
      category: 'Bags & Wallets',
      type: 'found',
      location: 'Central Library Main Café',
      date: daysAgo(3),
      contactPreference: 'in-app',
      identifyingHint: 'Confirm the first name printed on the university ID.',
      tags: ['wallet', 'brown leather', 'library', 'id'],
      userId: priya._id,
      status: 'open',
    },
    {
      title: 'Silver Keychain with Honda Car Fob & Brass House Key',
      description:
        'Dropped a keyring with a black Honda key fob, one brass apartment key, and a small blue gym tag during morning jog in Riverside Park.',
      category: 'Keys',
      type: 'lost',
      location: 'Riverside Park Trailhead',
      date: daysAgo(5),
      contactInfo: 'priya@example.com',
      contactPreference: 'email',
      tags: ['keys', 'honda', 'fob', 'park'],
      userId: priya._id,
      status: 'open',
    },
    {
      title: 'Matte Black 14-inch MacBook Pro Sleeve (Empty)',
      description:
        'Found a padded black laptop sleeve left on the shuttle bus seat #12 heading to North Campus. Has an embroidered mountain patch.',
      category: 'Bags & Wallets',
      type: 'found',
      location: 'North Campus Shuttle Stop',
      date: daysAgo(6),
      image:
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
      contactPreference: 'in-app',
      tags: ['laptop sleeve', 'macbook', 'black', 'shuttle'],
      userId: alex._id,
      status: 'resolved',
      resolvedAt: daysAgo(2),
    },
  ]);

  await Message.create({
    itemId: items[1]._id,
    senderId: alex._id,
    recipientId: priya._id,
    senderName: alex.name,
    contactReply: alex.email,
    content:
      'Hi! I think these might be my AirPods Pro. The case has a silver carabiner clip on the side loop.',
  });

  console.log('Database seeded successfully with demo users, items, and message.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
