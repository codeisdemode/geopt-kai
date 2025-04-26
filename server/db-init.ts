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

// Initialize database with fake data for development
export async function initializeDatabase() {
  try {
    console.log("Initializing database...");
    
    // Check if we have any users with properly set email
    const existingUsers = await db.select().from(schema.users).where(({ select }) => ({
      condition: `email IS NOT NULL`
    }));
    
    if (existingUsers.length === 0) {
      console.log("No users found with proper schema, updating...");
      
      try {
        // First try to update existing users with emails
        await db.execute(
          'UPDATE users SET email = username || \'@example.com\' WHERE email IS NULL'
        );
        
        const [user] = await db.select().from(schema.users).limit(1);
        
        if (user) {
          console.log("Updated existing users with email addresses.");
          
          // Create test organization if it doesn't exist
          let orgId = 0;
          const existingOrgs = await db.select().from(schema.organizations).limit(1);
          
          if (existingOrgs.length === 0) {
            const [org] = await db.insert(schema.organizations).values({
              name: "Test Organization",
              createdAt: new Date(),
              updatedAt: new Date()
            }).returning();
            
            orgId = org.id;
            console.log("Created test organization.");
          } else {
            orgId = existingOrgs[0].id;
          }
          
          // Check if we have websites
          const existingWebsites = await db.select().from(schema.websites).limit(1);
          
          if (existingWebsites.length === 0) {
            // Create test websites
            await db.insert(schema.websites).values([
              {
                url: "https://techgadgets.com",
                organizationId: orgId,
                createdAt: new Date(),
                updatedAt: new Date()
              },
              {
                url: "https://ecofriendly.org",
                organizationId: orgId,
                createdAt: new Date(),
                updatedAt: new Date()
              }
            ]);
            
            console.log("Created test websites.");
          }
        }
      } catch (updateError) {
        console.error("Error updating existing users:", updateError);
        
        // Create test user
        await db.insert(schema.users).values({
          name: "testuser",
          email: "test@example.com",
          passwordHash: "$2b$10$LLY3xmSaZSbSXGXdvDON4.E4pfB5eQVdHntw9vVA4E1hwY7..F8lW", // password123
          role: "user",
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        // Create test organization
        const [org] = await db.insert(schema.organizations).values({
          name: "Test Organization",
          createdAt: new Date(),
          updatedAt: new Date()
        }).returning();
        
        // Create test websites
        await db.insert(schema.websites).values([
          {
            url: "https://techgadgets.com",
            organizationId: org.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            url: "https://ecofriendly.org",
            organizationId: org.id,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ]);
        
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