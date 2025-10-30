# Recipe Generator with Supabase & Gemini AI

A modern recipe generator application that uses Google's Gemini AI to create recipes from ingredients and stores them in Supabase with user authentication.

## Features

- 🔐 **User Authentication** - Sign up, sign in, and manage your account
- 🍳 **AI Recipe Generation** - Generate recipes from ingredients using Gemini AI
- 🖼️ **Recipe Images** - AI-generated images for each recipe
- 💾 **Recipe Storage** - Save, view, and manage your recipes
- 🗑️ **Recipe Management** - Delete individual recipes or clear all
- 📱 **Responsive Design** - Beautiful UI that works on all devices

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Supabase (Database, Auth, Edge Functions)
- **AI**: Google Gemini API
- **Styling**: Tailwind CSS with glassmorphism effects

## Quick Start (Without Edge Functions)

For a quick setup without Edge Functions:

1. **Clone and install:**
   ```bash
   git clone <repository-url>
   cd recipe-generator
   npm install
   ```

2. **Run setup:**
   ```bash
   npm run setup
   ```

3. **Configure environment variables** in `.env.local`:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Set up database:**
   ```bash
   # If you have Supabase CLI installed
   supabase login
   supabase link --project-ref your-project-ref
   supabase db push
   
   # Or manually create tables in Supabase Dashboard
   ```

5. **Run the application:**
   ```bash
   npm run dev
   ```

## Full Setup with Edge Functions

For full AI-powered recipe generation:

### 1. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Copy `env.example` to `.env.local` and fill in your Supabase credentials

### 2. Set up Database

1. Install Supabase CLI: `npm install -g supabase`
2. Login to Supabase: `supabase login`
3. Link your project: `supabase link --project-ref your-project-ref`
4. Run the migration: `supabase db push`

### 3. Set up Edge Functions

1. Start Supabase locally: `npm run supabase:start`
2. Deploy the Edge Functions:
   ```bash
   npm run functions:deploy:all
   ```
3. Set environment variables for Edge Functions:
   ```bash
   supabase secrets set GEMINI_API_KEY=your_gemini_api_key
   ```

### 4. Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env.local` file

### 5. Run the Application

```bash
npm run dev
```

## Project Structure

```
src/
├── components/
│   ├── Auth.jsx              # Authentication component
│   ├── RecipeApp.jsx         # Main application component
│   ├── RecipeList.jsx        # Recipe list and management
│   ├── SetupGuide.jsx        # Setup instructions
│   └── GeminiSupabaseRecipes.jsx  # Legacy component
├── lib/
│   └── supabase.js           # Supabase client and API functions
└── App.jsx                   # Root component

supabase/
├── functions/
│   ├── generate-recipe/      # Gemini AI integration
│   └── recipes/              # Recipe CRUD operations
└── migrations/
    └── 001_create_tables.sql # Database schema
```

## API Endpoints

### Edge Functions (Full Setup)

- `POST /functions/v1/generate-recipe` - Generate recipe or image
- `GET /functions/v1/recipes/all` - Get all user recipes
- `GET /functions/v1/recipes/:id` - Get specific recipe
- `POST /functions/v1/recipes` - Save new recipe
- `PUT /functions/v1/recipes/:id` - Update recipe
- `DELETE /functions/v1/recipes/:id` - Delete specific recipe
- `DELETE /functions/v1/recipes/all` - Delete all user recipes

### Direct Supabase (Quick Setup)

The application can work directly with Supabase without Edge Functions for basic functionality.

## Usage

1. **Sign Up/In**: Create an account or sign in with existing credentials
2. **Generate Recipe**: Enter ingredients separated by commas and click "Generate Recipe"
3. **Save Recipe**: Click "Save Recipe" to store it in your collection
4. **View Recipes**: Navigate to "My Recipes" to see all saved recipes
5. **Manage Recipes**: Delete individual recipes or clear all at once

## Environment Variables

Make sure to set these environment variables:

- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `VITE_GEMINI_API_KEY`: Your Google Gemini API key

## Troubleshooting

### Common Issues

1. **"Missing Supabase environment variables"**
   - Make sure `.env.local` exists and contains the required variables
   - Restart the development server after updating environment variables

2. **"Failed to generate recipe"**
   - If using Edge Functions: Make sure Supabase is running locally (`npm run supabase:start`)
   - If not using Edge Functions: The app will use basic recipe templates

3. **"Docker not running"**
   - Install Docker Desktop and make sure it's running
   - Or use the quick setup without Edge Functions

### Development vs Production

- **Development**: Uses basic recipe templates without AI
- **Production**: Full AI-powered recipe generation with Edge Functions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your own applications!
