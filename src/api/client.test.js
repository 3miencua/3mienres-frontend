import { describe, it, expect, vi, beforeEach } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), delete: vi.fn() }));
vi.mock("@/services/api", () => ({ default: http }));

const { get, page, post, del, all } = await import("./client");

beforeEach(() => vi.clearAllMocks());

describe("api/client", () => {
  it("get trả về data", async () => {
    http.get.mockResolvedValue({ data: { data: { id: 1 } } });
    expect(await get("/x", { a: 1 })).toEqual({ id: 1 });
    expect(http.get).toHaveBeenCalledWith("/x", { params: { a: 1 } });
  });

  it("page trả về { items, meta } và có giá trị mặc định", async () => {
    http.get.mockResolvedValue({ data: { data: [1], meta: { total: 1 } } });
    expect(await page("/x")).toEqual({ items: [1], meta: { total: 1 } });
    http.get.mockResolvedValue({ data: {} });
    expect(await page("/x")).toEqual({ items: [], meta: {} });
  });

  it("post/del trả về { data, message }", async () => {
    http.post.mockResolvedValue({ data: { data: { id: 2 }, message: "OK" } });
    expect(await post("/x", { a: 1 })).toEqual({ data: { id: 2 }, message: "OK" });
    http.delete.mockResolvedValue({ data: { message: "Đã xóa" } });
    expect(await del("/x/1")).toEqual({ data: undefined, message: "Đã xóa" });
  });

  it("all lấy hết các trang với limit 100", async () => {
    http.get
      .mockResolvedValueOnce({ data: { data: [1, 2], meta: { totalPages: 3 } } })
      .mockResolvedValueOnce({ data: { data: [3], meta: { totalPages: 3 } } })
      .mockResolvedValueOnce({ data: { data: [4], meta: { totalPages: 3 } } });
    expect(await all("/x", { date: "d" })).toEqual([1, 2, 3, 4]);
    expect(http.get).toHaveBeenCalledTimes(3);
    expect(http.get).toHaveBeenLastCalledWith("/x", { params: { date: "d", page: 3, limit: 100 } });
  });

  it("all dừng sau 1 trang khi không có meta", async () => {
    http.get.mockResolvedValue({ data: { data: [1] } });
    expect(await all("/x")).toEqual([1]);
    expect(http.get).toHaveBeenCalledTimes(1);
  });
});
