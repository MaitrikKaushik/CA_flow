import mongoose, { Document, Schema, Types } from 'mongoose';

export interface INotification extends Document {
  businessId: Types.ObjectId;
  userId?: Types.ObjectId;
  title: string;
  message: string;
  type: 'ALERT' | 'INFO' | 'WARNING';
  read: boolean;
  timestamp: string;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['ALERT', 'INFO', 'WARNING'], default: 'INFO' },
    read: { type: Boolean, default: false },
    timestamp: { type: String, required: true },
  },
  { timestamps: true }
);

notificationSchema.index({ businessId: 1, read: 1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
