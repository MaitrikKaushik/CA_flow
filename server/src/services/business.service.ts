import { Types } from 'mongoose';
import { Business } from '../models/Business';
import { Membership } from '../models/Membership';
import { AuditLog } from '../models/AuditLog';
import { NotFoundError } from '../utils/errors';

export class BusinessService {
  static async listUserBusinesses(userId: string) {
    const memberships = await Membership.find({ userId, status: 'ACTIVE' }).populate('businessId');
    return memberships.map((m) => {
      const b = m.businessId as any;
      return {
        id: b._id,
        name: b.name,
        legalName: b.legalName,
        businessType: b.businessType,
        industry: b.industry,
        gstin: b.gstin,
        pan: b.pan,
        address: b.address,
        city: b.city,
        state: b.state,
        country: b.country,
        financialYear: b.financialYear,
        currency: b.currency,
        role: m.role,
        permissions: m.permissions,
        isDemo: b.isDemo,
        lastUpdated: b.updatedAt,
      };
    });
  }

  static async getBusinessDetails(businessId: string) {
    const business = await Business.findById(businessId);
    if (!business) {
      throw new NotFoundError(`Business entity not found: ${businessId}`);
    }
    return business;
  }

  static async updateBusiness(businessId: string, patch: any, actingUser: string, role: string) {
    const business = await Business.findByIdAndUpdate(businessId, patch, { new: true });
    if (!business) {
      throw new NotFoundError(`Business entity not found: ${businessId}`);
    }

    await AuditLog.create({
      businessId: business._id,
      user: actingUser,
      role,
      action: 'Updated business profile metadata',
      module: 'SYSTEM',
      relatedRecord: businessId,
      details: 'Modified entity configuration and contact parameters in database.',
      timestamp: new Date().toISOString(),
    });

    return business;
  }
}
