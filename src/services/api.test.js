import { describe, it, expect, vi, beforeEach } from "vitest";
import { AxiosError } from "axios";

vi.mock("./socket", () => ({ reconnectSocket: vi.fn() }));

const { default: api, ApiError, errorMessage } = await import("./api");

// Adapter giả: ghi lại request và trả về response định sẵn (status >= 400 → lỗi như axios thật)
let lastConfig;
const respond = (status, data) => {
  api.defaults.adapter = async (config) => {
    lastConfig = config;
    const res = { status, data, headers: {}, config, statusText: "" };
    if (status >= 400) throw new AxiosError("fail", "ERR_BAD_RESPONSE", config, null, res);
    return res;
  };
};

beforeEach(() => {
  localStorage.clear();
  lastConfig = undefined;
});

describe("services/api", () => {
  it("đổi body và params sang snake_case, response sang camelCase", async () => {
    respond(200, { success: true, data: { customer_name: "An" } });
    const res = await api.post("/x", { guestCount: 2 }, { params: { pageSize: 5 } });
    expect(JSON.parse(lastConfig.data)).toEqual({ guest_count: 2 });
    expect(lastConfig.params).toEqual({ page_size: 5 });
    expect(res.data.data).toEqual({ customerName: "An" });
  });

  it("gắn Bearer token nếu có", async () => {
    localStorage.setItem("token", "abc");
    respond(200, { success: true, data: null });
    await api.get("/x");
    expect(lastConfig.headers.Authorization).toBe("Bearer abc");
  });

  it("chuẩn hóa lỗi backend thành ApiError", async () => {
    respond(404, {
      success: false,
      error: { code: "RESERVATION_NOT_FOUND", message: "Không tìm thấy đơn", details: { field_name: "code" } },
    });
    const err = await api.get("/x").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 404, code: "RESERVATION_NOT_FOUND", message: "Không tìm thấy đơn" });
    expect(err.details).toEqual({ fieldName: "code" });
    expect(err.response.status).toBe(404);
    expect(errorMessage(err)).toBe("Không tìm thấy đơn");
  });

  it("lỗi không có body → mã HTTP_<status> và câu mặc định", async () => {
    respond(500, "Internal error");
    const err = await api.get("/x").catch((e) => e);
    expect(err.code).toBe("HTTP_500");
    expect(err.message).toBeTruthy();
  });

  it("mất mạng → NETWORK_ERROR", async () => {
    api.defaults.adapter = async (config) => {
      throw new AxiosError("Network Error", "ERR_NETWORK", config);
    };
    const err = await api.get("/x").catch((e) => e);
    expect(err.code).toBe("NETWORK_ERROR");
  });

  it("errorMessage chịu được giá trị lạ", () => {
    expect(errorMessage(new Error("x"))).toBe("x");
    expect(errorMessage(null)).toBe("");
  });
});
