import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authenticate';
import { Business, IBusiness } from '../models/Business';
import { Membership, IMembership, UserRole } from '../models/Membership';
import { ForbiddenError, NotFoundError } from '../utils/errors';

export interface BusinessRequest extends AuthenticatedRequest {
  business?: IBusiness;
  membership?: IMembership;
  businessId?: string;
}

export async function requireBusinessMember(
  req: BusinessRequest,
  _res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      throw new ForbiddenError('Authentication required');
    }

    const businessId = Array.isArray(req.params.businessId) ? req.params.businessId[0] : req.params.businessId;
    if (!businessId) {
      throw new ForbiddenError('Business identifier required');
    }

    const business = await Business.findById(businessId);
    if (!business) {
      throw new NotFoundError(`Business entity not found: ${businessId}`);
    }

    const membership = await Membership.findOne({
      userId: req.user._id,
      businessId: business._id,
      status: 'ACTIVE',
    });

    if (!membership) {
      throw new ForbiddenError('Access denied: You are not a member of this business entity');
    }

    req.business = business;
    req.membership = membership;
    req.businessId = business._id.toString();
    next();
  } catch (error) {
    next(error);
  }
}

export function authorizeRole(allowedRoles: UserRole[]) {
  return (req: BusinessRequest, _res: Response, next: NextFunction) => {
    if (!req.membership || !allowedRoles.includes(req.membership.role)) {
      return next(
        new ForbiddenError(
          `Action restricted: Role '${req.membership?.role ?? 'UNKNOWN'}' lacks required permissions`
        )
      );
    }
    next();
  };
}
