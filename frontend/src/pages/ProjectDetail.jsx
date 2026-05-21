import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectAPI, taskAPI, authAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const { isAdmin, user } = useAuth();
  const { showToast } = useToast();

  const fetchData = async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        projectAPI.getById(id),
        taskAPI.getAll({ project: id }),
      ]);
      setProject(projectRes.data.project);
      setTasks(tasksRes.data.tasks);

      const team = [
        projectRes.data.project.createdBy,
        ...(projectRes.data.project.members || []),
      ];
      setUsers(team);

      if (isAdmin) {
        const usersRes = await authAPI.getUsers();
        setAllUsers(usersRes.data.users);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddMember = async (userId) => {
    try {
      await projectAPI.addMember(id, userId);
      showToast('Member added');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await projectAPI.removeMember(id, userId);
      showToast('Member removed');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateTask = async (form) => {
    try {
      if (editingTask) {
        await taskAPI.update(editingTask._id, form);
        showToast('Task updated');
      } else {
        await taskAPI.create({ ...form, project: id });
        showToast('Task created');
      }
      setTaskModalOpen(false);
      setEditingTask(null);
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleTaskUpdate = async (taskOrId, data) => {
    if (data === 'modal') {
      setEditingTask(taskOrId);
      setTaskModalOpen(true);
      return;
    }
    try {
      await taskAPI.update(taskOrId, data);
      showToast('Task updated');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(taskId);
      showToast('Task deleted');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!project) return <p>Project not found</p>;

  const availableMembers = allUsers.filter(
    (u) =>
      u._id !== project.createdBy?._id &&
      !project.members?.some((m) => m._id === u._id)
  );

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <Link to="/projects" className="text-sm text-primary-600 hover:text-primary-700">
        ← Back to Projects
      </Link>

      <div className="card">
        <h1 className="text-2xl font-bold text-slate-900">{project.title}</h1>
        <p className="mt-2 text-slate-500">{project.description || 'No description'}</p>
        <p className="mt-2 text-sm text-slate-500">
          Created by {project.createdBy?.name}
        </p>
      </div>

      <div className="card">
        <h2 className="mb-4 text-lg font-semibold">Team Members</h2>
        <ul className="space-y-2">
          <li className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
            <span>{project.createdBy?.name} (Owner)</span>
          </li>
          {project.members?.map((m) => (
            <li
              key={m._id}
              className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
            >
              <span>
                {m.name} <span className="text-slate-400">({m.role})</span>
              </span>
              {isAdmin && (
                <button
                  onClick={() => handleRemoveMember(m._id)}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>

        {isAdmin && availableMembers.length > 0 && (
          <div className="mt-4">
            <select
              className="input-field"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleAddMember(e.target.value);
                  e.target.value = '';
                }
              }}
            >
              <option value="">+ Add member...</option>
              {availableMembers.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Tasks</h2>
          {isAdmin && (
            <button
              onClick={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              className="btn-primary"
            >
              + Add Task
            </button>
          )}
        </div>

        {tasks.length === 0 ? (
          <div className="card text-center py-8 text-slate-500">No tasks in this project.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={handleTaskUpdate}
                onDelete={handleDeleteTask}
                canEdit={isAdmin}
                canDelete={isAdmin}
                canUpdateStatus={
                  !isAdmin && task.assignedTo?._id === user?._id
                }
              />
            ))}
          </div>
        )}
      </div>

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleCreateTask}
        task={editingTask}
        projects={[project]}
        members={users}
      />
    </div>
  );
}
