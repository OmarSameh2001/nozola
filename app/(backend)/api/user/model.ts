import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import bcryptjs from 'bcryptjs';

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  type: 'user' | 'owner' | 'admin';
  status: 'active' | 'banned';
  banReason?: string;
  bannedAt?: Date;
  emailVerified: boolean;
  emailVerifyToken?: string;
  emailVerifyExpires?: Date;
  resetToken?: string;
  resetExpires?: Date;
  favorites: Types.ObjectId[];
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 8,
      select: false,
      match: [
        /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
        'Password must be at least 8 characters long and contain at least one letter, one number, and one special character',
      ],
    },
    name: {
      type: String,
      required: [true, 'Please provide a name'],
    },
    type: {
      type: String,
      enum: ['user', 'owner', 'admin'],
      default: 'user',
    },
    status: {
      type: String,
      enum: ['active', 'banned'],
      default: 'active',
      index: true,
    },
    banReason: { type: String },
    bannedAt: { type: Date },
    emailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String, select: false, index: true },
    emailVerifyExpires: { type: Date, select: false },
    resetToken: { type: String, select: false, index: true },
    resetExpires: { type: Date, select: false },
    favorites: [{ type: Schema.Types.ObjectId, ref: 'Place' }],
    refreshToken: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    // next();
    return;
  }
  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    // next();
  } catch (error) {
    // next(error as Error);

  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (
  password: string
): Promise<boolean> {
  if (!password || !this.password) return false;
  return await bcryptjs.compare(password, this.password);
};

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', userSchema);

export default User;
