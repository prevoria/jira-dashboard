import React from 'react';

interface FiltersProps {
  filters: {
    dateRange: { from: string; to: string };
    projects: string[];
    statuses: string[];
    assignees: string[];
    search: string;
  };
  onFiltersChange: (filters: FiltersProps['filters']) => void;
  onReset: () => void;
  availableProjects: string[];
  availableStatuses: string[];
  availableAssignees: string[];
}

export function Filters({
  filters,
  onFiltersChange,
  onReset,
  availableProjects,
  availableStatuses,
  availableAssignees,
}: FiltersProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date Range
          </label>
          <div className="flex gap-2">
            <input
              type="date"
              value={filters.dateRange.from}
              onChange={(e) => onFiltersChange({
                ...filters,
                dateRange: { ...filters.dateRange, from: e.target.value }
              })}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
            <input
              type="date"
              value={filters.dateRange.to}
              onChange={(e) => onFiltersChange({
                ...filters,
                dateRange: { ...filters.dateRange, to: e.target.value }
              })}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>
        </div>

        {/* Projects */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Projects
          </label>
          <select
            multiple
            value={filters.projects}
            onChange={(e) => {
              const values = Array.from(e.target.selectedOptions, option => option.value);
              onFiltersChange({ ...filters, projects: values });
            }}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            {availableProjects.map(project => (
              <option key={project} value={project}>{project}</option>
            ))}
          </select>
        </div>

        {/* Statuses */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Statuses
          </label>
          <select
            multiple
            value={filters.statuses}
            onChange={(e) => {
              const values = Array.from(e.target.selectedOptions, option => option.value);
              onFiltersChange({ ...filters, statuses: values });
            }}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            {availableStatuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {/* Assignees */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assignees
          </label>
          <select
            multiple
            value={filters.assignees}
            onChange={(e) => {
              const values = Array.from(e.target.selectedOptions, option => option.value);
              onFiltersChange({ ...filters, assignees: values });
            }}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            {availableAssignees.map(assignee => (
              <option key={assignee} value={assignee}>{assignee}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Search */}
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search
        </label>
        <input
          type="text"
          placeholder="Search issues..."
          value={filters.search}
          onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>

      {/* Reset Button */}
      <div className="mt-4 flex justify-end">
        <button
          onClick={onReset}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
}
