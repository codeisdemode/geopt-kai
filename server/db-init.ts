import { Pool } from 'pg';
import * as schema from "@shared/schema";
import { drizzle } from 'drizzle-orm/pg-core';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { eq } from 'drizzle-orm';

// Initialize database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Initialize Drizzle
export const db = drizzle(pool, { schema });

// Initialize database with fake data for development
export async function initializeDatabase() {
  try {
    console.log("Initializing database...");
    
    // Check if we have any users
    const existingUsers = await db.select().from(schema.users);
    
    if (existingUsers.length === 0) {
      console.log("No users found, creating test user...");
      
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
      
      console.log("Test data created successfully.");
    } else {
      console.log("Database already contains data.");
    }
    
    console.log("Database initialization complete.");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
}