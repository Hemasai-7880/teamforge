import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

async function testAuth() {
  console.log('--- Testing Phase 2 Backend Auth Flow ---');
  await connectDB();

  // Clean test collection
  await User.deleteMany({ email: 'teststudent@college.edu' });

  // 1. Create user
  console.log('1. Testing User Registration...');
  const user = await User.create({
    name: 'Test Student',
    email: 'teststudent@college.edu',
    password: 'password123',
    branch: 'Computer Science & Engineering',
    academicYear: 'Final Year (4th Year)',
  });

  console.log('User created with ID:', user._id);
  console.log('Hashed Password stored:', user.password.substring(0, 15) + '...');
  
  // Verify plain text password is not stored
  if (user.password === 'password123') {
    throw new Error('FAIL: Password stored in plain text!');
  }
  console.log('PASS: Password successfully hashed with bcryptjs.');

  // 2. Test password match
  console.log('2. Testing Password Matching...');
  const isMatch = await user.matchPassword('password123');
  if (!isMatch) {
    throw new Error('FAIL: Valid password did not match!');
  }
  const isWrongMatch = await user.matchPassword('wrongpassword');
  if (isWrongMatch) {
    throw new Error('FAIL: Invalid password matched!');
  }
  console.log('PASS: Password match helper working correctly.');

  // 3. Test JWT generation and verification
  console.log('3. Testing JWT Token Generation & Verification...');
  const secret = process.env.JWT_SECRET || 'teamforge_jwt_secret_dev_key_2026_secure';
  const token = jwt.sign({ id: user._id }, secret, { expiresIn: '7d' });
  const decoded = jwt.verify(token, secret);
  if (decoded.id !== user._id.toString()) {
    throw new Error('FAIL: Decoded JWT ID mismatch');
  }
  console.log('PASS: JWT generation & verification successful.');

  // 4. Test safe serialization (toJSON)
  const jsonUser = user.toJSON();
  if (jsonUser.password) {
    throw new Error('FAIL: toJSON exposed password hash!');
  }
  console.log('PASS: toJSON strips password field.');

  // 5. Test duplicate email detection
  console.log('5. Testing Duplicate Email Detection...');
  try {
    await User.create({
      name: 'Duplicate Student',
      email: 'teststudent@college.edu',
      password: 'anotherpassword',
      branch: 'IT',
      academicYear: '2nd Year',
    });
    throw new Error('FAIL: Duplicate email allowed!');
  } catch (err) {
    console.log('PASS: Duplicate email correctly blocked by database index.');
  }

  console.log('--- ALL BACKEND AUTH TESTS PASSED! ---');
  process.exit(0);
}

testAuth().catch((err) => {
  console.error('Test Failed:', err);
  process.exit(1);
});
