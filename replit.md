# Geopt - AI-Native GEO Optimization Platform

## Project Overview
Geopt is the world's first AI-native Generative Engine Optimization (GEO) platform that combines content optimization with advanced AI system calibration. Beyond traditional GEO analysis, Geopt provides comprehensive LLM interaction logging, prompt engineering, semantic caching, and AI performance optimization - creating a closed-loop feedback engine to influence, test, and improve AI visibility systematically.

### Core Platform Features
- **AI Visibility Heatmap**: Mathematical segment-level analysis with 7-score framework (V_i, E_i, S_i, Q_i, F_i, A_i, T_i)
- **Multi-LLM Simulation**: Real-time testing across ChatGPT, Google SGE, Bing Chat, and Perplexity
- **Comprehensive GEO Analysis**: E-E-A-T scoring, schema validation, and query intent matching
- **Research-Backed Optimization**: Content freshness decay modeling and authority signal analysis

### Next-Generation AI Intelligence Layer
- **LLM Execution Tracing**: Log all AI interactions with inputs, outputs, metadata, and performance metrics
- **Semantic Caching**: Reduce API costs through embedding-based similarity matching (>0.97 cosine threshold)
- **Prompt Engineering Suite**: Template versioning, A/B testing, and regression detection
- **AI Performance Analytics**: Track prompt effectiveness, model drift, and optimization opportunities

### Technology Stack
- **Frontend**: React.js with TypeScript, Vite, TailwindCSS
- **Backend**: Node.js with Express, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Passport.js with session-based auth
- **Payment Processing**: Stripe integration
- **AI Integration**: OpenAI API for content analysis

## Recent Changes
*Last updated: January 7, 2025*

### ✅ Complete Database-Backed Analysis Platform (Jan 7, 2025)
- **Implemented Full Persistence Layer**: Converted all analysis engines from mock data to real database-backed results with proper storage infrastructure (6 new tables, complete API endpoints)
- **Enhanced Unified Analysis Engine**: Added intelligent caching (1-hour), automatic website creation, real OpenAI E-E-A-T analysis, actual schema detection, and LLMs.txt analysis with comprehensive database storage
- **Converted Dashboard Metrics**: Dashboard now pulls real analysis results from database, calculates metrics from actual unified analysis data with proper fallback handling for mixed data sources
- **Updated Competitive Analytics**: Replaced all mock data with real competitive analysis processing from database, including dynamic insights generation, platform breakdowns, and competitor performance tracking
- **Converted GEO Audit System**: Replaced mock LLMsTxtAnalyzer with unified analysis engine, ensuring all audit results are database-backed with real llms.txt content analysis, schema detection, and optimization recommendations
- **Added Complete API Infrastructure**: Created analysis-results endpoints, metric trends API, and proper storage methods for historical analysis tracking and trend visualization
- **Achieved 100% Real-Data Platform**: Every analysis endpoint now creates website entries, stores detailed results, generates metric snapshots, and enables historical trend analysis with zero mock data dependencies
- **Fixed Hardcoded Website IDs**: Resolved issue where new websites were always assigned organizationId 1, now uses dynamic organization assignment ensuring proper multi-tenant website creation

### ✅ Modern GEO Implementation - LLMs.txt & AI-First Optimization (Jan 7, 2025)
- **Created LLMs.txt Analyzer Engine**: Comprehensive detection and analysis of llms.txt files with quality scoring, structure validation, and AI optimization recommendations
- **Built GEO Audit Dashboard**: Interactive audit tool analyzing llms.txt presence, structured data coverage, robots.txt friendliness, and sitemap indexability with real-time scoring
- **Implemented AI Visibility Scoring**: Composite scoring algorithm combining llms.txt quality (30%), structured data coverage (25%), robots.txt friendliness (20%), sitemap presence (15%), and optimization factors (10%)
- **Added Modern GEO Features**: Based on latest LLM indexing standards including token optimization, readability scoring, and AI-specific content analysis
- **Enhanced Competitive Analytics**: Fixed syntax errors and successfully integrated competitive analysis tab into prompt monitoring interface

### ✅ Complete Actionable GEO Interface (Jan 7, 2025)
- **Enhanced Actionable Issues Interface**: Implemented clickable issues with hover explanations, contextual icons, and "Fix This" buttons that open AI-powered LLMs.txt generator
- **Comprehensive Scoring Breakdown**: Added tree-like scoring visualization (├── Title Present: ✅) with interactive checklist, badges for quick wins/losses, and color-coded status indicators
- **Historical Tracking System**: Built trend analysis showing last scan vs current, improvement/decline indicators, score change tracking, and retention-focused sticky features
- **AI-Powered Suggestions**: Integrated OpenAI API for dynamic content improvement recommendations with numbered action items and specific implementation guidance
- **Complete UX Polish**: Added export options (PDF, CSV, report links), interactive tooltips, progress indicators, and enhanced action buttons for optimal user experience

### ✅ Major Platform Consolidation - Unified Analysis Hub (Jan 7, 2025)
- **Created Unified Analysis Hub**: Merged 7 separate analysis pages (AI Visibility, E-E-A-T, Schema, GEO, Heatmap, Evaluation) into single comprehensive interface with tabbed analysis sections
- **Unified Mathematical Framework**: Combined 4 different scoring systems into one comprehensive analysis engine with weighted component scoring (AI Visibility 25%, E-E-A-T 25%, Schema 20%, GEO 20%, Heatmap 10%)
- **Streamlined Navigation**: Reorganized sidebar to prioritize Unified Analysis Hub, GEO Audit, Competitive Analysis, and Prompt Monitoring as core tools, moving legacy tools to background
- **Enhanced User Experience**: Eliminated feature overlap confusion with single entry point for comprehensive website analysis, maintaining all functionality while dramatically simplifying user journey
- **Real OpenAI Integration**: Implemented OpenAI GPT-4o analysis for E-E-A-T, Schema, and GEO components with JSON response formatting and comprehensive recommendations engine

### ✅ Latest UX & Analytics Fixes (Jan 6, 2025)
- **Fixed Reports Page Logo**: Added missing Header component to reports page for consistent navigation and logo display
- **Enhanced Prompt Monitoring UX**: Added comprehensive Analytics tab with real metrics, platform performance comparison, cost analysis, and quality tracking
- **Created Comprehensive Documentation**: Added detailed PROMPT_MONITORING_EXPLAINED.md explaining the complete system architecture, use cases, and business value
- **Improved User Experience**: Added wizard-style setup flows, formula tooltips for mathematical explanations, and research-backed information panels throughout the platform

### ✅ Completed Features
- **Complete Mathematical Heatmap Framework** (Jan 6, 2025): Implemented comprehensive segment-level scoring system with all 7 required mathematical models: AI Visibility (V_i), E-E-A-T (E_i), Schema Alignment (S_i), Query Intent Match (Q_i), Freshness (F_i), Authority Signal (A_i), and Format Signal (T_i). Includes weighted composite scoring, heatmap visualization, competitive analysis, and segment-level recommendations with precise mathematical foundations
- **Query Intent Matching Engine** (Jan 6, 2025): Built Q_i score calculation using OpenAI embeddings for cosine similarity analysis between content segments and AI query patterns, including semantic similarity, intent alignment, keyword density, and topic relevance scoring
- **Enhanced Schema Alignment Analyzer** (Jan 6, 2025): Implemented S_i mathematical scoring with coverage × validity × completeness formula, detecting JSON-LD, microdata, and RDFa schemas with AI-optimization focus and comprehensive recommendations
- **Format Signal Analyzer** (Jan 6, 2025): Created T_i scoring system for AI-preferred content formats (FAQ, lists, tables, steps) with readability analysis, heading hierarchy validation, and multimedia optimization assessment
- **Segment-Level Mathematical Framework** (Jan 6, 2025): Core heatmap engine combining all 7 scores with configurable weight vectors, saliency calculations, heatmap color mapping, and competitive differential analysis using precise mathematical models
- **Research-Based Evaluation Framework** (Jan 6, 2025): Comprehensive quantitative and qualitative metrics system implementing self-testing approach with content freshness decay modeling, RAGAS scoring, and continuous monitoring capabilities
- **Collapsible Sidebar Navigation** (Jan 6, 2025): Implemented space-efficient collapsible sidebar component with smooth animations, integrated across key analysis pages (AI Visibility Analysis, GEO Analysis) for improved dashboard space utilization and better user experience
- **Advanced AI Visibility Metrics Platform** (Jan 6, 2025): Implemented comprehensive quantitative and qualitative evaluation framework based on latest research, including AI citation tracking, accuracy analysis, entity recognition, user satisfaction metrics, content freshness tracking, trust & safety evaluation, and human evaluation systems with RAGAS scoring
- **Mathematical Modeling for GEO** (Jan 6, 2025): Enhanced platform with sophisticated predictive capabilities including relevance decay functions (R(t) = R₀ · e^(-λt)), Markov chain visibility state modeling, network centrality analysis, and LLM retrieval probability calculations
- **Research-Backed Optimization** (Jan 6, 2025): Integrated cutting-edge AI visibility research with automated scoring systems, comprehensive dashboard with visual metrics, citation tracking across AI platforms, and actionable recommendations with timeframe estimates
- **Google OAuth Integration** (Jan 3, 2025): Added one-click signup/login with Google OAuth for streamlined user onboarding, enhanced /auth page with Google Sign In buttons while preserving landing page
- **Stripe Payment System** (Jan 3, 2025): Implemented full subscription management with Stripe integration, created subscription plans database with Solo ($89), Startup ($199), and Business ($499) tiers, added payment processing with webhook handling
- **Authentication & Monetization Platform** (Jan 3, 2025): Complete user conversion pipeline from landing page → Google OAuth signup → subscription selection → payment processing
- **Fixed OpenAI o3 API Issues** (Jan 3, 2025): Resolved temperature parameter conflicts and max_completion_tokens requirements for o3 model, ensuring stable advanced reasoning capabilities
- **OpenAI o3 Integration** (Jan 3, 2025): Added OpenAI's most powerful reasoning model (o3) for advanced AI simulation analysis with multi-step reasoning, enhanced GEO analysis with complex factor assessment, and dedicated UI for o3-powered insights
- **Full MVP Status Achieved** (Jan 3, 2025): Completed transformation from mock platform to fully functional MVP with real AI integrations across all major features
- **Real GEO Analysis Engine** (Jan 3, 2025): Implemented comprehensive GEO analysis using OpenAI o3 to analyze actual website content, providing real scoring, recommendations, and optimization strategies based on current GEO research
- **Real AI Model Integrations** (Jan 3, 2025): Working OpenAI GPT-4o, Google SGE, Bing Chat, and Perplexity AI simulations with detailed analysis including confidence scores, reasoning, suggested responses, and optimization recommendations
- **Fixed Prompt Monitoring System** (Jan 3, 2025): Resolved template creation/editing functionality, fixed JSON parsing errors in prompt execution, added comprehensive template management with real API integration
- **Enhanced AI Simulator** (Jan 3, 2025): Upgraded from mock responses to real AI analysis with platform-specific simulation engines, detailed confidence scoring, and actionable improvement suggestions
- **Major GEO Research Integration** (Jan 3, 2025): Added comprehensive GEO Analysis page with research-backed optimization strategies, updated recommendation system with GEO-specific techniques, enhanced E-E-A-T analysis with AI visibility context
- **Fixed metric display inconsistencies** (Jan 3, 2025): Implemented helper functions to handle both snake_case and camelCase API responses across dashboard, website tables, and detail pages
- **Enhanced website detail page** (Jan 2, 2025): Added comprehensive metric cards, charts, and tabbed interface
- **Implemented prompt monitoring** (Dec 2024): Full API integration for re-running prompts and submitting feedback
- **Added user authentication** (Dec 2024): Complete auth system with subscription tiers
- **Website indexing functionality** (Dec 2024): Robust crawler with URL normalization
- **Custom branding** (Dec 2024): GeoptLogo component with light/dark variants

### 🎯 Strategic Roadmap
**Phase 1 - LLM Intelligence Foundation**
- Implement comprehensive prompt execution tracking system
- Add semantic caching with embedding-based similarity 
- Create prompt template versioning and management
- Build AI performance regression detection

**Phase 2 - Advanced Optimization Engine**
- Deploy A/B testing framework for prompts
- Implement customer-facing content optimization tools
- Add cross-platform AI visibility comparison
- Create semantic scoring for content variants

**Phase 3 - Platform Expansion**
- Launch prompt marketplace for effective templates
- Enterprise features with RBAC and audit trails
- White-label API products for AI visibility analytics
- LLMOps infrastructure for AI teams

## User Preferences
- **Communication Style**: Professional, concise, action-oriented
- **Code Style**: TypeScript with comprehensive error handling
- **Testing Approach**: Real data integration over mock data
- **Architecture**: Database-first with proper ORM relationships

## Project Architecture

### Database Schema
- **Users**: Authentication and subscription management
- **Organizations**: Multi-tenant support
- **Websites**: Website tracking and metrics
- **Pages**: Individual page analysis
- **Metrics**: Performance tracking over time
- **Recommendations**: AI-generated optimization suggestions
- **Simulations**: AI response testing
- **Prompt Templates & Executions**: Monitoring system
- **Experiments**: A/B testing for optimizations

### API Structure
- RESTful API with Express.js
- Session-based authentication
- Real-time data integration
- Comprehensive error handling

### Frontend Components
- Dashboard with metric visualization
- Website management interface
- Analysis tools (Schema, E-E-A-T, Competitive)
- Prompt monitoring system
- Subscription management

## Subscription Tiers
- **Solo**: $89/month - 2 monitors, 50 tracked prompts
- **Startup**: $199/month - 5 monitors, 150 tracked prompts  
- **Business**: $499/month - 15 monitors, 350 tracked prompts

## Development Notes
- Using DatabaseStorage for persistent data
- Comprehensive helper functions for API response normalization
- Real-time metrics with chart visualizations
- Robust error handling throughout application
- Test credentials: username: `testuser`, password: `password123`

## GEO Research Integration
*Added: January 3, 2025*

Based on the latest research on Generative Engine Optimization, our platform should focus on:

### Key GEO Techniques to Implement
1. **LLM-Friendly Content Analysis**
   - Q&A format detection and scoring
   - Direct answer identification in content
   - Natural keyword usage analysis
   - Content clarity and fluency scoring

2. **Authority & Trust Metrics**
   - Cross-web mention tracking
   - Backlink quality assessment
   - Brand mention analysis (linked and unlinked)
   - Third-party citation tracking

3. **Content Optimization Recommendations**
   - FAQ section suggestions
   - Statistical data integration prompts
   - Expert quote incorporation guidance
   - Comparative content opportunities

### Platform Enhancement Opportunities
- **Content Structure Analysis**: Evaluate how well content matches Q&A patterns
- **Authority Footprint Tracking**: Monitor brand mentions across authoritative sites
- **Citation Optimization**: Suggest ways to make content more quotable by AI
- **Query Intent Mapping**: Analyze content against informational, navigational, and transactional intents