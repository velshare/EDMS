require('dotenv').config();
const mongoose = require('mongoose');

async function diagnoseConnection() {
    console.log('🔍 Diagnosing MongoDB Atlas connection...\n');
    
    const uri = process.env.MONGODB_URI;
    console.log('📍 Connection URI (masked):', uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'));
    
    // Check if URI has all required parts
    const uriParts = uri.match(/mongodb\+srv:\/\/([^:]+):([^@]+)@([^\/]+)\/(.+)/);
    if (!uriParts) {
        console.log('❌ Invalid URI format');
        return;
    }
    
    console.log('✅ URI format is correct');
    console.log('👤 Username:', uriParts[1]);
    console.log('🔑 Password:', '*'.repeat(uriParts[2].length));
    console.log('🌐 Cluster:', uriParts[3]);
    console.log('📊 Database:', uriParts[4].split('?')[0]);
    
    console.log('\n🔄 Testing connection...');
    
    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
        });
        
        console.log('✅ SUCCESS: Connected to MongoDB Atlas!');
        console.log('🌐 Database:', mongoose.connection.name);
        console.log('🏠 Host:', mongoose.connection.host);
        
        // Test a simple operation
        const testDoc = await mongoose.connection.db.collection('connectionTest').insertOne({
            test: true,
            timestamp: new Date()
        });
        console.log('✅ Write operation successful');
        
        await mongoose.connection.db.collection('connectionTest').deleteOne({ _id: testDoc.insertedId });
        console.log('✅ Delete operation successful');
        
        console.log('\n🎉 MongoDB Atlas is working perfectly!');
        
    } catch (error) {
        console.log('\n❌ Connection failed with error:', error.name);
        console.log('📝 Error message:', error.message);
        
        if (error.message.includes('authentication failed')) {
            console.log('\n💡 ISSUE: Wrong username or password');
            console.log('   - Check Database Access in MongoDB Atlas');
            console.log('   - Verify username and password are correct');
        } else if (error.message.includes('ENOTFOUND')) {
            console.log('\n💡 ISSUE: Cannot find the cluster');
            console.log('   - Check cluster URL is correct');
            console.log('   - Verify cluster is running');
        } else if (error.message.includes('IP')) {
            console.log('\n💡 ISSUE: IP not whitelisted (but you said 0.0.0.0/0 is set)');
            console.log('   - Wait 1-2 minutes for IP whitelist to take effect');
            console.log('   - Verify 0.0.0.0/0 is actually saved in Network Access');
        }
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

diagnoseConnection();