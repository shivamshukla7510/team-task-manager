const isProjectMember = (project, userId) => {
  const id = userId.toString();
  if (project.createdBy.toString() === id) return true;
  return project.members.some((m) => m.toString() === id);
};

const isProjectAdmin = (project, user) => {
  if (user.role === 'admin' && project.createdBy.toString() === user._id.toString()) {
    return true;
  }
  return user.role === 'admin' && isProjectMember(project, user._id);
};

module.exports = { isProjectMember, isProjectAdmin };
