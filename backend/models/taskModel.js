const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    description: { type: String, default: null },
    isCompleted: { type: Boolean, default: false, index: true },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true }
);

const TaskDoc = mongoose.model('Task', taskSchema);

function toTask(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description ?? null,
    isCompleted: Boolean(doc.isCompleted),
    dueDate: doc.dueDate ? doc.dueDate.toISOString() : null,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

const Task = {
  async all(userId, completed) {
    const query = { userId };
    if (completed !== undefined) query.isCompleted = completed;
    const docs = await TaskDoc.find(query).sort({ createdAt: -1 });
    return docs.map(toTask);
  },
  async find(userId, id) {
    if (!isValidObjectId(id)) return null;
    const doc = await TaskDoc.findOne({ _id: id, userId });
    return toTask(doc);
  },
  async create(userId, fields) {
    const doc = await TaskDoc.create({
      userId,
      title: fields.title,
      description: fields.description ?? null,
      isCompleted: fields.isCompleted ?? false,
      dueDate: fields.dueDate ? new Date(fields.dueDate) : null,
    });
    return toTask(doc);
  },
  async update(userId, id, fields) {
    if (!isValidObjectId(id)) return null;
    const updatePayload = { ...fields };
    if (Object.hasOwn(updatePayload, 'dueDate')) {
      updatePayload.dueDate = updatePayload.dueDate ? new Date(updatePayload.dueDate) : null;
    }
    const doc = await TaskDoc.findOneAndUpdate(
      { _id: id, userId },
      { $set: updatePayload },
      { new: true, runValidators: true }
    );
    return toTask(doc);
  },
  async delete(userId, id) {
    if (!isValidObjectId(id)) return false;
    const result = await TaskDoc.deleteOne({ _id: id, userId });
    return result.deletedCount > 0;
  },
};

module.exports = Task;
