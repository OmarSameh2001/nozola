import { NextRequest, NextResponse } from 'next/server';
import User, { IUser } from './model';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/app/(backend)/_lib/db';
import { randomToken, hashToken } from '@/app/(backend)/_lib/tokens';
import { notify } from '@/app/(backend)/_lib/notify';
import { verifyActiveAuth } from '@/app/(backend)/_middleware/activeUser';
import Place from '@/app/(backend)/api/place/model';
import { Types } from 'mongoose';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

export interface JWTPayload {
  id: string;
  type: 'user' | 'owner' | 'admin';
}

export const generateRefreshToken = (user: IUser) => {
  return jwt.sign(
    { id: user._id.toString() },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};
// Generate JWT Token
export const generateAccessToken = (user: IUser): string => {
  return jwt.sign(
    {
      id: user._id.toString(),
      type: user.type,
    },
    JWT_SECRET,
    { expiresIn: '1d' }
  );
};
export const refreshAccessToken = async (req: NextRequest) => {
  try {
    await connectDB();

    const refreshToken = req.cookies.get('refreshToken')?.value;
    if (!refreshToken) {
      return NextResponse.json({ error: 'No refresh token' }, { status: 401 });
    }

    const decoded = jwt.verify(
      refreshToken,
      JWT_SECRET
    ) as { id: string };

    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== refreshToken) {
      return NextResponse.json({ error: 'Invalid refresh token' }, { status: 403 });
    }

    if (user.status === 'banned') {
      const res = NextResponse.json(
        {
          error: 'Account banned',
          reason: user.banReason || 'Your account has been suspended.',
          bannedAt: user.bannedAt,
        },
        { status: 403 }
      );
      res.cookies.delete('refreshToken');
      return res;
    }

    const newAccessToken = generateAccessToken(user);
    return NextResponse.json(
      {
        accessToken: newAccessToken,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: 'Refresh token expired' },
      { status: 403 }
    );
  }
};


// Register User
export const registerUser = async (req: NextRequest) => {
  try {
    await connectDB();

    const { email, password, name, type } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Please provide all required fields' },
        { status: 400 }
      );
    }

    // Only 'user' or 'owner' may be chosen at registration — admin is never self-assignable.
    const requestedType = type === 'owner' ? 'owner' : 'user';

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 409 }
      );
    }

    // Email verification token (send plaintext to user, store hash)
    const verifyToken = randomToken();
    const verifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Create user
    const user = new User({
      email,
      password,
      name,
      type: requestedType,
      emailVerifyToken: hashToken(verifyToken),
      emailVerifyExpires: verifyExpires,
    });
    await user.save();

    await notify(
      { id: user._id.toString(), email: user.email, name: user.name },
      'email.verify',
      { token: verifyToken, expires: verifyExpires }
    );

    // Generate token
    const token = generateAccessToken(user);

    return NextResponse.json(
      {
        message: 'User registered successfully. Check your email to verify.',
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          type: user.type,
          emailVerified: user.emailVerified,
        },
        token,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
};

// Login User
export const loginUser = async (req: NextRequest) => {
  try {
    await connectDB();

    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Please provide email and password' },
        { status: 400 }
      );
    }

    // Find user and select password + refreshToken
    const user = await User.findOne({ email }).select('+password +refreshToken');
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Compare passwords
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    if (user.status === 'banned') {
      return NextResponse.json(
        {
          error: 'Account banned',
          reason: user.banReason || 'Your account has been suspended.',
          bannedAt: user.bannedAt,
        },
        { status: 403 }
      );
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await User.updateOne({ _id: user._id }, { refreshToken });

    // Response
    const res = NextResponse.json(
      {
        message: 'Login successful',
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          type: user.type,
        },
        accessToken,
      },
      { status: 200 }
    );

    // Set refresh token as httpOnly cookie ✅
    res.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/user/refresh',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return res;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
};

// Get All Users (Admin only)
export const getAllUsers = async (req: NextRequest) => {
  try {
    await connectDB();

    const users = await User.find().select('-password');

    return NextResponse.json(
      {
        message: 'Users fetched successfully',
        users,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
};

// Get User by ID
export const getUserById = async (req: NextRequest, userId: string) => {
  try {
    await connectDB();

    const user = await User.findById(userId).select('-password');

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'User fetched successfully',
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
};

// Update User
export const updateUser = async (
  req: NextRequest,
  userId: string
) => {
  try {
    await connectDB();

    const { name, email } = await req.json();

    const user = await User.findByIdAndUpdate(
      userId,
      { name, email },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'User updated successfully',
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
};

// Change User Type (Admin only)
export const changeUserType = async (
  req: NextRequest,
  userId: string
) => {
  try {
    await connectDB();

    const { type } = await req.json();

    if (!['user', 'owner', 'admin'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid user type' },
        { status: 400 }
      );
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { type },
      { new: true }
    ).select('-password');

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'User type updated successfully',
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Change user type error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
};

// Delete User (Admin only)
export const deleteUser = async (req: NextRequest, userId: string) => {
  try {
    await connectDB();

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'User deleted successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
};

// ------------------------- FAVORITES -------------------------

export const listFavorites = async (req: NextRequest) => {
  const auth = await verifyActiveAuth(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(parseInt(sp.get('page') || '1'), 1);
    const limit = Math.max(parseInt(sp.get('limit') || '20'), 1);
    const skip = (page - 1) * limit;

    const result = await User.aggregate<{
      items: unknown[];
      total: { count: number }[];
    }>([
      { $match: { _id: new Types.ObjectId(auth.userId) } },
      { $project: { favorites: 1 } },
      {
        $lookup: {
          from: 'places',
          localField: 'favorites',
          foreignField: '_id',
          as: 'places',
        },
      },
      { $unwind: '$places' },
      { $match: { 'places.status': 'approved' } },
      {
        $project: {
          _id: '$places._id',
          name: '$places.name',
          category: '$places.category',
          logoUrl: '$places.logoUrl',
          images: '$places.images',
          address: '$places.address',
          location: '$places.location',
          rating: '$places.rating',
          createdAt: '$places.createdAt',
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          items: [{ $skip: skip }, { $limit: limit }],
          total: [{ $count: 'count' }],
        },
      },
    ]);

    const first = result[0] ?? { items: [], total: [] };
    const total = first.total[0]?.count ?? 0;
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      { items: first.items, total, totalPages, hasNextPage: page < totalPages },
      { status: 200 }
    );
  } catch (error) {
    console.error('List favorites error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};

export const addFavorite = async (req: NextRequest, placeId: string) => {
  const auth = await verifyActiveAuth(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    if (!Types.ObjectId.isValid(placeId)) {
      return NextResponse.json({ error: 'Invalid place id' }, { status: 400 });
    }

    const place = await Place.findById(placeId).select('_id status');
    if (!place || place.status !== 'approved') {
      return NextResponse.json({ error: 'Place not found' }, { status: 404 });
    }

    await User.updateOne(
      { _id: auth.userId },
      { $addToSet: { favorites: place._id } }
    );

    return NextResponse.json({ message: 'Added to favorites' }, { status: 200 });
  } catch (error) {
    console.error('Add favorite error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};

export const removeFavorite = async (req: NextRequest, placeId: string) => {
  const auth = await verifyActiveAuth(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    if (!Types.ObjectId.isValid(placeId)) {
      return NextResponse.json({ error: 'Invalid place id' }, { status: 400 });
    }

    await User.updateOne(
      { _id: auth.userId },
      { $pull: { favorites: new Types.ObjectId(placeId) } }
    );

    return NextResponse.json({ message: 'Removed from favorites' }, { status: 200 });
  } catch (error) {
    console.error('Remove favorite error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};

// Verify email (token from link)
export const verifyEmail = async (req: NextRequest) => {
  try {
    await connectDB();
    const token = req.nextUrl.searchParams.get('token');
    if (!token) {
      return NextResponse.json({ error: 'Token required' }, { status: 400 });
    }

    const hashed = hashToken(token);
    const user = await User.findOne({
      emailVerifyToken: hashed,
      emailVerifyExpires: { $gt: new Date() },
    }).select('+emailVerifyToken +emailVerifyExpires');

    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 });
    }

    user.emailVerified = true;
    user.emailVerifyToken = undefined;
    user.emailVerifyExpires = undefined;
    await user.save();

    return NextResponse.json({ message: 'Email verified' }, { status: 200 });
  } catch (error) {
    console.error('Verify email error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};

// Resend verification email
export const resendVerifyEmail = async (req: NextRequest) => {
  try {
    await connectDB();
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    const user = await User.findById(decoded.id);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    if (user.emailVerified) {
      return NextResponse.json({ message: 'Already verified' }, { status: 200 });
    }

    const verifyToken = randomToken();
    user.emailVerifyToken = hashToken(verifyToken);
    user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    await notify(
      { id: user._id.toString(), email: user.email, name: user.name },
      'email.verify',
      { token: verifyToken, expires: user.emailVerifyExpires }
    );

    return NextResponse.json({ message: 'Verification email sent' }, { status: 200 });
  } catch (error) {
    console.error('Resend verify error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};

// Forgot password — generic response to prevent user enumeration
export const forgotPassword = async (req: NextRequest) => {
  try {
    await connectDB();
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      const token = randomToken();
      user.resetToken = hashToken(token);
      user.resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1h
      await user.save();

      await notify(
        { id: user._id.toString(), email: user.email, name: user.name },
        'email.reset-password',
        { token, expires: user.resetExpires }
      );
    }

    return NextResponse.json(
      { message: 'If an account exists for that email, a reset link has been sent.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};

// Reset password with token
export const resetPassword = async (req: NextRequest) => {
  try {
    await connectDB();
    const { token, newPassword } = await req.json();
    if (!token || !newPassword) {
      return NextResponse.json({ error: 'Token and newPassword required' }, { status: 400 });
    }

    const hashed = hashToken(token);
    const user = await User.findOne({
      resetToken: hashed,
      resetExpires: { $gt: new Date() },
    }).select('+resetToken +resetExpires +password');

    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 });
    }

    user.password = newPassword;
    user.resetToken = undefined;
    user.resetExpires = undefined;
    user.refreshToken = undefined; // force re-login on all sessions
    await user.save();

    return NextResponse.json({ message: 'Password updated' }, { status: 200 });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};

// Get Current User
export const getCurrentUser = async (req: NextRequest) => {
  try {
    await connectDB();

    const token = req.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'Current user fetched successfully',
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get current user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
};
