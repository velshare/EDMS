require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');

async function testNativeDriver() {
    console.log('🔍 Testing MongoDB Native Driver...\n');
    
    const uri = process.env.MONGODB_URI;
    console.log('📍 URI:', uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'));
    
    const client = new MongoClient(uri, {
        serverApi: {
            version: ServerApiVersion.v1,
            strict: true,
            deprecationErrors: true,
        }
    });
    
    try {
        await client.connect();
        await client.db("admin").command({ ping: 1 });
        
        console.log('✅ Connected to MongoDB Atlas!');
        
        const db = client.db("studenthub");
        console.log('🌐 Database: studenthub');
        
        // Test operations
        const testCollection = db.collection('test');
        const result = await testCollection.insertOne({ 
            test: 'native driver', 
            timestamp: new Date() 
        });
        console.log('✅ Insert test successful');
        
        const doc = await testCollection.findOne({ _id: result.insertedId });
        console.log('✅ Find test successful');
        
        await testCollection.deleteOne({ _id: result.insertedId });
        console.log('✅ Delete test successful');
        
        console.log('\n🎉 MongoDB Native Driver working perfectly!');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await client.close();
        console.log('🔌 Connection closed');
        process.exit(0);
    }
}

testNativeDriver();