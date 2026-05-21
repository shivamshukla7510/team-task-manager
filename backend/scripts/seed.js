require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected for seeding...');

  await Task.deleteMany();
  await Project.deleteMany();
  await User.deleteMany();

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'admin123',
    role: 'admin',
  });

  const member1 = await User.create({
    name: 'John Member',
    email: 'john@demo.com',
    password: 'member123',
    role: 'member',
  });

  const member2 = await User.create({
    name: 'Jane Member',
    email: 'jane@demo.com',
    password: 'member123',
    role: 'member',
  });

  const project = await Project.create({
    title: 'Website Redesign',
    description: 'Revamp company website with modern UI',
    createdBy: admin._id,
    members: [member1._id, member2._id],
  });

  const dueSoon = new Date();
  dueSoon.setDate(dueSoon.getDate() + 7);

  const overdue = new Date();
  overdue.setDate(overdue.getDate() - 3);

  await Task.create([
    {
      title: 'Design homepage mockup',
      description: 'Create Figma designs for homepage',
      status: 'In Progress',
      priority: 'High',
      dueDate: dueSoon,
      assignedTo: member1._id,
      project: project._id,
      createdBy: admin._id,
    },
    {
      title: 'Setup React project',
      description: 'Initialize Vite + React frontend',
      status: 'Completed',
      priority: 'Medium',
      dueDate: dueSoon,
      assignedTo: member2._id,
      project: project._id,
      createdBy: admin._id,
    },
    {
      title: 'Write API documentation',
      description: 'Document all REST endpoints',
      status: 'Todo',
      priority: 'Low',
      dueDate: overdue,
      assignedTo: member1._id,
      project: project._id,
      createdBy: admin._id,
    },
  ]);

  console.log('Seed completed!');
  console.log('Demo credentials:');
  console.log('  Admin:  admin@demo.com / admin123');
  console.log('  Member: john@demo.com / member123');
  console.log('  Member: jane@demo.com / member123');

  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
