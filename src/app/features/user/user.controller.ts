import { Response, Request } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { getCurrentUser } from './user.service';

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw new Error('Unauthorized');
  }

  const user = await getCurrentUser(req.userId);

  res.status(200).json(user);
});
