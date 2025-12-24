const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Recipe = require('./src/models/Recipe');

async function setup() {
  try {
    await mongoose.connect('mongodb://localhost:27017/cooking_blog');
    console.log('Connected to MongoDB');
    
    // Drop collection
    try {
      await User.collection.drop();
      console.log('Dropped User collection');
    } catch (err) {
      // Collection doesn't exist
    }
    
    // Wait
    await new Promise(r => setTimeout(r, 500));
    
    // Create admin
    const adminPass = await bcrypt.hash('admin123', 10);
    const admin = new User({
      name: 'Admin',
      email: 'admin@test.com',
      password: adminPass,
      role: 'admin',
      avatar: '',
      bio: 'Administrator',
      followers: [],
      following: []
    });
    const savedAdmin = await admin.save();
    console.log('✅ Admin created:', savedAdmin.email);
    
    // Create chef
    const chefPass = await bcrypt.hash('chef123', 10);
    const chef = new User({
      name: 'Chef',
      email: 'chef@test.com',
      password: chefPass,
      role: 'chef',
      avatar: '',
      bio: 'Test Chef',
      followers: [],
      following: []
    });
    const savedChef = await chef.save();
    console.log('✅ Chef created:', savedChef.email);
    
    // Create user
    const userPass = await bcrypt.hash('user123', 10);
    const user = new User({
      name: 'User',
      email: 'user@test.com',
      password: userPass,
      role: 'user',
      avatar: '',
      bio: 'Test User',
      followers: [],
      following: []
    });
    const savedUser = await user.save();
    console.log('✅ User created:', savedUser.email);
    
    // Create test recipes
    try {
      await Recipe.collection.drop();
    } catch (err) {}
    
    const recipe1 = new Recipe({
      title: 'Delicious Pasta',
      description: 'Italian pasta recipe',
      ingredients: ['Pasta', 'Tomato', 'Garlic', 'Olive Oil'],
      steps: ['Cook pasta', 'Make sauce', 'Mix and serve'],
      tags: ['pasta', 'italian', 'dinner'],
      difficulty: 'easy',
      time: 20,
      author: savedChef._id,
      comments: [],
      ratings: []
    });
    await recipe1.save();
    console.log('✅ Recipe 1 created');
    
    const recipe2 = new Recipe({
      title: 'Beef Steak',
      description: 'Perfect grilled steak',
      ingredients: ['Beef', 'Salt', 'Pepper', 'Butter'],
      steps: ['Season', 'Grill', 'Rest'],
      tags: ['meat', 'steak', 'dinner'],
      difficulty: 'medium',
      time: 30,
      author: savedChef._id,
      comments: [],
      ratings: []
    });
    await recipe2.save();
    console.log('✅ Recipe 2 created');
    
    console.log('\n═══════════════════════════════════════');
    console.log('📝 TEST CREDENTIALS:');
    console.log('═══════════════════════════════════════');
    console.log('Admin: admin@test.com / admin123');
    console.log('Chef: chef@test.com / chef123');
    console.log('User: user@test.com / user123');
    console.log('═══════════════════════════════════════\n');
    
    process.exit(0);
  } catch(err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

setup();
