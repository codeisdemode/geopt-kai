import { Pool, neonConfig } from '@neondatabase/serverless';
import * as schema from "@shared/schema";
import { drizzle } from 'drizzle-orm/neon-serverless';
import { eq } from 'drizzle-orm';
import ws from "ws";

neonConfig.webSocketConstructor = ws;

// Initialize database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Initialize Drizzle
export const db = drizzle({ client: pool, schema });
export { pool };

// Initialize database with fake data for development
export async function initializeDatabase() {
  try {
    console.log("Initializing database...");
    
    // Check if we have any users with properly set email
    const existingUsers = await pool.query('SELECT * FROM users WHERE email IS NOT NULL LIMIT 1');
    
    if (existingUsers.rowCount === 0) {
      console.log("No users found with proper schema, updating...");
      
      try {
        // First try to update existing users with emails
        await pool.query('UPDATE users SET email = username || \'@example.com\' WHERE email IS NULL');
        
        const users = await pool.query('SELECT * FROM users LIMIT 1');
        const user = users.rows?.[0];
        
        if (user) {
          console.log("Updated existing users with email addresses.");
          
          // Create test organization if it doesn't exist
          let orgId = 0;
          const existingOrgs = await pool.query('SELECT * FROM organizations LIMIT 1');
          
          if (existingOrgs.rowCount === 0) {
            const result = await pool.query(
              'INSERT INTO organizations (name, created_at, updated_at) VALUES ($1, NOW(), NOW()) RETURNING id',
              ["Test Organization"]
            );
            
            orgId = result.rows[0].id;
            console.log("Created test organization.");
          } else {
            orgId = existingOrgs.rows[0].id;
          }
          
          // Check if we have websites
          const existingWebsites = await pool.query('SELECT * FROM websites LIMIT 1');
          
          if (existingWebsites.rowCount === 0) {
            // Create test websites
            await pool.query(
              'INSERT INTO websites (url, organization_id, created_at, updated_at) VALUES ($1, $2, NOW(), NOW())',
              ["https://techgadgets.com", orgId]
            );
            
            await pool.query(
              'INSERT INTO websites (url, organization_id, created_at, updated_at) VALUES ($1, $2, NOW(), NOW())',
              ["https://ecofriendly.org", orgId]
            );
            
            console.log("Created test websites.");
          }
        }
      } catch (updateError) {
        console.error("Error updating existing users:", updateError);
        
        // Create test user
        await pool.query(
          'INSERT INTO users (name, email, password_hash, role, created_at, updated_at) VALUES ($1, $2, $3, $4, NOW(), NOW())',
          ["testuser", "test@example.com", "$2b$10$LLY3xmSaZSbSXGXdvDON4.E4pfB5eQVdHntw9vVA4E1hwY7..F8lW", "user"] // password123
        );
        
        // Create test organization
        const orgResult = await pool.query(
          'INSERT INTO organizations (name, created_at, updated_at) VALUES ($1, NOW(), NOW()) RETURNING id',
          ["Test Organization"]
        );
        
        const orgId = orgResult.rows[0].id;
        
        // Create test websites
        await pool.query(
          'INSERT INTO websites (url, organization_id, created_at, updated_at) VALUES ($1, $2, NOW(), NOW())',
          ["https://techgadgets.com", orgId]
        );
        
        await pool.query(
          'INSERT INTO websites (url, organization_id, created_at, updated_at) VALUES ($1, $2, NOW(), NOW())',
          ["https://ecofriendly.org", orgId]
        );
        
        console.log("Created new test data from scratch.");
      }
    } else {
      console.log("Database already contains properly migrated data.");
    }
    
    console.log("Database initialization complete.");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
}