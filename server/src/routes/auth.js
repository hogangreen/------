import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { generateToken, authMiddleware, asyncHandler } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.post('/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: '请输入账号和密码' });
  }

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: '账号或密码错误' });
  }

  res.json({ token: generateToken(user), user: { id: user.id, username: user.username, displayName: user.displayName } });
}));

router.get('/me', authMiddleware, asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, username: true, displayName: true } });
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }
  res.json(user);
}));

export default router;
