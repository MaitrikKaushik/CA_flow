import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User, IUser } from '../models/User';
import { Membership } from '../models/Membership';
import { Business } from '../models/Business';
import { env } from '../config/env';
import { BadRequestError, UnauthorizedError } from '../utils/errors';

export class AuthService {
  static async register(data: { name: string; email: string; password: string }) {
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      throw new BadRequestError('User already registered with this email address');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = await User.create({
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      passwordHash,
      status: 'ACTIVE',
    });

    const token = this.generateToken(user);
    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
      token,
    };
  }

  static async login(data: { email: string; password: string }) {
    const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await user.comparePassword(data.password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = this.generateToken(user);

    // Fetch businesses where user is an active member
    const memberships = await Membership.find({ userId: user._id, status: 'ACTIVE' }).populate('businessId');
    const businesses = memberships.map((m) => {
      const b = m.businessId as any;
      return {
        id: b._id,
        name: b.name,
        legalName: b.legalName,
        gstin: b.gstin,
        pan: b.pan,
        city: b.city,
        state: b.state,
        role: m.role,
        permissions: m.permissions,
      };
    });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
      businesses,
      token,
    };
  }

  static async getMe(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    const memberships = await Membership.find({ userId: user._id, status: 'ACTIVE' }).populate('businessId');
    const businesses = memberships.map((m) => {
      const b = m.businessId as any;
      return {
        id: b._id,
        name: b.name,
        legalName: b.legalName,
        businessType: b.businessType,
        gstin: b.gstin,
        pan: b.pan,
        city: b.city,
        state: b.state,
        financialYear: b.financialYear,
        currency: b.currency,
        role: m.role,
        permissions: m.permissions,
        isDemo: b.isDemo,
      };
    });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
      businesses,
    };
  }

  private static generateToken(user: IUser): string {
    return jwt.sign(
      { sub: user._id.toString(), email: user.email },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as any }
    );
  }
}
