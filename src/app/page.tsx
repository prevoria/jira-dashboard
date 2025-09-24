'use client';

import React, { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useSWR from 'swr';
import { Kpi } from '@/components/Kpi';
import { ChartCard } from '@/components/ChartCard';
import { Filters } from '@/components/Filters';
import { SyncButton } from '@/components/SyncButton';
import { DataTable } from '@/components/DataTable';
import { ProjectSelector } from '@/components/ProjectSelector';

interface Issue {
  id: string;
  key: string;
  summary: string;
  projectKey: string;
  status: string;
  assignee: string | null;
  priority: string | null;
  created: string;
  resolved: string | null;
  leadTimeDays: number | null;
  cycleTimeDays: number | null;
  labels: string;
}

interface Stats {
  stats: {
    totalIssues: number;
    doneIssues: number;
    donePercentage: number;
    avgLeadTime: number;
    avgCycleTime: number;
    velocity: number;
    slaBreaches: number;
    slaBreachPercentage: number;
  };
  issuesByMonth: Array<{ month: string; created: number; resolved: number }>;
  issuesByStatus: Array<{ status: string; count: number }>;
  velocityByMonth: Array<{ month: string; velocity: number }>;
  bugsByPriority: Array<{ priority: string; count: number }>;
  leadTimeByMonth: Array<{ month: string; avgLeadTime: number }>;
}

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function Dashboard() {
  const [filters, setFilters] = useState({
    dateRange: {
      from: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      to: new Date().toISOString().split('T')[0],
    },
    projects: [] as string[],
    statuses: [] as string[],
    assignees: [] as string[],
    search: '',
  });
  
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  // Fetch stats
  const { data: statsData, error: statsError, mutate: mutateStats } = useSWR<Stats>(
    `/api/stats?from=${filters.dateRange.from}&to=${filters.dateRange.to}${selectedProject ? `&project=${selectedProject}` : ''}`,
    fetcher
  );

  // Fetch issues
  const { data: issuesData, error: issuesError, mutate: mutateIssues } = useSWR(
    `/api/issues?page=${currentPage}&pageSize=20&${new URLSearchParams({
      ...(selectedProject && { project: selectedProject }),
      ...(filters.projects.length > 0 && { project: filters.projects.join(',') }),
      ...(filters.statuses.length > 0 && { status: filters.statuses.join(',') }),
      ...(filters.assignees.length > 0 && { assignee: filters.assignees.join(',') }),
      ...(filters.search && { q: filters.search }),
      from: filters.dateRange.from,
      to: filters.dateRange.to,
    })}`,
    fetcher
  );

  const handleSync = async () => {
    try {
      const response = await fetch('/api/sync', { method: 'POST' });
      const result = await response.json();
      if (result.success) {
        mutateStats();
        mutateIssues();
      }
    } catch (error) {
      console.error('Sync failed:', error);
    }
  };

  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      dateRange: {
        from: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0],
      },
      projects: [],
      statuses: [],
      assignees: [],
      search: '',
    });
    setCurrentPage(1);
  };

  const handleIssueClick = (issue: Issue) => {
    setSelectedIssue(issue);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Fetch filter options separately to ensure they're always available
  const { data: filterOptions } = useSWR('/api/filter-options', fetcher);
  
  // Extract unique values for filter options
  const availableProjects: string[] = filterOptions?.projects || Array.from(new Set(issuesData?.issues?.map((issue: Issue) => issue.projectKey) || []));
  const availableStatuses: string[] = filterOptions?.statuses || Array.from(new Set(issuesData?.issues?.map((issue: Issue) => issue.status) || []));
  const availableAssignees: string[] = filterOptions?.assignees || Array.from(new Set(issuesData?.issues?.map((issue: Issue) => issue.assignee).filter(Boolean) || []));

  if (statsError || issuesError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Unable to load dashboard</h1>
          <p className="text-gray-600 mb-4">Please check your Jira configuration in Settings.</p>
          <p className="text-sm text-gray-500 mb-6">
            {statsError?.message || issuesError?.message}
          </p>
          <a 
            href="/settings" 
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Go to Settings
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Jira Dashboard</h1>
              <p className="text-gray-600">Last 12 Months</p>
            </div>
            <SyncButton onSync={handleSync} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Project Selector */}
        <ProjectSelector
          selectedProject={selectedProject}
          onProjectSelect={setSelectedProject}
          availableProjects={availableProjects}
        />

        {/* Filters */}
        <Filters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onReset={handleResetFilters}
          availableProjects={availableProjects}
          availableStatuses={availableStatuses}
          availableAssignees={availableAssignees}
        />

        {/* KPI Cards */}
        {statsData?.stats ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
            <Kpi
              title="Total Issues"
              value={statsData.stats.totalIssues}
            />
            <Kpi
              title="Done %"
              value={`${statsData.stats.donePercentage.toFixed(1)}%`}
              subtitle={`${statsData.stats.doneIssues} done`}
            />
            <Kpi
              title="Avg Lead Time"
              value={`${statsData.stats.avgLeadTime.toFixed(1)}d`}
            />
            <Kpi
              title="Avg Cycle Time"
              value={`${statsData.stats.avgCycleTime.toFixed(1)}d`}
            />
            <Kpi
              title="Velocity"
              value={`${statsData.stats.velocity.toFixed(0)} SP`}
              subtitle="Story Points"
            />
            <Kpi
              title="SLA Breaches"
              value={statsData.stats.slaBreaches}
              subtitle={`${statsData.stats.slaBreachPercentage.toFixed(1)}%`}
            />
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">No Data Available</h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>No Jira data found. Please sync your Jira issues or check your configuration.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Issues Created vs Resolved */}
          <ChartCard title="Issues Created vs Resolved by Month">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={statsData?.issuesByMonth || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="created" stroke="#8884d8" name="Created" />
                <Line type="monotone" dataKey="resolved" stroke="#82ca9d" name="Resolved" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Issues by Status */}
          <ChartCard title="Issues by Status">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statsData?.issuesByStatus || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Velocity by Month */}
          <ChartCard title="Velocity by Month">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statsData?.velocityByMonth || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="velocity" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Bugs by Priority */}
          <ChartCard title="Bugs by Priority">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statsData?.bugsByPriority || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="priority" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ffc658" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Data Table */}
        {issuesData && issuesData.issues && issuesData.issues.length > 0 ? (
          <DataTable
            issues={issuesData.issues}
            total={issuesData.total || 0}
            page={currentPage}
            pageSize={issuesData.pageSize || 20}
            totalPages={issuesData.totalPages || 1}
            onPageChange={handlePageChange}
            onIssueClick={handleIssueClick}
          />
        ) : (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No issues found</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by syncing your Jira issues.</p>
            </div>
          </div>
        )}
      </div>

      {/* Issue Detail Drawer */}
      {selectedIssue && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{selectedIssue.key}</h2>
                <button
                  onClick={() => setSelectedIssue(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Summary</h3>
                  <p className="text-gray-700">{selectedIssue.summary}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Project</h4>
                    <p className="text-gray-600">{selectedIssue.projectKey}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Status</h4>
                    <p className="text-gray-600">{selectedIssue.status}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Assignee</h4>
                    <p className="text-gray-600">{selectedIssue.assignee || 'Unassigned'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Priority</h4>
                    <p className="text-gray-600">{selectedIssue.priority || 'None'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Created</h4>
                    <p className="text-gray-600">{new Date(selectedIssue.created).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Resolved</h4>
                    <p className="text-gray-600">
                      {selectedIssue.resolved ? new Date(selectedIssue.resolved).toLocaleDateString() : 'Not resolved'}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Lead Time</h4>
                    <p className="text-gray-600">
                      {selectedIssue.leadTimeDays ? `${selectedIssue.leadTimeDays.toFixed(1)} days` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Cycle Time</h4>
                    <p className="text-gray-600">
                      {selectedIssue.cycleTimeDays ? `${selectedIssue.cycleTimeDays.toFixed(1)} days` : 'N/A'}
                    </p>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <a
                    href={`${process.env.NEXT_PUBLIC_JIRA_BASE_URL}/browse/${selectedIssue.key}`}
          target="_blank"
          rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                  >
                    View in Jira
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}