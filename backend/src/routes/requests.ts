import { Router, type Request, type Response } from 'express';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ItemRequest = require('../../models/ItemRequest');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const User = require('../../models/User');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { authenticateToken, requireRole } = require('../../middleware/auth');
import { getApprovalRoute } from '../domain/approval';
import { InvalidStateError } from '../domain/errors';
import { assertCanApprove, assertCanReject, type RequestStatus } from '../domain/status';
import { validateCreateRequest } from '../domain/validation';
import { serializeRequest } from '../serializers/request';

const router = Router();

router.use(authenticateToken);

router.get('/', async (req: Request, res: Response) => {
  try {
    const where: Record<string, unknown> = {};

    if (req.user!.role === 'employee') {
      if (req.query.requesterId) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }
      where.userId = req.user!.id;
    } else if (req.query.requesterId) {
      where.userId = String(req.query.requesterId);
    }

    if (req.query.status) {
      where.status = String(req.query.status);
    }

    const items = await ItemRequest.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });

    res.json(items.map(serializeRequest));
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({ message: '申請の取得に失敗しました' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const item = await ItemRequest.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: '申請が見つかりません' });
    }
    if (req.user!.role === 'employee' && item.userId !== req.user!.id) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    res.json(serializeRequest(item));
  } catch (error) {
    console.error('Error fetching request:', error);
    res.status(500).json({ message: '申請の取得に失敗しました' });
  }
});

router.post('/', requireRole('employee'), async (req: Request, res: Response) => {
  try {
    const validation = validateCreateRequest(req.body);
    if (!validation.ok) {
      return res.status(400).json({ message: validation.message });
    }

    const { title, amount } = validation.value;
    const user = await User.findByPk(req.user!.id);
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    const newItem = await ItemRequest.create({
      title,
      amount,
      category: req.body.category || 'other',
      priority: req.body.priority || 'medium',
      description: (req.body.description || req.body.purpose || '').trim(),
      userId: user.id,
      applicantName: user.name,
      applicantEmail: user.email,
      status: 'pending',
      approvalRoute: getApprovalRoute(amount),
      requestDate: new Date(),
    });

    res.status(201).json(serializeRequest(newItem));
  } catch (error) {
    console.error('Error creating request:', error);
    res.status(500).json({ message: '申請の作成に失敗しました' });
  }
});

async function applyStatusChange(
  req: Request,
  res: Response,
  nextStatus: 'approved' | 'rejected'
) {
  try {
    const item = await ItemRequest.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: '申請が見つかりません' });
    }

    const current = item.status as RequestStatus;
    if (nextStatus === 'approved') {
      assertCanApprove(current);
    } else {
      assertCanReject(current);
    }

    const body = req.body ?? {};
    const reviewNote = body.reviewNote ?? body.approvalNotes ?? null;

    await item.update({
      status: nextStatus,
      approvalNotes: reviewNote,
      approvedBy: req.user!.name,
      approvedAt: new Date(),
    });

    await item.reload();
    res.json(serializeRequest(item));
  } catch (error) {
    if (error instanceof InvalidStateError) {
      return res.status(409).json({ message: 'InvalidStateError' });
    }
    console.error('Error updating request status:', error);
    res.status(500).json({ message: '申請の更新に失敗しました' });
  }
}

router.patch('/:id/approve', requireRole('admin'), (req, res) =>
  applyStatusChange(req, res, 'approved')
);

router.patch('/:id/reject', requireRole('admin'), (req, res) =>
  applyStatusChange(req, res, 'rejected')
);

export default router;
