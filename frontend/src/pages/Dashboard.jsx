import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import DashboardCard from '../components/DashboardCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await dashboardAPI.getStats();
        setStats(data.stats);
        setRecentTasks(data.recentTasks);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [showToast]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 pb-20 lg:pb-0">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Overview of your tasks and projects</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard title="Total Tasks" value={stats?.totalTasks ?? 0} icon="📋" color="primary" />
        <DashboardCard title="Completed" value={stats?.completedTasks ?? 0} icon="✅" color="green" />
        <DashboardCard title="Pending" value={stats?.pendingTasks ?? 0} icon="⏳" color="yellow" />
        <DashboardCard title="Overdue" value={stats?.overdueTasks ?? 0} icon="⚠️" color="red" />
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Recent Tasks</h2>
          <Link to="/tasks" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            View all →
          </Link>
        </div>

        {recentTasks.length === 0 ? (
          <p className="text-sm text-slate-500">No tasks yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentTasks.map((task) => {
              const overdue =
                task.status !== 'Completed' && new Date(task.dueDate) < new Date();
              return (
                <div key={task._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-slate-800">{task.title}</p>
                    <p className="text-xs text-slate-500">
                      {task.project?.title} · {task.assignedTo?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {overdue && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                        Overdue
                      </span>
                    )}
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      {task.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
