require('dotenv').config();
const mongoose = require('mongoose');

async function quickTest() {
    console.log('🔄 Testing MongoDB Atlas connection...');
    
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000
        });
        
        console.log('✅ SUCCESS: MongoDB Atlas connected!');
        console.log('🌐 Database:', mongoose.connection.name);
        
        await mongoose.disconnect();
        console.log('✅ Connection test completed successfully');
        
    } catch (error) {
        console.error('❌ FAILED:', error.message);
        
        if (error.message.includes('IP')) {
            console.log('\n💡 SOLUTION: Add your IP to MongoDB Atlas whitelist:');
            console.log('   Your IP: 2409:40f4:1038:f910:7d6:3af4:31fa:b314');
            console.log('   1. Go to MongoDB Atlas → Network Access');
            console.log('   2. Click "Add IP Address"');
            console.log('   3. Add the IP above or use 0.0.0.0/0 for testing');
        }
    }
    
    process.exit(0);
}

quickTest();