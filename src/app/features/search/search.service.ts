import { Types } from 'mongoose';
import { PageModel } from '../page/page.schema';
import { checkWorkspaceAccess } from '../workspace/workspace.service';
import { MemberRole } from '../workspace/workspace.types';
import { PageStatus } from '../page/page.types';

export const searchPages = async (
  workspaceId: string,
  query: string,
  userId: string
) => {
  const userRole = await checkWorkspaceAccess(workspaceId, userId);

  const searchQuery: Record<string, unknown> = {
    workspaceId: new Types.ObjectId(workspaceId),
    $or: [
      { title: { $regex: query, $options: 'i' } },
      { contentMarkdown: { $regex: query, $options: 'i' } },
    ],
  };

  if (userRole === MemberRole.VIEWER) {
    searchQuery.status = PageStatus.PUBLISHED;
  }

  const pages = await PageModel.find(searchQuery)
    .limit(50)
    .sort({ updatedAt: -1 })
    .populate('createdBy', 'firstName lastName email')
    .populate('updatedBy', 'firstName lastName email');

  return pages;
};
