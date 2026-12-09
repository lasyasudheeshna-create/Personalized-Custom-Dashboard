import React, { useState } from 'react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { Settings, Server, Globe, Shield, Terminal, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import buildingService from '../services/buildingService';

export function SettingsPage({ preferences, onResetPreferences, backendConnected }) {
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await buildingService.checkHealth();
      setTestResult({
        success: true,
        message: 'FastAPI communication healthy via Axios REST client',
        data: res,
      });
    } catch (err) {
      setTestResult({
        success: false,
        message: err?.message || 'Failed to reach FastAPI backend on http://localhost:8000',
        error: err,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-lg font-bold text-white">System & Communication Settings</h2>
        <p className="text-xs text-slate-400">
          Architecture overview, CORS setup, and REST API connection verification
        </p>
      </div>

      {/* Backend Communication Test */}
      <Card
        title="FastAPI REST API Status"
        subtitle="Axios to FastAPI (http://localhost:8000/api)"
        icon={Server}
        badge={
          backendConnected ? (
            <Badge variant="success" size="xs">Connected</Badge>
          ) : (
            <Badge variant="danger" size="xs">Disconnected</Badge>
          )
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-300">
            Click below to perform an on-demand Axios probe to the FastAPI health endpoint (<code className="bg-slate-950 px-1.5 py-0.5 rounded text-blue-400">/api/health</code>).
          </p>

          <button
            onClick={testConnection}
            disabled={testing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
            <span>Test API Connectivity</span>
          </button>

          {testResult && (
            <div
              className={`p-4 rounded-xl border text-xs ${
                testResult.success
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span>{testResult.message}</span>
              </div>
              {testResult.data && (
                <pre className="mt-2 p-2 rounded bg-slate-950/80 text-[11px] text-slate-300 overflow-x-auto font-mono">
                  {JSON.stringify(testResult.data, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* CORS Configuration Info */}
      <Card
        title="CORS & Origin Configuration"
        subtitle="Cross-Origin Resource Sharing policy between React and FastAPI"
        icon={Shield}
      >
        <div className="space-y-3 text-xs text-slate-300">
          <p>
            The FastAPI backend uses <code className="text-blue-400">CORSMiddleware</code> to allow cross-origin requests from the React frontend running on port 5173.
          </p>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-400 space-y-1">
            <div><span className="text-indigo-400">Frontend Origin:</span> http://localhost:5173, http://127.0.0.1:5173</div>
            <div><span className="text-indigo-400">Backend Base URL:</span> http://localhost:8000/api</div>
            <div><span className="text-indigo-400">Allowed Methods:</span> GET, POST, PUT, DELETE, OPTIONS</div>
            <div><span className="text-indigo-400">Allowed Headers:</span> Content-Type, Authorization, *</div>
          </div>
        </div>
      </Card>

      {/* Available REST Endpoints */}
      <Card
        title="REST API Endpoints"
        subtitle="FastAPI routes exposed to the customized dashboard"
        icon={Globe}
      >
        <div className="space-y-2 text-xs">
          {[
            { method: 'GET', path: '/api/health', desc: 'Backend health check & version' },
            { method: 'GET', path: '/api/building/summary', desc: 'Overall building metrics (power, temp, occupancy, IAQ)' },
            { method: 'GET', path: '/api/building/floors', desc: 'List of building floors' },
            { method: 'GET', path: '/api/building/floors/{id}', desc: 'Floor 2D layout coordinates & zone telemetry' },
            { method: 'POST', path: '/api/building/zones/{id}/control', desc: 'Control actuator devices (HVAC, Lighting, Ventilation)' },
            { method: 'GET', path: '/api/preferences', desc: 'Fetch user personalized dashboard layout & pinned metrics' },
            { method: 'PUT', path: '/api/preferences', desc: 'Save personalized dashboard settings' },
          ].map((ep, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80"
            >
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  ep.method === 'GET' ? 'bg-blue-500/10 text-blue-400' : 'bg-emerald-500/10 text-emerald-400'
                }`}>
                  {ep.method}
                </span>
                <code className="text-slate-200 font-mono">{ep.path}</code>
              </div>
              <span className="text-slate-400">{ep.desc}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Preferences Management */}
      <Card
        title="Personalization Storage"
        subtitle="Reset or inspect stored user preferences"
        icon={Settings}
      >
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-400">
            Reverts all pinned widgets, favorite zones, and temperature units to default settings.
          </p>
          <button
            onClick={onResetPreferences}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            Reset Preferences
          </button>
        </div>
      </Card>
    </div>
  );
}

export default SettingsPage;
