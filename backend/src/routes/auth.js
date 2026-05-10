import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { authenticate, generateToken } from '../middleware/auth.js';
import { validate, signupSchema, loginSchema, updateProfileSchema, updatePasswordSchema } from '../middleware/validate.js';

const router = Router();

// POST /api/auth/signup
router.post('/signup', validate(signupSchema), async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const userCount = await req.prisma.user.count();
    if (userCount > 0) {
      return res.status(403).json({ error: 'Signup is closed. Ask the owner or an admin to create your login.' });
    }

    const existingUser = await req.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await req.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        company: null,
        role: 'owner'
      },
      select: { id: true, email: true, name: true, company: true, role: true, createdAt: true }
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'Account created successfully',
      user,
      token
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await req.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        company: user.company,
        role: user.role,
        avatar: user.avatar
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await req.prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, name: true, company: true, avatar: true, role: true, createdAt: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// PUT /api/auth/me
router.put('/me', authenticate, validate(updateProfileSchema), async (req, res) => {
  try {
    const { name, company } = req.body;

    const updated = await req.prisma.user.update({
      where: { id: req.user.id },
      data: {
        name,
        company: company?.trim() ? company.trim() : null
      },
      select: { id: true, email: true, name: true, company: true, avatar: true, role: true, createdAt: true }
    });

    res.json({ message: 'Profile updated successfully', user: updated });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// PATCH /api/auth/me/password
router.patch('/me/password', authenticate, validate(updatePasswordSchema), async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await req.prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await req.prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword }
    });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Password update error:', error);
    res.status(500).json({ error: 'Failed to update password' });
  }
});

export default router;
