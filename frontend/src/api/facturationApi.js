import api from "./http.js";

export async function fetchInvoices(params = {}) {
	const res = await api.get("/api/invoices", { params });
	return res.data || [];
}

export async function createInvoice(data) {
	const res = await api.post("/api/invoices", data);
	return res.data;
}

export async function updateInvoice(id, data) {
	const res = await api.put(`/api/invoices/${id}`, data);
	return res.data;
}

export async function deleteInvoice(id) {
	await api.delete(`/api/invoices/${id}`);
	return true;
}
