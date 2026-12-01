// Đổi key giữa camelCase (trong code FE) và snake_case (JSON của API).
// Chỉ đổi KEY, không đổi giá trị. Giống quy tắc ở backend (app/core/http/case.js).

const toSnake = (key) => key.replace(/([a-z0-9])([A-Z])/g, (_, a, b) => `${a}_${b.toLowerCase()}`);
const toCamel = (key) => key.replace(/([a-z0-9])_([a-z0-9])/g, (_, a, b) => a + b.toUpperCase());

const isPlainObject = (v) => v !== null && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype;

function convertKeys(value, fn) {
  if (Array.isArray(value)) return value.map((v) => convertKeys(v, fn));
  if (!isPlainObject(value)) return value; // FormData, Blob, Date… giữ nguyên
  const out = {};
  for (const [k, v] of Object.entries(value)) out[fn(k)] = convertKeys(v, fn);
  return out;
}

export const camelizeKeys = (data) => convertKeys(data, toCamel);
export const snakeizeKeys = (data) => convertKeys(data, toSnake);
