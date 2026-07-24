import Link from 'next/link';
import { getTasks } from '../actions/tasks';
import { logout } from '../actions/auth';

function StatusBadge({ status }) {
  const colors = {
    Pending: 'bg-yellow-100 text-yellow-800',
    Running: 'bg-blue-100 text-blue-800',
    Success: 'bg-green-100 text-green-800',
    Failed: 'bg-red-100 text-red-800'
  };
  const colorClass = colors[status] || 'bg-gray-100 text-gray-800';
  return (
    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClass}`}>
      {status}
    </span>
  );
}

export default async function Dashboard() {
  const tasks = await getTasks();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Your Tasks</h1>
          <div className="space-x-4">
            <Link 
              href="/tasks/new" 
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              + New Task
            </Link>
            <form action={logout} className="inline">
              <button type="submit" className="text-gray-600 hover:text-gray-900 px-4 py-2">
                Logout
              </button>
            </form>
          </div>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {tasks.length === 0 ? (
              <li className="px-6 py-12 text-center text-gray-500">
                No tasks yet. Create one to get started!
              </li>
            ) : (
              tasks.map(task => (
                <li key={task._id}>
                  <Link href={`/tasks/${task._id}`} className="block hover:bg-gray-50 px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-blue-600 truncate">
                        {task.title}
                      </div>
                      <div className="ml-2 flex-shrink-0 flex">
                        <StatusBadge status={task.status} />
                      </div>
                    </div>
                    <div className="mt-2 sm:flex sm:justify-between">
                      <div className="sm:flex">
                        <p className="flex items-center text-sm text-gray-500">
                          Operation: {task.operation}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <p>
                          Created: {new Date(task.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
