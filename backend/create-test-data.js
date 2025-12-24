const mongoose = require('mongoose');
const User = require('./src/models/User');
const Recipe = require('./src/models/Recipe');
const Comment = require('./src/models/Comment');
const Rating = require('./src/models/Rating');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/cooking_blog')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

async function createTestData() {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Recipe.deleteMany({});
    await Comment.deleteMany({});
    await Rating.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Create users
    const users = await User.insertMany([
      {
        name: 'John Chef',
        email: 'john@example.com',
        password: 'hashed_password_123',
        role: 'chef',
        avatar: '/images/avatar1.jpg',
        bio: 'Professional chef with 10 years experience',
        followers: [],
        following: [],
        favorites: []
      },
      {
        name: 'Sarah Cook',
        email: 'sarah@example.com',
        password: 'hashed_password_456',
        role: 'chef',
        avatar: '/images/avatar2.jpg',
        bio: 'Home cooking enthusiast',
        followers: [],
        following: [],
        favorites: []
      },
      {
        name: 'Regular User',
        email: 'user@example.com',
        password: 'hashed_password_789',
        role: 'user',
        avatar: '/images/avatar3.jpg',
        bio: 'Food lover',
        followers: [],
        following: [],
        favorites: []
      }
    ]);
    console.log(`✅ Created ${users.length} users`);

    // Create recipes
    const recipes = await Recipe.insertMany([
      {
        title: 'Spaghetti Carbonara',
        description: 'Classic Italian pasta with creamy sauce',
        ingredients: ['400g spaghetti', '200g bacon', '4 eggs', '100g parmesan cheese', 'Black pepper', 'Salt'],
        steps: [
          '1. Cook spaghetti according to package directions',
          '2. Fry bacon until crispy',
          '3. Mix eggs with grated cheese',
          '4. Combine pasta with bacon and sauce',
          '5. Season with black pepper and serve'
        ],
        time: 20,
        difficulty: 'Easy',
        image: '/images/carbonara.jpg',
        video: null,
        author: users[0]._id,
        likes: 0,
        ratings: [],
        comments: [],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: 'Pad Thai',
        description: 'Traditional Thai stir-fried noodles',
        ingredients: ['400g rice noodles', '300g shrimp', '3 eggs', '200g bean sprouts', '3 cloves garlic', 'Fish sauce', 'Lime juice'],
        steps: [
          '1. Soak rice noodles in warm water',
          '2. Heat oil and fry garlic',
          '3. Add shrimp and cook until pink',
          '4. Add noodles and stir-fry',
          '5. Add fish sauce and lime juice',
          '6. Top with bean sprouts and serve'
        ],
        time: 25,
        difficulty: 'Medium',
        image: '/images/padthai.jpg',
        video: null,
        author: users[1]._id,
        likes: 0,
        ratings: [],
        comments: [],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: 'Chocolate Cake',
        description: 'Decadent chocolate dessert',
        ingredients: ['200g flour', '100g butter', '150g sugar', '3 eggs', '50g cocoa powder', '200ml milk'],
        steps: [
          '1. Preheat oven to 180°C',
          '2. Cream butter and sugar',
          '3. Mix in eggs one by one',
          '4. Add flour and cocoa powder',
          '5. Bake for 30-35 minutes',
          '6. Cool and decorate'
        ],
        time: 45,
        difficulty: 'Medium',
        image: '/images/cake.jpg',
        video: null,
        author: users[0]._id,
        likes: 0,
        ratings: [],
        comments: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
    console.log(`✅ Created ${recipes.length} recipes`);

    // Create comments
    const comments = await Comment.insertMany([
      {
        recipe: recipes[0]._id,
        user: users[2]._id,
        content: 'This recipe is amazing! I made it last night.',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        recipe: recipes[1]._id,
        user: users[2]._id,
        content: 'Perfect Pad Thai! Just like in Thailand.',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
    console.log(`✅ Created ${comments.length} comments`);

    // Create ratings
    const ratings = await Rating.insertMany([
      {
        recipe: recipes[0]._id,
        user: users[2]._id,
        value: 5,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        recipe: recipes[1]._id,
        user: users[2]._id,
        value: 4,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
    console.log(`✅ Created ${ratings.length} ratings`);

    // Update recipes with comments and ratings
    await Recipe.updateOne(
      { _id: recipes[0]._id },
      { 
        comments: [comments[0]._id],
        ratings: [ratings[0]._id],
        likes: 2
      }
    );
    await Recipe.updateOne(
      { _id: recipes[1]._id },
      { 
        comments: [comments[1]._id],
        ratings: [ratings[1]._id],
        likes: 3
      }
    );

    // Add user favorites
    await User.updateOne(
      { _id: users[2]._id },
      { favorites: [recipes[0]._id, recipes[2]._id] }
    );

    console.log('\n📊 Test Data Summary:');
    console.log(`   Users: ${users.length}`);
    console.log(`   Recipes: ${recipes.length}`);
    console.log(`   Comments: ${comments.length}`);
    console.log(`   Ratings: ${ratings.length}`);
    console.log('\n👤 Test Users:');
    users.forEach((u, i) => {
      console.log(`   ${i + 1}. ${u.name} (${u.email}) - ${u.role}`);
    });
    console.log('\n🍽️ Test Recipes:');
    recipes.forEach((r, i) => {
      console.log(`   ${i + 1}. ${r.title} by ${users.find(u => u._id.equals(r.author)).name}`);
    });
    console.log('\n✨ Test Data Created Successfully!');
    console.log('📝 Use these credentials to test:');
    console.log('   Email: john@example.com (Chef)');
    console.log('   Email: sarah@example.com (Chef)');
    console.log('   Email: user@example.com (User)');
    console.log('   Password: (any, since it\'s hashed demo data)');
    
  } catch (error) {
    console.error('❌ Error creating test data:', error);
  } finally {
    mongoose.disconnect();
  }
}

createTestData();
