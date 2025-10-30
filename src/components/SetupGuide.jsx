import React from 'react';

const SetupGuide = () => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 dark:bg-gradient-to-br dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 px-4 py-8">
      <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-900/80 border border-white/40 dark:border-gray-800 shadow-2xl rounded-3xl p-8 max-w-2xl w-full">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-gradient-to-tr from-blue-400 via-purple-400 to-pink-400 rounded-full p-3 shadow-lg mb-4">
            <span className="text-5xl">⚙️</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100 text-center drop-shadow mb-2 tracking-tight">
            Setup Required
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-center text-lg">
            Please configure your environment variables to get started
          </p>
        </div>

        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center gap-2">
              <span>📋</span>
              Quick Setup Steps
            </h3>
            <ol className="list-decimal list-inside space-y-2 text-blue-700">
              <li>Create a <strong>.env.local</strong> file in the project root</li>
              <li>Add your Supabase and Gemini API credentials</li>
              <li>Restart the development server</li>
            </ol>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <span>🔑</span>
              Required Environment Variables
            </h3>
            <div className="space-y-3">
              <div>
                <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                  VITE_SUPABASE_URL
                </code>
                <p className="text-sm text-gray-600 mt-1">
                  Your Supabase project URL (found in Project Settings → API)
                </p>
              </div>
              <div>
                <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                  VITE_SUPABASE_ANON_KEY
                </code>
                <p className="text-sm text-gray-600 mt-1">
                  Your Supabase anonymous key (found in Project Settings → API)
                </p>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <code className="bg-yellow-100 px-2 py-1 rounded text-sm font-mono">
                  VITE_GEMINI_API_KEY
                </code>
                <p className="text-sm text-yellow-700 mt-1 font-semibold">
                  ⚠️ REQUIRED for AI recipe generation! Get from <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Google AI Studio</a>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center gap-2">
              <span>📝</span>
              Example .env.local File
            </h3>
            <pre className="bg-green-100 p-4 rounded-lg text-sm font-mono text-green-800 overflow-x-auto">
{`# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Gemini API Key (REQUIRED for AI recipes)
VITE_GEMINI_API_KEY=your-gemini-api-key-here`}
            </pre>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-purple-800 mb-3 flex items-center gap-2">
              <span>🤖</span>
              AI Recipe Generation
            </h3>
            <div className="space-y-2 text-purple-700">
              <p>✅ The app now uses Google Gemini AI directly in the frontend</p>
              <p>✅ No need for Edge Functions or Docker setup</p>
              <p>✅ Just add your Gemini API key and start generating recipes!</p>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-yellow-800 mb-3 flex items-center gap-2">
              <span>🚀</span>
              Next Steps After Setup
            </h3>
            <div className="space-y-2 text-yellow-700">
              <p>1. Run <code className="bg-yellow-100 px-2 py-1 rounded text-sm">npm run setup</code></p>
              <p>2. Add your Gemini API key to <code className="bg-yellow-100 px-2 py-1 rounded text-sm">.env.local</code></p>
              <p>3. Run <code className="bg-yellow-100 px-2 py-1 rounded text-sm">npm run dev</code></p>
              <p>4. Start generating AI-powered recipes!</p>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rounded-xl font-bold shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200"
            >
              Reload After Setup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetupGuide; 