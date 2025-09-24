'use client';

import React, { useState } from 'react';
import useSWR from 'swr';

interface ProjectStats {
  projectKey: string;
  totalIssues: number;
  issueTypeCounts: {
    epics: number;
    tasks: number;
    stories: number;
    bugs: number;
  };
  statusCounts: Record<string, number>;
  priorityCounts: Record<string, number>;
  metrics: {
    doneIssues: number;
    donePercentage: number;
    avgLeadTime: number;
    totalStoryPoints: number;
    completedStoryPoints: number;
    slaBreaches: number;
    slaBreachPercentage: number;
  };
}

interface ProjectSelectorProps {
  selectedProject: string | null;
  onProjectSelect: (project: string | null) => void;
  availableProjects: string[];
}

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function ProjectSelector({ selectedProject, onProjectSelect, availableProjects }: ProjectSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Fetch project stats when a project is selected
  const { data: projectStats, error: projectStatsError } = useSWR<ProjectStats>(
    selectedProject ? `/api/project-stats?project=${selectedProject}` : null,
    fetcher
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Project Analysis</h2>
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <span>{selectedProject || 'Select Project'}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {isOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg z-10 border border-gray-200">
              <div className="py-1">
                <button
                  onClick={() => {
                    onProjectSelect(null);
                    setIsOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  All Projects
                </button>
                {availableProjects.map((project) => (
                  <button
                    key={project}
                    onClick={() => {
                      onProjectSelect(project);
                      setIsOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {project}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedProject && projectStats && (
        <div className="space-y-6">
          {/* Issue Type Breakdown */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Issue Type Breakdown</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-600">{projectStats.issueTypeCounts.epics}</div>
                <div className="text-sm text-blue-800">Epics</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-600">{projectStats.issueTypeCounts.stories}</div>
                <div className="text-sm text-green-800">Stories</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-yellow-600">{projectStats.issueTypeCounts.tasks}</div>
                <div className="text-sm text-yellow-800">Tasks</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-red-600">{projectStats.issueTypeCounts.bugs}</div>
                <div className="text-sm text-red-800">Bugs</div>
              </div>
            </div>
          </div>

          {/* Project Metrics */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Project Metrics</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-900">{projectStats.totalIssues}</div>
                <div className="text-sm text-gray-600">Total Issues</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-600">{projectStats.metrics.donePercentage.toFixed(1)}%</div>
                <div className="text-sm text-green-800">Completion Rate</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-600">{projectStats.metrics.avgLeadTime.toFixed(1)}d</div>
                <div className="text-sm text-blue-800">Avg Lead Time</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-purple-600">{projectStats.metrics.totalStoryPoints}</div>
                <div className="text-sm text-purple-800">Total Story Points</div>
              </div>
            </div>
          </div>

          {/* Status Distribution */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Status Distribution</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {Object.entries(projectStats.statusCounts).map(([status, count]) => (
                <div key={status} className="bg-gray-50 rounded-lg p-3">
                  <div className="text-lg font-semibold text-gray-900">{count}</div>
                  <div className="text-sm text-gray-600">{status}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Priority Distribution */}
          {Object.keys(projectStats.priorityCounts).length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Priority Distribution</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {Object.entries(projectStats.priorityCounts).map(([priority, count]) => (
                  <div key={priority} className="bg-gray-50 rounded-lg p-3">
                    <div className="text-lg font-semibold text-gray-900">{count}</div>
                    <div className="text-sm text-gray-600">{priority}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {selectedProject && projectStatsError && (
        <div className="text-center py-4">
          <p className="text-red-600">Failed to load project statistics</p>
        </div>
      )}

      {!selectedProject && (
        <div className="text-center py-8">
          <p className="text-gray-500">Select a project to view detailed analysis</p>
        </div>
      )}
    </div>
  );
}
