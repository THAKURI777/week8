const crypto = require('node:crypto');
const mongoose = require('mongoose');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const UserDoc = mongoose.model('User', userSchema);

function toPublicUser(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    createdAt: doc.createdAt.toISOString(),
  };
}

const User = {
  async findByEmail(email) {
    return UserDoc.findOne({ email: email.toLowerCase().trim() });
  },
  async create({ name, email, password }) {
    const created = await UserDoc.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: hashPassword(password),
    });
    return toPublicUser(created);
  },
  async verifyCredentials(email, password) {
    const doc = await this.findByEmail(email);
    if (!doc || !verifyPassword(password, doc.passwordHash)) return null;
    return toPublicUser(doc);
  },
};

module.exports = User;
