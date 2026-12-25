import { Router } from 'express';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';
import { AppError } from '../middleware/errorHandler.ts';
import {
  clearAllUserScans,
  deleteUserScanById,
  getOrCreateUser,
  getUserAnalytics,
  getUserScanById,
  getUserSettings,
  listUserScans,
  upsertUserSettings,
} from '../services/dbService.ts';
import {
  performEmailScan,
  performMessageScan,
  performUrlScan,
} from '../services/scanService.ts';
import {
  emailScanSchema,
  messageScanSchema,
  scanQuerySchema,
  settingsUpdateSchema,
  urlScanSchema,
} from '../utils/validation.ts';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'scam-shield' });
});

apiRouter.get('/me', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const firebaseUser = req.user!;
    const dbUser = await getOrCreateUser(
      firebaseUser.uid,
      firebaseUser.email ?? '',
      firebaseUser.name ?? null,
    );
    const settings = await getUserSettings(dbUser.id);
    res.json({
      user: {
        id: dbUser.id,
        uid: dbUser.uid,
        email: dbUser.email,
        displayName: dbUser.displayName,
        photoUrl: firebaseUser.picture ?? null,
        createdAt: dbUser.createdAt,
      },
      settings,
    });
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/scans/message', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const parsed = messageScanSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message ?? 'Invalid message input.', 400);
    }

    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const result = await performMessageScan(dbUser.id, parsed.data);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/scans/email', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const parsed = emailScanSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message ?? 'Invalid email input.', 400);
    }

    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const result = await performEmailScan(dbUser.id, parsed.data);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/scans/url', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const parsed = urlScanSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message ?? 'Invalid URL input.', 400);
    }

    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const result = await performUrlScan(dbUser.id, parsed.data);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

apiRouter.get('/scans', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const parsed = scanQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError('Invalid filter parameters.', 400);
    }

    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const data = await listUserScans({
      userId: dbUser.id,
      ...parsed.data,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

apiRouter.get('/scans/:id', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const scanId = Number.parseInt(String(req.params['id']), 10);
    if (!Number.isFinite(scanId) || scanId <= 0) {
      throw new AppError('Invalid scan ID.', 400);
    }

    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const scan = await getUserScanById(dbUser.id, scanId);
    if (!scan) {
      throw new AppError('Scan record not found.', 404);
    }
    res.json({ scan });
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/scans/:id', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const scanId = Number.parseInt(String(req.params['id']), 10);
    if (!Number.isFinite(scanId) || scanId <= 0) {
      throw new AppError('Invalid scan ID.', 400);
    }

    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const deleted = await deleteUserScanById(dbUser.id, scanId);
    if (!deleted) {
      throw new AppError('Scan record not found.', 404);
    }
    res.json({ deleted: true, id: scanId });
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/scans', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const deletedCount = await clearAllUserScans(dbUser.id);
    res.json({ cleared: true, deletedCount });
  } catch (err) {
    next(err);
  }
});

apiRouter.get('/analytics', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const analytics = await getUserAnalytics(dbUser.id);
    res.json({ analytics });
  } catch (err) {
    next(err);
  }
});

apiRouter.get('/settings', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const settings = await getUserSettings(dbUser.id);
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

apiRouter.put('/settings', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const parsed = settingsUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('Invalid settings payload.', 400);
    }

    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? null);
    const settings = await upsertUserSettings(dbUser.id, parsed.data.settings);
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});
