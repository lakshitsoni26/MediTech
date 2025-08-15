import React, { useState } from 'react';
import { apiService } from '../services/apiService';

const TestConnection: React.FC = () => {
  const [status, setStatus] = useState<string>('Not tested');
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    try {
      const response = await apiService.healthCheck();
      setStatus(`✅ Connected! Status: ${response.status}`);
    } catch (error) {
      setStatus(`❌ Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 max-w-md w-full">
        <h1 className="text-2xl font-bold text-white mb-6 text-center">API Connection Test</h1>
        
        <div className="space-y-4">
          <button
            onClick={testConnection}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
          >
            {loading ? 'Testing...' : 'Test Connection'}
          </button>
          
          <div className="bg-white/10 rounded-lg p-4">
            <p className="text-gray-300 text-sm mb-2">Status:</p>
            <p className="text-white font-mono text-sm">{status}</p>
          </div>
          
          <div className="text-center text-gray-400 text-sm">
            <p>Backend URL: {import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestConnection;
