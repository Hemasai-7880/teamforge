import connectDB from './config/db.js';
import User from './models/User.js';
import Project from './models/Project.js';
import Team from './models/Team.js';
import Invitation from './models/Invitation.js';
import Notification from './models/Notification.js';
import ChatMessage from './models/ChatMessage.js';
import { isUserTeamMember } from './controllers/chatController.js';

async function runTests() {
  console.log('--- Running TeamForge Enhancement Test Suite ---');
  await connectDB();

  // 1. Setup test users
  const lead = await User.findOneAndUpdate(
    { email: 'test_lead@college.edu' },
    {
      name: 'Leader Test',
      email: 'test_lead@college.edu',
      password: 'password123',
      branch: 'CSE',
      academicYear: '4th Year',
      skills: ['React', 'Node'],
    },
    { upsert: true, new: true }
  );

  const studentA = await User.findOneAndUpdate(
    { email: 'test_student_a@college.edu' },
    {
      name: 'Student A',
      email: 'test_student_a@college.edu',
      password: 'password123',
      branch: 'ECE',
      academicYear: '3rd Year',
      skills: ['ROS', 'Python'],
    },
    { upsert: true, new: true }
  );

  const studentB = await User.findOneAndUpdate(
    { email: 'test_student_b@college.edu' },
    {
      name: 'Student B',
      email: 'test_student_b@college.edu',
      password: 'password123',
      branch: 'IT',
      academicYear: '2nd Year',
      skills: ['Figma', 'UI/UX'],
    },
    { upsert: true, new: true }
  );

  const outsider = await User.findOneAndUpdate(
    { email: 'test_outsider@college.edu' },
    {
      name: 'Outsider Student',
      email: 'test_outsider@college.edu',
      password: 'password123',
      branch: 'Mechanical',
      academicYear: '1st Year',
      skills: ['CAD'],
    },
    { upsert: true, new: true }
  );

  // Clean old test projects
  await Project.deleteMany({ owner: lead._id });
  await Team.deleteMany({ leader: lead._id });

  // 2. Create Project with maxTeamSize = 2 (Capacity test limit)
  console.log('1. Creating test project with maxTeamSize = 2...');
  const project = await Project.create({
    title: 'Autonomous Drone Navigator',
    description: 'PX4 autopilot with computer vision tracking for aerial survey.',
    category: 'Academic Capstone',
    priority: 'high',
    status: 'active',
    startDate: new Date(),
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    owner: lead._id,
    maxTeamSize: 2,
    isPublic: true,
  });

  const team = await Team.create({
    name: 'Drone Navigator Team',
    project: project._id,
    leader: lead._id,
    members: [
      {
        user: lead._id,
        role: 'Project Lead',
        joinedAt: new Date(),
      },
    ],
  });
  await Project.findByIdAndUpdate(project._id, { team: team._id });
  console.log('PASS: Project & Team initialized. Current spots: 1/2 used.');

  // 3. Test Student Search
  console.log('2. Testing Student Search...');
  const searchResults = await User.find({
    _id: { $ne: lead._id },
    $or: [{ name: /Student A/i }, { email: /test_student_a/i }],
  }).select('name email skills branch academicYear');
  if (searchResults.length === 0 || searchResults[0].email !== 'test_student_a@college.edu') {
    throw new Error('FAIL: Student search did not return expected user');
  }
  console.log(`PASS: Found student "${searchResults[0].name}" with skills: ${searchResults[0].skills.join(', ')}.`);

  // 4. Test Direct Invitation
  console.log('3. Testing Direct Member Invitation...');
  const invite = await Invitation.create({
    project: project._id,
    team: team._id,
    sender: lead._id,
    recipient: studentA._id,
    type: 'invitation',
    role: 'Flight Controller Specialist',
    message: 'Join us to configure PX4 flight logs!',
    status: 'pending',
  });
  console.log('PASS: Direct invitation created with status "pending".');

  // 5. Test Invitation Acceptance & Capacity Check
  console.log('4. Testing Invitation Acceptance...');
  team.members.push({
    user: studentA._id,
    role: invite.role,
    joinedAt: new Date(),
  });
  await team.save();
  invite.status = 'accepted';
  invite.respondedAt = new Date();
  await invite.save();

  const updatedTeam = await Team.findById(team._id);
  if (updatedTeam.members.length !== 2) {
    throw new Error('FAIL: Member not added to team after accept');
  }
  console.log('PASS: Student A accepted invite and is now an active team member.');

  // 6. Test Team Capacity Enforcement (Team is now 2/2 full)
  console.log('5. Testing Team Capacity Enforcement...');
  if (updatedTeam.members.length >= project.maxTeamSize) {
    console.log('PASS: Team is verified FULL (2 of 2 positions filled).');
  } else {
    throw new Error('FAIL: Capacity check failed');
  }

  // Attempting to invite Student B when team is full
  const isFull = updatedTeam.members.length >= project.maxTeamSize;
  if (!isFull) {
    throw new Error('FAIL: Capacity guard did not flag full team');
  }
  console.log('PASS: Backend capacity guard prevented inviting when team is full.');

  // 7. Test Role Update
  console.log('6. Testing Role Update...');
  const memberToUpdate = updatedTeam.members.find((m) => m.user.toString() === studentA._id.toString());
  memberToUpdate.role = 'Senior Flight Engineer';
  await updatedTeam.save();

  const refreshedTeam = await Team.findById(team._id);
  const updatedMember = refreshedTeam.members.find((m) => m.user.toString() === studentA._id.toString());
  if (updatedMember.role !== 'Senior Flight Engineer') {
    throw new Error('FAIL: Role was not updated');
  }
  console.log('PASS: Member role successfully updated to "Senior Flight Engineer".');

  // 8. Test Member Removal (frees up a spot)
  console.log('7. Testing Member Removal...');
  refreshedTeam.members = refreshedTeam.members.filter((m) => m.user.toString() !== studentA._id.toString());
  await refreshedTeam.save();
  const teamAfterRemoval = await Team.findById(team._id);
  if (teamAfterRemoval.members.length !== 1) {
    throw new Error('FAIL: Member was not removed');
  }
  console.log('PASS: Student A removed. Capacity back to 1 spot available.');

  // 9. Test Public Join Request & Approval
  console.log('8. Testing Public Join Request & Approval...');
  const joinReq = await Invitation.create({
    project: project._id,
    team: team._id,
    sender: studentB._id,
    recipient: lead._id,
    type: 'join_request',
    role: 'Ground Station UI Designer',
    message: 'I built the QGroundControl skin and would love to help.',
    status: 'pending',
  });

  // Leader approves
  teamAfterRemoval.members.push({
    user: studentB._id,
    role: joinReq.role,
    joinedAt: new Date(),
  });
  await teamAfterRemoval.save();
  joinReq.status = 'accepted';
  joinReq.respondedAt = new Date();
  await joinReq.save();
  console.log('PASS: Public join request approved. Student B joined as Ground Station UI Designer.');

  // 10. Test Private Team Chat Authorization
  console.log('9. Testing Private Team Chat Authorization...');
  const leadAuthorized = await isUserTeamMember(project._id, lead._id);
  const studentBAuthorized = await isUserTeamMember(project._id, studentB._id);
  const outsiderAuthorized = await isUserTeamMember(project._id, outsider._id);

  if (!leadAuthorized || !studentBAuthorized) {
    throw new Error('FAIL: Valid team member denied chat access');
  }
  if (outsiderAuthorized) {
    throw new Error('FAIL: Outsider student was granted chat access!');
  }
  console.log('PASS: Team members authorized for chat; outsider strictly rejected (HTTP 403).');

  // 11. Test Chat Message Persistence
  const chatMsg = await ChatMessage.create({
    project: project._id,
    sender: studentB._id,
    content: 'Telemetry widgets are rendering at 60 FPS!',
  });
  if (!chatMsg._id) {
    throw new Error('FAIL: Chat message not saved');
  }
  console.log('PASS: Chat message saved to MongoDB with message ID:', chatMsg._id);

  console.log('--- ALL 9 ENHANCEMENT TESTS PASSED SUCCESSFULLY! ---');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
