require('dotenv').config();
const mongoose = require('mongoose');

async function testConnection() {
    console.log('🔍 Testing MongoDB Atlas connection...');
    console.log('📍 URI:', process.env.MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'));
    
    try {
        const options = {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        };
        
        await mongoose.connect(process.env.MONGODB_URI, options);
        
        console.log('✅ MongoDB Atlas connection successful!');
        console.log('🌐 Database:', mongoose.connection.name);
        console.log('🏠 Host:', mongoose.connection.host);
        console.log('📊 Ready State:', mongoose.connection.readyState === 1 ? 'Connected' : 'Not Connected');
        
        // Test basic operations
        const testCollection = mongoose.connection.db.collection('test');
        await testCollection.insertOne({ test: 'connection', timestamp: new Date() });
        console.log('✅ Write test successful');
        
        const doc = await testCollection.findOne({ test: 'connection' });
        console.log('✅ Read test successful');
        
        await testCollection.deleteOne({ test: 'connection' });
        console.log('✅ Delete test successful');
        
        console.log('🎉 All database operations working correctly!');
        
    } catch (error) {
        console.error('❌ Connection failed:', error.message);
        
        if (error.message.includes('authentication failed')) {
            console.log('💡 Check your username and password in the connection string');
        } else if (error.message.includes('ENOTFOUND')) {
            console.log('💡 Check your cluster URL and network connection');
        } else if (error.message.includes('IP')) {
            console.log('💡 Make sure your IP address is whitelisted in MongoDB Atlas');
        }
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Disconnected from database');
        process.exit(0);
    }
}

testConnection();