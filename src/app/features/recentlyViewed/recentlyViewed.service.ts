import { Types } from 'mongoose';
import { RecentlyViewedModel } from './recentlyViewed.schema';
import { PageModel } from '../page/page.schema';
import { AppError } from '../../common/helpers/AppError';
import { checkWorkspaceAccess } from '../workspace/workspace.service';

export const trackPageView = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  const existing = await RecentlyViewedModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    pageId: new Types.ObjectId(pageId),
  });

  if (existing) {
    existing.viewedAt = new Date();
    await existing.save();
  } else {
    await RecentlyViewedModel.create({
      workspaceId: new Types.ObjectId(workspaceId),
      userId: new Types.ObjectId(userId),
      pageId: new Types.ObjectId(pageId),
      viewedAt: new Date(),
    });
  }

  const count = await RecentlyViewedModel.countDocuments({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
  });

  if (count > 50) {
    const oldest = await RecentlyViewedModel.find({
      workspaceId: new Types.ObjectId(workspaceId),
      userId: new Types.ObjectId(userId),
    })
      .sort({ viewedAt: 1 })
      .limit(count - 50);

    const idsToDelete = oldest.map(doc => doc._id);
    await RecentlyViewedModel.deleteMany({ _id: { $in: idsToDelete } });
  }
};

export const getRecentlyViewed = async (
  workspaceId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const recent = await RecentlyViewedModel.find({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
  })
    .sort({ viewedAt: -1 })
    .limit(20)
    .populate('pageId');

  return recent;
};
