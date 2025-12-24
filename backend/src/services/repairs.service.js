import { Repair } from "../models/repair.model.js";
import {
  listRepairs as listFromStore,
  createRepair as createInStore,
  updateRepair as updateInStore,
  deleteRepair as deleteInStore,
  findRepairById as findInStore,
  findRepairByTicket as findTicketInStore,
  repairStatuses,
} from "../store/repairsStore.js";

const useMongo = process.env.USE_MONGO === "true";

function sanitizeDoc(doc) {
  if (!doc) return null;
  if (typeof doc.toObject === "function") {
    return doc.toObject({ versionKey: false });
  }
  return { ...doc };
}

function buildTicketNumber(baseNumber) {
  return `RAD-${String(baseNumber).padStart(3, "0")}`;
}

export const availableStatuses = repairStatuses;

export async function listRepairs() {
  if (useMongo) {
    const docs = await Repair.find().sort({ createdAt: -1 }).lean();
    return docs;
  }
  return listFromStore();
}

export async function createRepair(payload) {
  if (useMongo) {
    const count = await Repair.countDocuments();
    const ticketNumber = buildTicketNumber(count + 1);
    const doc = await Repair.create({ ...payload, ticketNumber });
    return sanitizeDoc(doc);
  }
  return createInStore(payload);
}

export async function updateRepair(id, payload) {
  if (useMongo) {
    const doc = await Repair.findByIdAndUpdate(id, payload, { new: true });
    return sanitizeDoc(doc);
  }
  return updateInStore(id, payload);
}

export async function deleteRepair(id) {
  if (useMongo) {
    const doc = await Repair.findByIdAndDelete(id);
    return Boolean(doc);
  }
  return deleteInStore(id);
}

export async function getRepairById(id) {
  if (useMongo) {
    const doc = await Repair.findById(id).lean();
    return doc || null;
  }
  return findInStore(id);
}

export async function getRepairByTicket(ticketNumber) {
  if (useMongo) {
    const doc = await Repair.findOne({ ticketNumber }).lean();
    return doc || null;
  }
  return findTicketInStore(ticketNumber);
}
