const statusColors = {
  Todo: 'bg-slate-100 text-slate-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Completed: 'bg-emerald-100 text-emerald-700',
};

const priorityColors = {
  Low: 'text-slate-500',
  Medium: 'text-amber-600',
  High: 'text-red-600',
};

export default function TaskCard({ task, onEdit, onDelete, canEdit, canDelete, canUpdateStatus }) {
  const isOverdue =
    task.status !== 'Completed' && new Date(task.dueDate) < new Date();

  return (
    <div className={`card ${isOverdue ? 'border-red-200 bg-red-50/30' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900">{task.title}</h3>
        {isOverdue && (
          <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
            Overdue
          </span>
        )}
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-slate-500">
        {task.description || 'No description'}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[task.status]}`}>
          {task.status}
        </span>
        <span className={`text-xs font-medium ${priorityColors[task.priority]}`}>
          {task.priority} priority
        </span>
      </div>

      <div className="mt-3 space-y-1 text-xs text-slate-500">
        <p>Project: {task.project?.title || '—'}</p>
        <p>Assigned: {task.assignedTo?.name || '—'}</p>
        <p>Due: {new Date(task.dueDate).toLocaleDateString()}</p>
      </div>

      {(canEdit || canDelete || canUpdateStatus) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {canUpdateStatus && (
            <select
              value={task.status}
              onChange={(e) => onEdit(task._id, { status: e.target.value })}
              className="input-field text-xs"
            >
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          )}
          {canEdit && (
            <button onClick={() => onEdit(task, 'modal')} className="btn-secondary text-xs">
              Edit
            </button>
          )}
          {canDelete && (
            <button onClick={() => onDelete(task._id)} className="btn-danger text-xs">
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
