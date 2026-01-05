# MongoDB Atlas Setup Guide

## Step 1: Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/atlas
2. Sign up for free account
3. Create a new project

## Step 2: Create Cluster
1. Click "Build a Database"
2. Choose "M0 Sandbox" (Free tier)
3. Select cloud provider and region
4. Click "Create Cluster"

## Step 3: Create Database User
1. Go to "Database Access" in left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: `studenthub`
5. Password: Generate secure password
6. Database User Privileges: "Read and write to any database"
7. Click "Add User"

## Step 4: Whitelist IP Address
1. Go to "Network Access" in left sidebar
2. Click "Add IP Address"
3. Choose "Allow Access from Anywhere" (0.0.0.0/0)
4. Or add your specific IP address
5. Click "Confirm"

## Step 5: Get Connection String
1. Go to "Database" in left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `<dbname>` with `studenthub`

## Step 6: Update .env File
Replace the MONGODB_URI in your .env file:
```
MONGODB_URI=mongodb+srv://studenthub:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/studenthub?retryWrites=true&w=majority
```

## Step 7: Test Connection
```bash
npm start
```

Look for: "✅ MongoDB Atlas connected successfully"