import React, { useState } from 'react';
import { clsx } from 'clsx';

interface SyncButtonProps {
  onSync: () => Promise<void>;
  lastSync?: Date;
  className?: string;
}

export function SyncButton({ onSync, lastSync, className }: SyncButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSync = async () => {
    setIsLoading(true);
    setMessage(null);
    
    try {
      await onSync();
      setMessage('Sync completed successfully');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sync failed');
    } finally {
      setIsLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  return (
    <div className={clsx('flex items-center gap-4', className)}>
      <button
        onClick={handleSync}
        disabled={isLoading}
        className={clsx(
          'px-4 py-2 rounded-md font-medium transition-colors',
          isLoading
            ? 'bg-gray-400 text-white cursor-not-allowed'
            : 'bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
        )}
      >
        {isLoading ? 'Syncing...' : 'Sync'}
      </button>
      
      {lastSync && (
        <span className="text-sm text-gray-500">
          Last sync: {lastSync.toLocaleString()}
        </span>
      )}
      
      {message && (
        <div className={clsx(
          'text-sm px-3 py-1 rounded',
          message.includes('success') 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        )}>
          {message}
        </div>
      )}
    </div>
  );
}
