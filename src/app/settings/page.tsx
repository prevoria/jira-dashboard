'use client';

import React, { useState, useEffect } from 'react';

interface ConfigStatus {
  isConfigured: boolean;
  jiraBaseUrl?: string;
  jiraEmail?: string;
  jiraApiToken?: string;
  jiraProjectKeys?: string;
  jiraJqlExtra?: string;
  dashTimezone: string;
}

export default function Settings() {
  const [testResult, setTestResult] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [configStatus, setConfigStatus] = useState<ConfigStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConfigStatus = async () => {
      try {
        const response = await fetch('/api/config');
        const config = await response.json();
        setConfigStatus(config);
      } catch (error) {
        console.error('Failed to fetch config status:', error);
        // Set default values if API fails
        setConfigStatus({
          isConfigured: false,
          dashTimezone: 'Asia/Kolkata'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchConfigStatus();
  }, []);

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    
    try {
      const response = await fetch('/api/sync', { method: 'POST' });
      const result = await response.json();
      
      if (result.success) {
        setTestResult('Connection successful! Jira is properly configured.');
      } else {
        setTestResult(`Connection failed: ${result.message}`);
      }
    } catch (error) {
      setTestResult(`Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsTesting(false);
    }
  };

  const maskSecret = (value: string | undefined) => {
    if (!value) return 'Not set';
    return value.length > 4 ? `${value.substring(0, 4)}...` : '***';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Configure your Jira connection and dashboard settings</p>
          </div>
          
          <div className="p-6 space-y-8">
            {/* Environment Variables */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Environment Configuration</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    JIRA_BASE_URL
                  </label>
                  <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border">
                    {configStatus?.jiraBaseUrl || 'Not set'}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    JIRA_EMAIL
                  </label>
                  <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border">
                    {configStatus?.jiraEmail || 'Not set'}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    JIRA_API_TOKEN
                  </label>
                  <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border">
                    {maskSecret(configStatus?.jiraApiToken)}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    JIRA_PROJECT_KEYS
                  </label>
                  <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border">
                    {configStatus?.jiraProjectKeys || 'Not set'}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    JIRA_JQL_EXTRA
                  </label>
                  <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border">
                    {configStatus?.jiraJqlExtra || 'Not set'}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    DASH_TIMEZONE
                  </label>
                  <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border">
                    {configStatus?.dashTimezone || 'Asia/Kolkata'}
                  </div>
                </div>
              </div>
            </div>

            {/* Configuration Status */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Configuration Status</h2>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${configStatus?.isConfigured ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm font-medium">
                  {configStatus?.isConfigured ? 'Jira is configured' : 'Jira is not configured'}
                </span>
              </div>
              
              {!configStatus?.isConfigured && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                  <h3 className="text-sm font-medium text-yellow-800">Setup Required</h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    To connect to Jira, you need to set the following environment variables in your .env.local file:
                  </p>
                  <ul className="text-sm text-yellow-700 mt-2 list-disc list-inside">
                    <li>JIRA_BASE_URL - https://jirabridge.atlassian.net (e.g., https://your-domain.atlassian.net)</li>
                    <li>JIRA_EMAIL - Your Jira account email</li>
                    <li>JIRA_API_TOKEN - Your Jira API token</li>
                    <li>JIRA_PROJECT_KEYS - Comma-separated project keys (e.g., ABC,DEF)</li>
                  </ul>
                </div>
              )}
            </div>

            {/* Test Connection */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Test Connection</h2>
              <button
                onClick={handleTestConnection}
                disabled={isTesting || !configStatus?.isConfigured}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isTesting ? 'Testing...' : 'Test Jira Connection'}
              </button>
              
              {testResult && (
                <div className={`mt-4 p-4 rounded-md ${
                  testResult.includes('successful') 
                    ? 'bg-green-50 border border-green-200' 
                    : 'bg-red-50 border border-red-200'
                }`}>
                  <p className={`text-sm ${
                    testResult.includes('successful') ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {testResult}
                  </p>
                </div>
              )}
            </div>

            {/* Help Section */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Setup Help</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Getting Your Jira API Token</h3>
                  <ol className="text-sm text-gray-600 mt-1 list-decimal list-inside space-y-1">
                    <li>Go to <a href="https://id.atlassian.com/manage-profile/security/api-tokens" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-500">https://id.atlassian.com/manage-profile/security/api-tokens</a></li>
                    <li>Click &quot;Create API token&quot;</li>
                    <li>Give it a label (e.g., &quot;Jira Dashboard&quot;)</li>
                    <li>Copy the generated token and set it as JIRA_API_TOKEN</li>
                  </ol>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Finding Project Keys</h3>
                  <p className="text-sm text-gray-600">
                    Project keys are usually 2-4 letter codes like &quot;ABC&quot;, &quot;DEF&quot;, etc. You can find them in your Jira URLs or project settings.
                  </p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Story Points Field</h3>
                  <p className="text-sm text-gray-600">
                    The dashboard will automatically try common story points field IDs (customfield_10016, customfield_10021). 
                    If your Jira uses different field IDs, you may need to update the code.
                  </p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Sprint Field</h3>
                  <p className="text-sm text-gray-600">
                    Sprint information is fetched from customfield_10020. If your Jira uses a different sprint field, 
                    you may need to update the code.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
