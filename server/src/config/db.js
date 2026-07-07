import mongoose from 'mongoose';
import settings from './settings.js';

export const connectDB = async () => {
  try {
    let mongoUrl = settings.MONGODB_URL;
    
    // Automatically escape special characters in password (like @, #, etc.)
    if (mongoUrl.includes('://')) {
      const parts = mongoUrl.split('://');
      const scheme = parts[0];
      const rest = parts.slice(1).join('://');
      
      if (rest.includes('@')) {
        const lastAtIndex = rest.lastIndexOf('@');
        const creds = rest.substring(0, lastAtIndex);
        const host = rest.substring(lastAtIndex + 1);
        
        if (creds.includes(':')) {
          const firstColonIndex = creds.indexOf(':');
          const username = creds.substring(0, firstColonIndex);
          const password = creds.substring(firstColonIndex + 1);
          
          const escapedUser = encodeURIComponent(username);
          const escapedPass = encodeURIComponent(password);
          mongoUrl = `${scheme}://${escapedUser}:${escapedPass}@${host}`;
        }
      }
    }

    console.log(`Connecting to MongoDB...`);
    
    // In mongoose v6+, options like useNewUrlParser and useUnifiedTopology are enabled by default
    await mongoose.connect(mongoUrl, {
      dbName: settings.MONGODB_DB_NAME,
    });
    
    console.log(`✅ Connected to MongoDB: ${settings.MONGODB_DB_NAME}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export const closeDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  } catch (error) {
    console.error(`❌ Error closing MongoDB connection: ${error.message}`);
  }
};
