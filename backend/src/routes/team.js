import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// All team routes require authentication
router.use(authenticate);

// GET /api/team/members — list all team members
router.get('/members', async (req, res) => {
  try {
    const members = await req.prisma.user.findMany({
      select: {
        id: true, email: true, name: true, role: true, avatar: true, company: true, createdAt: true,
        _count: {
          select: {
            clients: true,
            strategies: true,
            assignmentsReceived: { where: { status: { in: ['pending', 'in_progress'] } } }
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    res.json({ members });
  } catch (error) {
    console.error('List members error:', error);
    res.status(500).json({ error: 'Failed to load team members' });
  }
});

// POST /api/team/members — create a team login (owner/admin only)
router.post('/members', requireRole('owner', 'admin'), async (req, res) => {
  try {
    const { name, email, password, role = 'member' } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters' });
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email is required' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    if (!['member', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Role must be "member" or "admin"' });
    }

    const existing = await req.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(409).json({ error: 'A user with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const member = await req.prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase(),
        password: hashedPassword,
        role,
        company: null
      },
      select: { id: true, email: true, name: true, role: true, avatar: true, company: true, createdAt: true }
    });

    await req.prisma.notification.create({
      data: {
        userId: member.id,
        title: 'Welcome to the workspace',
        message: `${req.user.name} created your login. You can now receive assigned work here.`,
        type: 'system',
        link: '/team'
      }
    });

    res.status(201).json({
      message: 'Team login created',
      member,
      credentials: { email: member.email, password }
    });
  } catch (error) {
    console.error('Create member error:', error);
    res.status(500).json({ error: 'Failed to create team login' });
  }
});

// PATCH /api/team/members/:id/role — update member role (owner/admin only)
router.patch('/members/:id/role', requireRole('owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['member', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be "member" or "admin".' });
    }

    // Can't change owner's role
    const target = await req.prisma.user.findUnique({ where: { id } });
    if (!target) return res.status(404).json({ error: 'User not found' });
    if (target.role === 'owner') return res.status(403).json({ error: 'Cannot change the owner\'s role' });

    const updated = await req.prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, email: true, name: true, role: true }
    });

    res.json({ message: 'Role updated', member: updated });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ error: 'Failed to update role' });
  }
});

// DELETE /api/team/members/:id — remove member (owner/admin only)
router.delete('/members/:id', requireRole('owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({ error: 'Cannot remove yourself' });
    }

    const target = await req.prisma.user.findUnique({ where: { id } });
    if (!target) return res.status(404).json({ error: 'User not found' });
    if (target.role === 'owner') return res.status(403).json({ error: 'Cannot remove the owner' });

    await req.prisma.user.delete({ where: { id } });
    res.json({ message: 'Member removed' });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ error: 'Failed to remove member' });
  }
});

// =================== TASK ASSIGNMENTS ===================

// GET /api/team/assignments — list assignments (my tasks, or all for admin/owner)
router.get('/assignments', async (req, res) => {
  try {
    const { view = 'my', status, priority } = req.query;
    const where = {};

    // 'my' = tasks assigned to me, 'created' = tasks I created, 'all' = everything (admin only)
    if (view === 'my') {
      where.assignedToId = req.user.id;
    } else if (view === 'created') {
      where.assignedById = req.user.id;
    } else if (view === 'all' && ['owner', 'admin'].includes(req.user.role)) {
      // No filter — show all
    } else {
      where.OR = [{ assignedToId: req.user.id }, { assignedById: req.user.id }];
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;

    const assignments = await req.prisma.taskAssignment.findMany({
      where,
      include: {
        assignedBy: { select: { id: true, name: true, email: true, avatar: true } },
        assignedTo: { select: { id: true, name: true, email: true, avatar: true } },
        client: { select: { id: true, businessName: true } }
      },
      orderBy: [{ priority: 'asc' }, { createdAt: 'desc' }]
    });

    // Sort by priority order (urgent first)
    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    assignments.sort((a, b) => (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2));

    res.json({ assignments });
  } catch (error) {
    console.error('List assignments error:', error);
    res.status(500).json({ error: 'Failed to load assignments' });
  }
});

// POST /api/team/assignments — create a new task assignment
router.post('/assignments', async (req, res) => {
  try {
    const { assignedToId, title, description, type, priority, dueDate, clientId } = req.body;

    if (!assignedToId || !title || !type) {
      return res.status(400).json({ error: 'assignedToId, title, and type are required' });
    }

    // Verify assigned user exists
    const target = await req.prisma.user.findUnique({ where: { id: assignedToId } });
    if (!target) return res.status(404).json({ error: 'Assigned user not found' });

    if (!['strategy', 'content', 'calendar', 'pitch', 'review', 'other'].includes(type)) {
      return res.status(400).json({ error: 'Invalid assignment type' });
    }
    if (priority && !['low', 'medium', 'high', 'urgent'].includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority' });
    }

    if (clientId) {
      const client = await req.prisma.client.findFirst({
        where: {
          id: clientId,
          OR: [
            { userId: req.user.id },
            { taskAssignments: { some: { assignedToId: req.user.id } } },
            { taskAssignments: { some: { assignedById: req.user.id } } }
          ]
        }
      });
      if (!client) return res.status(404).json({ error: 'Client not found or not shared with you' });
    }

    const assignment = await req.prisma.taskAssignment.create({
      data: {
        assignedById: req.user.id,
        assignedToId,
        title,
        description: description || null,
        type,
        priority: priority || 'medium',
        dueDate: dueDate ? new Date(dueDate) : null,
        clientId: clientId || null
      },
      include: {
        assignedBy: { select: { id: true, name: true, email: true, avatar: true } },
        assignedTo: { select: { id: true, name: true, email: true, avatar: true } },
        client: { select: { id: true, businessName: true } }
      }
    });

    // Create notification for the assigned user
    await req.prisma.notification.create({
      data: {
        userId: assignedToId,
        title: 'New Task Assigned',
        message: `${req.user.name} assigned you: "${title}"`,
        type: 'assignment',
        link: '/team'
      }
    });

    res.status(201).json({ message: 'Task assigned successfully', assignment });
  } catch (error) {
    console.error('Create assignment error:', error);
    res.status(500).json({ error: 'Failed to create assignment' });
  }
});

// PATCH /api/team/assignments/:id/status — update assignment status
router.patch('/assignments/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const assignment = await req.prisma.taskAssignment.findUnique({ where: { id } });
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

    // Only assigned user, creator, or admin can update
    if (assignment.assignedToId !== req.user.id && assignment.assignedById !== req.user.id && !['owner', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Not authorized to update this task' });
    }

    const updated = await req.prisma.taskAssignment.update({
      where: { id },
      data: {
        status,
        completedAt: status === 'completed' ? new Date() : null
      },
      include: {
        assignedBy: { select: { id: true, name: true, email: true, avatar: true } },
        assignedTo: { select: { id: true, name: true, email: true, avatar: true } },
        client: { select: { id: true, businessName: true } }
      }
    });

    // Notify the other party
    if (status === 'completed') {
      await req.prisma.notification.create({
        data: {
          userId: assignment.assignedById,
          title: 'Task Completed',
          message: `${req.user.name} completed: "${assignment.title}"`,
          type: 'completion',
          link: '/team'
        }
      });
    }

    res.json({ message: 'Status updated', assignment: updated });
  } catch (error) {
    console.error('Update assignment status error:', error);
    res.status(500).json({ error: 'Failed to update assignment' });
  }
});

// DELETE /api/team/assignments/:id — delete assignment
router.delete('/assignments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await req.prisma.taskAssignment.findUnique({ where: { id } });
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

    // Only creator or admin can delete
    if (assignment.assignedById !== req.user.id && !['owner', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Not authorized to delete this task' });
    }

    await req.prisma.taskAssignment.delete({ where: { id } });
    res.json({ message: 'Assignment deleted' });
  } catch (error) {
    console.error('Delete assignment error:', error);
    res.status(500).json({ error: 'Failed to delete assignment' });
  }
});

// =================== NOTIFICATIONS ===================

// GET /api/team/notifications — get my notifications
router.get('/notifications', async (req, res) => {
  try {
    const notifications = await req.prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    const unreadCount = await req.prisma.notification.count({
      where: { userId: req.user.id, read: false }
    });

    res.json({ notifications, unreadCount });
  } catch (error) {
    console.error('Notifications error:', error);
    res.status(500).json({ error: 'Failed to load notifications' });
  }
});

// PATCH /api/team/notifications/read-all — mark all as read
router.patch('/notifications/read-all', async (req, res) => {
  try {
    await req.prisma.notification.updateMany({
      where: { userId: req.user.id, read: false },
      data: { read: true }
    });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

export default router;
