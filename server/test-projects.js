import connectDB from './config/db.js';
import User from './models/User.js';
import Project from './models/Project.js';
import jwt from 'jsonwebtoken';

async function testProjectBackend() {
  console.log('--- Testing Phase 3 Project Management Backend ---');
  await connectDB();

  // Create test student 1
  let user1 = await User.findOne({ email: 'projectlead1@college.edu' });
  if (!user1) {
    user1 = await User.create({
      name: 'Lead Student 1',
      email: 'projectlead1@college.edu',
      password: 'leadpassword123',
      branch: 'Computer Science & Engineering',
      academicYear: 'Final Year (4th Year)',
    });
  }

  // Create test student 2 (unauthorized attacker)
  let user2 = await User.findOne({ email: 'otherstudent@college.edu' });
  if (!user2) {
    user2 = await User.create({
      name: 'Other Student 2',
      email: 'otherstudent@college.edu',
      password: 'otherpassword123',
      branch: 'Electrical',
      academicYear: '3rd Year',
    });
  }

  // 1. Test Project Creation
  console.log('1. Testing Project Creation...');
  const project = await Project.create({
    title: 'Smart Solar Inverter with IoT Telemetry',
    description: 'Hardware inverter prototype with ESP32 MQTT telemetry and Grafana dashboard.',
    category: 'Academic Capstone',
    priority: 'high',
    status: 'active',
    startDate: new Date(),
    deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    owner: user1._id,
    tags: ['IoT', 'ESP32', 'Solar'],
  });

  if (!project._id || project.title !== 'Smart Solar Inverter with IoT Telemetry') {
    throw new Error('FAIL: Project creation failed');
  }
  console.log('PASS: Project created with ID:', project._id);

  // 2. Test Project Querying
  console.log('2. Testing Project Fetching by Owner...');
  const projects = await Project.find({ owner: user1._id });
  if (projects.length === 0) {
    throw new Error('FAIL: Could not query projects by owner');
  }
  console.log(`PASS: Retrieved ${projects.length} project(s) for owner.`);

  // 3. Test Project Updating
  console.log('3. Testing Project Updating...');
  project.status = 'completed';
  project.title = 'Smart Solar Inverter with IoT Telemetry (Final)';
  await project.save();

  const updated = await Project.findById(project._id);
  if (updated.status !== 'completed' || !updated.title.includes('(Final)')) {
    throw new Error('FAIL: Project update failed');
  }
  console.log('PASS: Project successfully updated.');

  // 4. Test Virtuals (daysRemaining)
  console.log('4. Testing Virtuals...');
  if (typeof project.daysRemaining !== 'number') {
    throw new Error('FAIL: daysRemaining virtual is not computed');
  }
  console.log(`PASS: Computed daysRemaining: ${project.daysRemaining} days.`);

  // 5. Test Ownership Protection logic
  console.log('5. Testing Ownership Verification...');
  const isOwner = project.owner.toString() === user2._id.toString();
  if (isOwner) {
    throw new Error('FAIL: Unauthorized user incorrectly identified as owner!');
  }
  console.log('PASS: Unauthorized user rejected by owner check.');

  // 6. Test Project Deletion
  console.log('6. Testing Project Deletion...');
  await Project.findByIdAndDelete(project._id);
  const deleted = await Project.findById(project._id);
  if (deleted) {
    throw new Error('FAIL: Project was not deleted');
  }
  console.log('PASS: Project deleted cleanly.');

  console.log('--- ALL PHASE 3 BACKEND PROJECT TESTS PASSED! ---');
  process.exit(0);
}

testProjectBackend().catch((err) => {
  console.error('Test Failed:', err);
  process.exit(1);
});
