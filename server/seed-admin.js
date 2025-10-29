const bcrypt = require('bcryptjs');
const storage = require('./storage');

async function createAdminUser() {
  try {
    console.log('🔧 Creating admin user...');

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@oneveteran.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';

    // Check if admin already exists
    const existingAdmin = await storage.getUserByEmail(adminEmail);
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists with email:', adminEmail);
      console.log('   ID:', existingAdmin.id);
      console.log('   Role:', existingAdmin.role);
      return;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    // Create admin user
    const admin = await storage.createUser({
      username: adminUsername,
      email: adminEmail,
      passwordHash,
      veteranId: null,
      firstName: 'System',
      lastName: 'Administrator'
    });

    console.log('✅ Admin user created successfully!');
    console.log('   Email:', admin.email);
    console.log('   ID:', admin.id);
    console.log('   Username:', admin.username);
    console.log('   Password:', adminPassword);
    console.log('');
    console.log('⚠️  IMPORTANT: Change the admin password after first login!');
    console.log('');
    console.log('To create a custom admin user, set these environment variables:');
    console.log('   ADMIN_EMAIL=your-email@example.com');
    console.log('   ADMIN_PASSWORD=YourSecurePassword123!');
    console.log('   ADMIN_USERNAME=your-username');

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

createAdminUser();
