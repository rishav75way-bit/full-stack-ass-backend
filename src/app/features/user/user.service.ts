import { UserModel } from './user.schema';
import { AppError } from '../../common/helpers/AppError';

export const getCurrentUser = async (userId: string) => {
  const user = await UserModel.findById(userId)
    .select('-passwordHash -refreshTokens')
    .lean();

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};
