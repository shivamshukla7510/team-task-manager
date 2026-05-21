import { useEffect, useState } from 'react';
import { taskAPI, projectAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: '', project: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const { isAdmin, user } = useAuth();
  const { showToast } = useToast();

  const fetchTasks = async () => {
    try {
      const params = {};
      if (filter.status) params.status = filter.status;
      if (filter.project) params.project = filter.project;

      const { data } = await taskAPI.getAll(params);
      setTasks(data.tasks);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    projectAPI.getAll().then(({ data }) => setProjects(data.projects)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchTasks();
  }, [filter]);

  useEffect(() => {
    if (projects.length) {
      const allMembers = projects.flatMap((p) => [
        p.createdBy,
        ...(p.members || []),
      ]);
      const unique = allMembers.filter(
        (m, i, arr) => m && arr.findIndex((x) => x?._id === m._id) === i
      );
      setTeamMembers(unique);
    }
  }, [projects]);

  const handleSubmit = async (form) => {
    try {
      if (editingTask) {
        await taskAPI.update(editingTask._id, form);
        showToast('Task updated');
      } else {
        await taskAPI.create(form);
        showToast('Task created');
      }
      setModalOpen(false);
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdate = async (taskOrId, data) => {
    if (data === 'modal') {
      setEditingTask(taskOrId);
      setModalOpen(true);
      return;
    }
    try {
      await taskAPI.update(taskOrId, data);
      showToast('Task updated');
      fetchTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(id);
      showToast('Task deleted');
      fetchTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="text-slate-500">Track and manage all tasks</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            + New Task
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          className="input-field w-auto"
          value={filter.status}
          onChange={(e) => setFilter({ ...filter, status: e.target.value })}
        >
          <option value="">All statuses</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
        <select
          className="input-field w-auto"
          value={filter.project}
          onChange={(e) => setFilter({ ...filter, project: e.target.value })}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {tasks.length === 0 ? (
        <div className="card text-center py-12 text-slate-500">No tasks found.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={handleUpdate}
              onDelete={handleDelete}
              canEdit={isAdmin}
              canDelete={isAdmin}
              canUpdateStatus={!isAdmin && task.assignedTo?._id === user?._id}
            />
          ))}
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmit}
        task={editingTask}
        projects={projects}
        members={teamMembers}
      />
    </div>
  );
}
