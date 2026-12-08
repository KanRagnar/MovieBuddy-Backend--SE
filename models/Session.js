import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Number, required: true },
  username: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 }
});

const Session = mongoose.model('Session', sessionSchema);
export default Session;
