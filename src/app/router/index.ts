import { Router } from 'express';
import { authRoutes } from '../features/auth/auth.routes';
import { userRoutes } from '../features/user/user.routes';
import { workspaceRoutes } from '../features/workspace/workspace.routes';
import { folderRoutes } from '../features/folder/folder.routes';
import { pageRoutes } from '../features/page/page.routes';
import { versionRoutes } from '../features/version/version.routes';
import { commentRoutes } from '../features/comment/comment.routes';
import { attachmentRoutes } from '../features/attachment/attachment.routes';
import { favoriteRoutes } from '../features/favorite/favorite.routes';
import { recentlyViewedRoutes } from '../features/recentlyViewed/recentlyViewed.routes';
import { searchRoutes } from '../features/search/search.routes';
import { activityRoutes } from '../features/activity/activity.routes';

export const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/workspaces', workspaceRoutes);
router.use('/w', folderRoutes);
router.use('/w', pageRoutes);
router.use('/w', versionRoutes);
router.use('/w', commentRoutes);
router.use('/w', attachmentRoutes);
router.use('/w', favoriteRoutes);
router.use('/w', recentlyViewedRoutes);
router.use('/w', searchRoutes);
router.use('/w', activityRoutes);

router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'OK' });
});
