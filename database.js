const { MongoClient, ServerApiVersion } = require('mongodb');
const bcrypt = require('bcryptjs');

let client;
let db;

async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI;
    
    client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      }
    });
    
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    
    db = client.db("studenthub");
    
    console.log('✅ MongoDB Atlas connected successfully');
    console.log('🌐 Database: studenthub');
    
    await createAdminUser();
    
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    return false;
  }
}

async function createAdminUser() {
  try {
    const users = db.collection('users');
    const existingAdmin = await users.findOne({ id: 'admin', role: 'admin' });
    
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await users.insertOne({
        id: 'admin',
        password: hashedPassword,
        role: 'admin',
        name: 'Administrator',
        email: 'admin@studenthub.edu',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('✅ Default admin user created');
    }
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  }
}

function getDB() {
  return db;
}

function getClient() {
  return client;
}

module.exports = { connectDB, getDB, getClient };