import User from './models/User.js';
import Project from './models/Project.js';
import Team from './models/Team.js';
import Invitation from './models/Invitation.js';
import Notification from './models/Notification.js';
import ChatMessage from './models/ChatMessage.js';

export const seedDemoUser = async () => {
  try {
    // 1. Create or ensure Demo Students
    let lead = await User.findOne({ email: 'student@college.edu' });
    if (!lead) {
      lead = await User.create({
        name: 'Priya Sharma',
        email: 'student@college.edu',
        password: 'password123',
        branch: 'Computer Science & Engineering',
        academicYear: 'Final Year (4th Year)',
        skills: ['React.js', 'Node.js', 'MongoDB', 'Python', 'System Architecture'],
        role: 'lead',
      });
      console.log('[Seed] Demo student user created: student@college.edu / password123');
    }

    let student2 = await User.findOne({ email: 'arjun.verma@college.edu' });
    if (!student2) {
      student2 = await User.create({
        name: 'Arjun Verma',
        email: 'arjun.verma@college.edu',
        password: 'password123',
        branch: 'Computer Science & Engineering',
        academicYear: 'Final Year (4th Year)',
        skills: ['Python', 'YOLOv8', 'PyTorch', 'ROS 2', 'FastAPI'],
        role: 'student',
      });
    }

    let student3 = await User.findOne({ email: 'rohan.deshmukh@college.edu' });
    if (!student3) {
      student3 = await User.create({
        name: 'Rohan Deshmukh',
        email: 'rohan.deshmukh@college.edu',
        password: 'password123',
        branch: 'Electronics & Communication',
        academicYear: '3rd Year',
        skills: ['Embedded C', 'ESP32', 'ROS 2', 'Hardware Design', 'Sensors'],
        role: 'student',
      });
    }

    let student4 = await User.findOne({ email: 'ananya.iyer@college.edu' });
    if (!student4) {
      student4 = await User.create({
        name: 'Ananya Iyer',
        email: 'ananya.iyer@college.edu',
        password: 'password123',
        branch: 'Information Technology',
        academicYear: '3rd Year',
        skills: ['React.js', 'Tailwind CSS', 'Figma', 'UI/UX Design', 'TypeScript'],
        role: 'student',
      });
    }

    let student5 = await User.findOne({ email: 'kavya.reddy@college.edu' });
    if (!student5) {
      student5 = await User.create({
        name: 'Kavya Reddy',
        email: 'kavya.reddy@college.edu',
        password: 'password123',
        branch: 'Computer Science & Engineering',
        academicYear: '4th Year',
        skills: ['Docker', 'AWS', 'Node.js', 'PostgreSQL', 'CI/CD'],
        role: 'student',
      });
    }

    // 2. Check if primary demo projects exist
    const existingProjects = await Project.countDocuments({ owner: lead._id });
    let roverProject = null;

    if (existingProjects === 0) {
      const now = new Date();
      const inDays = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

      roverProject = await Project.create({
        title: 'Autonomous Campus Delivery Rover',
        description: 'A robotics & computer vision system using ROS 2 and YOLOv8 for navigating campus walkways and delivering lab packages safely.',
        category: 'Academic Capstone',
        priority: 'high',
        status: 'active',
        startDate: inDays(-20),
        deadline: inDays(12),
        owner: lead._id,
        tags: ['Robotics', 'ROS2', 'YOLOv8', 'Python'],
        maxTeamSize: 4,
        isPublic: true,
        openRoles: ['Hardware Specialist', 'UI/UX Dashboard Designer', 'QA Tester'],
      });

      await Project.create([
        {
          title: 'AI Smart Attendance & Face Recognition',
          description: 'Edge-computed classroom attendance logging with anti-spoofing liveness detection and automated faculty reporting dashboard.',
          category: 'Coursework Assignment',
          priority: 'medium',
          status: 'active',
          startDate: inDays(-10),
          deadline: inDays(24),
          owner: lead._id,
          tags: ['OpenCV', 'FaceNet', 'FastAPI'],
          maxTeamSize: 3,
          isPublic: true,
          openRoles: ['Frontend Developer', 'Computer Vision Specialist'],
        },
        {
          title: 'Distributed Cloud File Synchronization Engine',
          description: 'Peer-to-peer chunk-based encrypted document replication protocol for student engineering project repositories.',
          category: 'Mini-project',
          priority: 'medium',
          status: 'planning',
          startDate: inDays(-2),
          deadline: inDays(45),
          owner: lead._id,
          tags: ['Go', 'WebSockets', 'Cryptography'],
          maxTeamSize: 3,
          isPublic: true,
          openRoles: ['Go Backend Developer', 'Security Analyst'],
        },
      ]);
      console.log('[Seed] Demo academic projects created for student@college.edu');
    } else {
      roverProject = await Project.findOne({ title: 'Autonomous Campus Delivery Rover', owner: lead._id });
    }

    // 3. Ensure Team exists for Rover Project
    if (roverProject) {
      let team = await Team.findOne({ project: roverProject._id });
      if (!team) {
        team = await Team.create({
          name: 'Rover Core Engineering Team',
          project: roverProject._id,
          leader: lead._id,
          members: [
            {
              user: lead._id,
              role: 'Project Lead',
              joinedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
            },
            {
              user: student2._id,
              role: 'ML & Vision Engineer',
              joinedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
            },
          ],
        });
        await Project.findByIdAndUpdate(roverProject._id, { team: team._id });
        console.log('[Seed] Rover project team initialized with 2 active members');
      }

      // 4. Sample Pending Invitation: Sent to Rohan Deshmukh
      const existingInvite = await Invitation.findOne({
        project: roverProject._id,
        recipient: student3._id,
        type: 'invitation',
      });
      if (!existingInvite) {
        await Invitation.create({
          project: roverProject._id,
          team: team._id,
          sender: lead._id,
          recipient: student3._id,
          type: 'invitation',
          role: 'Hardware & Sensor Specialist',
          message: 'Hey Rohan, we would love your electronics & ROS expertise for the LiDAR obstacle sensor calibration!',
          status: 'pending',
        });

        await Notification.create({
          recipient: student3._id,
          sender: lead._id,
          project: roverProject._id,
          type: 'invitation_received',
          title: `Team Invitation: ${roverProject.title}`,
          message: `${lead.name} invited you to join "${roverProject.title}" as Hardware & Sensor Specialist.`,
          link: '/projects',
        });
        console.log('[Seed] Sample pending invitation created for Rohan Deshmukh');
      }

      // 5. Sample Pending Join Request: Sent by Ananya Iyer to Priya
      const existingJoinReq = await Invitation.findOne({
        project: roverProject._id,
        sender: student4._id,
        type: 'join_request',
      });
      if (!existingJoinReq) {
        await Invitation.create({
          project: roverProject._id,
          team: team._id,
          sender: student4._id,
          recipient: lead._id,
          type: 'join_request',
          role: 'UI/UX & Web Dashboard',
          message: 'Hi Priya! I have built telemetry dashboards in React & Tailwind and would love to design the live rover control interface.',
          status: 'pending',
        });

        await Notification.create({
          recipient: lead._id,
          sender: student4._id,
          project: roverProject._id,
          type: 'join_request_received',
          title: `New Join Request for ${roverProject.title}`,
          message: `${student4.name} requested to join "${roverProject.title}" as UI/UX & Web Dashboard.`,
          link: '/projects',
        });
        console.log('[Seed] Sample pending join request created from Ananya Iyer');
      }

      // 6. Initial Chat Messages
      const msgCount = await ChatMessage.countDocuments({ project: roverProject._id });
      if (msgCount === 0) {
        await ChatMessage.create([
          {
            project: roverProject._id,
            sender: lead._id,
            content: 'Welcome to the Rover project workspace! Sprint 1 goals: get the LiDAR calibrated and YOLOv8 pipeline running on the Jetson Nano.',
          },
          {
            project: roverProject._id,
            sender: student2._id,
            content: 'Sounds great Priya! I just trained the obstacle detection weights on 1,500 campus photos. Accuracy is looking solid at 92% mAP.',
          },
          {
            project: roverProject._id,
            sender: lead._id,
            content: 'Awesome work Arjun. I sent an invite to Rohan for motor hardware tuning and Ananya applied for the teleoperation dashboard!',
          },
        ]);
        console.log('[Seed] Initial project team chat messages seeded');
      }
    }
  } catch (error) {
    console.warn('[Seed Warning]', error.message);
  }
};
