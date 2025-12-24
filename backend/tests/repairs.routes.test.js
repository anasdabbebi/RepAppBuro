import path from "path";
import os from "os";
import { promises as fs } from "fs";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const dataFilePath = path.join(os.tmpdir(), `repapp-tests-${process.pid}.json`);
process.env.REPAIRS_DATA_FILE = dataFilePath;

const { default: app } = await import("../src/app.js");

const buildAuthHeaders = (role) => ({
  "x-user-id": `${role.toLowerCase()}-tester`,
  "x-user-role": role,
});

const buildRepairPayload = (overrides = {}) => ({
  clientName: "Test Client",
  clientPhone: "0600000000",
  deviceBrand: "Brand",
  deviceModel: "Model",
  depositDate: new Date().toISOString(),
  expectedReturnDate: new Date(Date.now() + 86400000).toISOString(),
  ...overrides,
});

async function createRepairForTests() {
  const res = await request(app)
    .post("/api/repairs")
    .set(buildAuthHeaders("ADMIN"))
    .send(buildRepairPayload());
  expect(res.status).toBe(201);
  return res.body;
}

beforeAll(async () => {
  try {
    await fs.unlink(dataFilePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
});

afterAll(async () => {
  try {
    await fs.unlink(dataFilePath);
  } catch {
    // ignore cleanup errors
  }
});

describe("GET /api/repairs", () => {
  it("refuses requests without headers", async () => {
    const res = await request(app).get("/api/repairs");
    expect(res.status).toBe(401);
  });

  it.each([
    ["RSC", 200],
    ["TECH", 200],
    ["RESP", 200],
    ["ADMIN", 200],
    ["GUEST", 403],
  ])("returns %s with status %s", async (role, expectedStatus) => {
    const res = await request(app)
      .get("/api/repairs")
      .set(buildAuthHeaders(role));
    expect(res.status).toBe(expectedStatus);
  });
});

describe("POST /api/repairs", () => {
  it.each([
    ["RSC", 201],
    ["RESP", 201],
    ["ADMIN", 201],
    ["TECH", 403],
    ["GUEST", 403],
  ])("returns %s for %s", async (role, expectedStatus) => {
    const res = await request(app)
      .post("/api/repairs")
      .set(buildAuthHeaders(role))
      .send(buildRepairPayload());
    expect(res.status).toBe(expectedStatus);
  });
});

describe("PUT /api/repairs/:id", () => {
  it.each([
    ["RSC", 200],
    ["TECH", 200],
    ["RESP", 200],
    ["ADMIN", 200],
    ["GUEST", 403],
  ])("returns %s for %s", async (role, expectedStatus) => {
    const repair = await createRepairForTests();
    const res = await request(app)
      .put(`/api/repairs/${repair._id}`)
      .set(buildAuthHeaders(role))
      .send({ status: "TERMINE" });
    expect(res.status).toBe(expectedStatus);
  });
});

describe("DELETE /api/repairs/:id", () => {
  it.each([
    ["RESP", 200],
    ["ADMIN", 200],
    ["RSC", 403],
    ["TECH", 403],
    ["GUEST", 403],
  ])("returns %s for %s", async (role, expectedStatus) => {
    const repair = await createRepairForTests();
    const res = await request(app)
      .delete(`/api/repairs/${repair._id}`)
      .set(buildAuthHeaders(role));
    expect(res.status).toBe(expectedStatus);
  });
});
