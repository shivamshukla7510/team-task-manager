import { useState } from 'react';

export default function ProjectModal({ isOpen, onClose, onSubmit, users = [] }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    memberIds: [],
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
    setForm({ title: '', description: '', memberIds: [] });
  };

  const toggleMember = (id) => {
    setForm((prev) => ({
      ...prev,
      memberIds: prev.memberIds.includes(id)
        ? prev.memberIds.filter((m) => m !== id)
        : [...prev.memberIds, id],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">Create Project</h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
            <input
              className="input-field"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              className="input-field"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {users.length > 0 && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Team Members</label>
              <div className="max-h-32 space-y-2 overflow-y-auto">
                {users.map((u) => (
                  <label key={u._id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.memberIds.includes(u._id)}
                      onChange={() => toggleMember(u._id)}
                    />
                    {u.name} ({u.email})
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
