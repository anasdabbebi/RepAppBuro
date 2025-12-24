import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_DATA_DIR = path.resolve(__dirname, "../../data");
const DEFAULT_DATA_FILE = path.join(DEFAULT_DATA_DIR, "repairs.json");

const DATA_FILE = process.env.REPAIRS_DATA_FILE
  ? path.resolve(process.env.REPAIRS_DATA_FILE)
  : DEFAULT_DATA_FILE;
const DATA_DIR = path.dirname(DATA_FILE);

const STATUS_VALUES = [
  "EN_COURS",
  "EN_ATTENTE_PIECE",
  "TERMINE",
  "A_FACTURER",
  "LIVRE",
  "ANNULE",
];

let cache;

async function ensureStore() {
  if (cache) return cache;

  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    cache = JSON.parse(raw);
    if (!Array.isArray(cache.repairs)) {
      cache.repairs = [];
    }
    cache.sequence = Number(cache.sequence || cache.repairs.length);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    cache = buildSeedData();
    await persist();
  }

  return cache;
}

function buildSeedData() {
  const now = new Date();
  const baseDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  const seeds = [
    {
      ticketNumber: "RAD-001",
      clientName: "Ahmed Ben Ali",
      clientPhone: "0611223344",
      deviceBrand: "Samsung",
      deviceModel: "Galaxy S22",
      depositDate: shiftDays(baseDate, -2),
      expectedReturnDate: shiftDays(baseDate, 3),
      status: "EN_COURS",
      description: "Ecran fissure et tactile instable.",
      notes: "Piece commandee.",
      technician: "tech1",
      partsCost: 120,
      laborHours: 1.5,
      laborRate: 45,
    },
    {
      ticketNumber: "RAD-002",
      clientName: "Fatma Zahra",
      clientPhone: "0699887766",
      deviceBrand: "Apple",
      deviceModel: "iPhone 15",
      depositDate: shiftDays(baseDate, -5),
      expectedReturnDate: shiftDays(baseDate, -1),
      status: "A_FACTURER",
      description: "Remplacement batterie + nettoyage port.",
      notes: "Tester chargeur client.",
      technician: "resp1",
      partsCost: 90,
      laborHours: 1.2,
      laborRate: 60,
    },
    {
      ticketNumber: "RAD-003",
      clientName: "SAS DigitCom",
      clientPhone: "0522445566",
      deviceBrand: "Xiaomi",
      deviceModel: "Mi 11",
      depositDate: shiftDays(baseDate, -10),
      expectedReturnDate: shiftDays(baseDate, -4),
      status: "TERMINE",
      description: "Carte mere oxydee.",
      notes: "Attente validation client",
      technician: "tech2",
      partsCost: 180,
      laborHours: 2.5,
      laborRate: 55,
    },
  ].map((item) => ({
    ...item,
    _id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  return {
    sequence: seeds.length,
    repairs: seeds,
  };
}

function shiftDays(baseDate, delta) {
  const copy = new Date(baseDate);
  copy.setUTCDate(copy.getUTCDate() + delta);
  return copy.toISOString();
}

async function persist() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    DATA_FILE,
    JSON.stringify(cache, null, 2),
    "utf-8"
  );
}

function normalizeStatus(status) {
  if (STATUS_VALUES.includes(status)) return status;
  return "EN_COURS";
}

function sanitizeNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? Number(num.toFixed(2)) : 0;
}

function sanitizePayload(payload = {}) {
  return {
    clientName: payload.clientName?.trim() || "",
    clientPhone: payload.clientPhone?.trim() || "",
    deviceBrand: payload.deviceBrand?.trim() || "",
    deviceModel: payload.deviceModel?.trim() || "",
    depositDate: payload.depositDate
      ? new Date(payload.depositDate).toISOString()
      : new Date().toISOString(),
    expectedReturnDate: payload.expectedReturnDate
      ? new Date(payload.expectedReturnDate).toISOString()
      : new Date().toISOString(),
    status: normalizeStatus(payload.status),
    description: payload.description?.trim() || "",
    notes: payload.notes?.trim() || "",
    technician: payload.technician?.trim() || "",
    partsCost: sanitizeNumber(payload.partsCost),
    laborHours: sanitizeNumber(payload.laborHours),
    laborRate: sanitizeNumber(payload.laborRate) || 45,
  };
}

export async function listRepairs() {
  const store = await ensureStore();
  return [...store.repairs].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

export async function createRepair(payload) {
  const store = await ensureStore();
  const nextSequence = (store.sequence || 0) + 1;
  const ticketNumber = `RAD-${String(nextSequence).padStart(3, "0")}`;
  const timestamps = new Date().toISOString();
  const sanitized = sanitizePayload(payload);

  const repair = {
    _id: crypto.randomUUID(),
    ticketNumber,
    ...sanitized,
    createdAt: timestamps,
    updatedAt: timestamps,
  };

  store.sequence = nextSequence;
  store.repairs.unshift(repair);
  await persist();
  return repair;
}

export async function findRepairById(id) {
  const store = await ensureStore();
  return store.repairs.find((repair) => repair._id === id) || null;
}

export async function findRepairByTicket(ticketNumber) {
  if (!ticketNumber) return null;
  const store = await ensureStore();
  return (
    store.repairs.find(
      (repair) => repair.ticketNumber.toUpperCase() === ticketNumber.toUpperCase()
    ) || null
  );
}

export async function updateRepair(id, payload) {
  const store = await ensureStore();
  const index = store.repairs.findIndex((repair) => repair._id === id);
  if (index === -1) return null;

  const sanitized = sanitizePayload({
    ...store.repairs[index],
    ...payload,
  });

  const updated = {
    ...store.repairs[index],
    ...sanitized,
    updatedAt: new Date().toISOString(),
  };

  store.repairs[index] = updated;
  await persist();
  return updated;
}

export async function deleteRepair(id) {
  const store = await ensureStore();
  const before = store.repairs.length;
  store.repairs = store.repairs.filter((repair) => repair._id !== id);
  if (store.repairs.length === before) return false;
  await persist();
  return true;
}

export const repairStatuses = STATUS_VALUES;
