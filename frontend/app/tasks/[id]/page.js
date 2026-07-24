'use client';

import { use, useEffect, useRef, useState } from 'react';
import { getTaskById } from '../../actions/tasks';
import Link from 'next/link';

function StatusBadge({ status }) {
  const colors = {
    Pending: 'bg-yellow-100 text-yellow-800',
    Running: 'bg-blue-100 text-blue-800',
    Success: 'bg-green-100 text-green-800',
    Failed: 'bg-red-100 text-red-800',
  };
  const colorClass = colors[status] || 'bg-gray-100 text-gray-800';
  return (
    <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${colorClass}`}>
      {status}
    </span>
  );
}

export default function TaskDetailPage({ params }) {
  const { id } = use(params);
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    const stopPolling = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const fetchTask = async () => {
      const data = await getTaskById(id);
      if (!data) {
        setMissing(true);
        setLoading(false);
        stopPolling();
        return;
      }

      setTask(data);
      setLoading(false);

      if (data.status === 'Success' || data.status === 'Failed') {
        stopPolling();
      }
    };

    fetchTask();
    intervalRef.current = setInterval(fetchTask, 2000);

    return stopPolling;
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading task details...</div>;
  }

  if (missing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-gray-600">Task not found.</p>
        <Link href="/dashboard" className="text-blue-600 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">{task.title}</h1>
          <Link href="/dashboard" className="text-blue-600 hover:underline">
            &larr; Back to Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div>
            <p className="text-sm text-gray-500 font-medium">Status</p>
            <div className="mt-1"><StatusBadge status={task.status} /></div>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Operation</p>
            <p className="mt-1 font-medium">{task.operation}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Created At</p>
            <p className="mt-1 text-sm">{new Date(task.createdAt).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Updated At</p>
            <p className="mt-1 text-sm">{new Date(task.updatedAt).toLocaleString()}</p>
          </div>
        </div>

        <div className="mb-8">
          <p className="text-sm text-gray-500 font-medium mb-2">Input Text</p>
          <div className="bg-gray-50 p-4 rounded border text-sm whitespace-pre-wrap">
            {task.inputText}
          </div>
        </div>

        {(task.status === 'Success' || task.status === 'Failed') && (
          <div className="mb-8">
            <p className="text-sm text-gray-500 font-medium mb-2">Result</p>
            <div className={`p-4 rounded border text-sm whitespace-pre-wrap ${task.status === 'Failed' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-800 border-green-200'}`}>
              {task.result || (task.status === 'Failed' ? 'Task failed, check logs for details.' : 'No result returned.')}
            </div>
          </div>
        )}

        {task.logs && task.logs.length > 0 && (
          <div>
            <p className="text-sm text-gray-500 font-medium mb-2">Execution Logs</p>
            <div className="bg-gray-900 rounded p-4 overflow-x-auto">
              {task.logs.map((log, idx) => (
                <div key={idx} className="text-gray-300 text-xs font-mono mb-2">
                  <span className="text-blue-400">[{new Date(log.timestamp * 1000).toISOString()}]</span>{' '}
                  Op: {log.operation} | Duration: {log.duration_seconds}s
                  {log.error && <span className="text-red-400"> | ERROR: {log.error}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
