import { Pool } from 'pg';

async function createTables() {
  try {
    console.log('Creating tables...');
    
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    
    // Create all tables
    const createTablesSQL = `
      -- Create users table
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user' NOT NULL,
        avatar VARCHAR(255),
        subscription_plan_id INTEGER,
        subscription_status VARCHAR(50) DEFAULT 'inactive',
        stripe_customer_id VARCHAR(255),
        stripe_subscription_id VARCHAR(255),
        trial_ends_at TIMESTAMP,
        usage_data JSONB,
        last_login_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create organizations table
      CREATE TABLE IF NOT EXISTS organizations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create websites table
      CREATE TABLE IF NOT EXISTS websites (
        id SERIAL PRIMARY KEY,
        url VARCHAR(255) NOT NULL,
        organization_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create pages table
      CREATE TABLE IF NOT EXISTS pages (
        id SERIAL PRIMARY KEY,
        website_id INTEGER NOT NULL,
        url VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        has_schema BOOLEAN DEFAULT FALSE NOT NULL,
        schema_types TEXT[],
        eeat_score REAL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create metrics table
      CREATE TABLE IF NOT EXISTS metrics (
        id SERIAL PRIMARY KEY,
        website_id INTEGER NOT NULL,
        date DATE NOT NULL,
        ai_visibility_score REAL NOT NULL,
        mentions_count INTEGER NOT NULL,
        semantic_coverage REAL NOT NULL,
        eeat_score REAL NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create recommendations table
      CREATE TABLE IF NOT EXISTS recommendations (
        id SERIAL PRIMARY KEY,
        website_id INTEGER NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        priority VARCHAR(50) NOT NULL,
        type VARCHAR(50) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending' NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create simulations table
      CREATE TABLE IF NOT EXISTS simulations (
        id SERIAL PRIMARY KEY,
        website_id INTEGER NOT NULL,
        query TEXT NOT NULL,
        platform VARCHAR(100) NOT NULL,
        result TEXT NOT NULL,
        included BOOLEAN DEFAULT FALSE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create subscription_plans table
      CREATE TABLE IF NOT EXISTS subscription_plans (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        price NUMERIC NOT NULL,
        interval VARCHAR(50) NOT NULL,
        features TEXT[],
        monitors INTEGER NOT NULL,
        tracked_prompts INTEGER NOT NULL,
        responses INTEGER NOT NULL,
        refresh_frequency VARCHAR(50) NOT NULL,
        ai_models INTEGER NOT NULL,
        ai_overviews BOOLEAN DEFAULT FALSE,
        overview_responses INTEGER DEFAULT 0,
        seats INTEGER NOT NULL,
        stripe_price_id VARCHAR(255),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create prompt_templates table
      CREATE TABLE IF NOT EXISTS prompt_templates (
        id SERIAL PRIMARY KEY,
        organization_id INTEGER NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        content TEXT NOT NULL,
        tags TEXT[],
        version INTEGER DEFAULT 1 NOT NULL,
        is_active BOOLEAN DEFAULT TRUE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create prompt_executions table
      CREATE TABLE IF NOT EXISTS prompt_executions (
        id SERIAL PRIMARY KEY,
        prompt_template_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        input JSONB NOT NULL,
        output JSONB,
        model VARCHAR(100) NOT NULL,
        token_count INTEGER,
        execution_time_ms INTEGER,
        cost NUMERIC(10, 6),
        success BOOLEAN DEFAULT TRUE NOT NULL,
        error_message TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create prompt_feedback table
      CREATE TABLE IF NOT EXISTS prompt_feedback (
        id SERIAL PRIMARY KEY,
        prompt_execution_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        rating INTEGER,
        comment TEXT,
        tags TEXT[],
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create prompt_experiments table
      CREATE TABLE IF NOT EXISTS prompt_experiments (
        id SERIAL PRIMARY KEY,
        organization_id INTEGER NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'active' NOT NULL,
        start_date TIMESTAMP DEFAULT NOW() NOT NULL,
        end_date TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      
      -- Create experiment_variants table
      CREATE TABLE IF NOT EXISTS experiment_variants (
        id SERIAL PRIMARY KEY,
        experiment_id INTEGER NOT NULL,
        prompt_template_id INTEGER NOT NULL,
        name VARCHAR(255) NOT NULL,
        traffic_percentage INTEGER DEFAULT 50 NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `;
    
    await pool.query(createTablesSQL);
    
    console.log('Tables created successfully.');
    
    // Seed the database with test data
    const testUserExists = await pool.query('SELECT count(*) FROM users WHERE email = $1', ['test@example.com']);
    
    if (parseInt(testUserExists.rows[0].count) === 0) {
      console.log('Creating test data...');
      
      // Create test user
      const userResult = await pool.query(
        'INSERT INTO users (name, email, password_hash, role, created_at, updated_at) VALUES ($1, $2, $3, $4, NOW(), NOW()) RETURNING id',
        ['testuser', 'test@example.com', '$2b$10$LLY3xmSaZSbSXGXdvDON4.E4pfB5eQVdHntw9vVA4E1hwY7..F8lW', 'user'] // password123
      );
      
      const userId = userResult.rows[0].id;
      
      // Create test organization
      const orgResult = await pool.query(
        'INSERT INTO organizations (name, created_at, updated_at) VALUES ($1, NOW(), NOW()) RETURNING id',
        ['Test Organization']
      );
      
      const orgId = orgResult.rows[0].id;
      
      // Create test websites
      await pool.query(
        'INSERT INTO websites (url, organization_id, created_at, updated_at) VALUES ($1, $2, NOW(), NOW())',
        ['https://techgadgets.com', orgId]
      );
      
      await pool.query(
        'INSERT INTO websites (url, organization_id, created_at, updated_at) VALUES ($1, $2, NOW(), NOW())',
        ['https://ecofriendly.org', orgId]
      );
      
      console.log('Test data created successfully.');
    } else {
      console.log('Test data already exists.');
    }
    
    await pool.end();
    
  } catch (error) {
    console.error('Error creating tables:', error);
  }
}

// Run the function
createTables()
  .then(() => {
    console.log('Database schema setup completed successfully.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error setting up database schema:', error);
    process.exit(1);
  });