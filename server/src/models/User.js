import mongoose from 'mongoose';

// FlixFusion: Schema for the top-level account. One User can own up to 5
// Profiles (the "Who's Watching?" screen), exactly like Netflix.
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // FlixFusion Auth: googleId is how we match a returning Google login
    // back to an existing account, without ever touching a password.
    googleId: {
      type: String,
      unique: true,
      sparse: true, // FlixFusion: sparse allows many docs with no googleId at all
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    // FlixFusion: References, not embedded sub-documents — see
    // docs/database-design.md for why Profiles live in their own collection.
    profiles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Profile',
      },
    ],
  },
  { timestamps: true } // FlixFusion: adds createdAt + updatedAt automatically
);

// FlixFusion: NO explicit userSchema.index({ email: 1 }) here — `unique:
// true` on the field above already creates that exact index under the
// hood. Declaring it a second time produced a real "duplicate schema
// index" warning from Mongoose the first time this code actually ran
// (caught while writing Step 17's tests) — a good concrete example of
// why running code, not just reading it, catches real bugs.

const User = mongoose.model('User', userSchema);
export default User;
