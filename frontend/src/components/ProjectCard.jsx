import { Link } from 'react-router-dom';

export default function ProjectCard({ project, onDelete, canDelete }) {
  const memberCount = (project.members?.length || 0) + 1;

  return (
    <div className="card flex flex-col transition hover:shadow-md">
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-slate-900">{project.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-500">
          {project.description || 'No description'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
          <span className="rounded-full bg-slate-100 px-2.5 py-1">
            {memberCount} member{memberCount !== 1 ? 's' : ''}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1">
            by {project.createdBy?.name || 'Unknown'}
          </span>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <Link to={`/projects/${project._id}`} className="btn-primary flex-1 text-center">
          View Details
        </Link>
        {canDelete && (
          <button onClick={() => onDelete(project._id)} className="btn-danger">
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
