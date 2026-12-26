// Quy tắc tài khoản, hàm thuần (test: npm run test:auth).

/** Supabase cần địa chỉ email. Đuôi .invalid không tồn tại, nên không ai nhận được thư đặt lại mật khẩu thay chủ tài khoản */
const DOMAIN = 'golf-louis.invalid';
export const PASSWORD_MIN = 8;

export const cleanUsername = (s: string) => s.trim().toLowerCase();
export const usernameToEmail = (name: string) => `${cleanUsername(name)}@${DOMAIN}`;

export function usernameError(name: string) {
  const n = cleanUsername(name);
  if (n.length < 3 || n.length > 30) return 'Tên tài khoản cần từ 3 đến 30 ký tự.';
  if (!/^[a-z0-9]+(?:[._][a-z0-9]+)*$/.test(n)) return 'Tên tài khoản chỉ gồm chữ không dấu, số, dấu chấm và gạch dưới, ví dụ: minh.golf';
  return null;
}

export function passwordError(password: string, repeat: string) {
  if (password.length < PASSWORD_MIN) return `Mật khẩu cần ít nhất ${PASSWORD_MIN} ký tự.`;
  // Máy chủ băm bằng bcrypt, chỉ nhận tối đa 72 byte
  if (new TextEncoder().encode(password).length > 72) return 'Mật khẩu quá dài.';
  if (password !== repeat) return 'Hai lần nhập mật khẩu chưa giống nhau.';
  return null;
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Sai tên tài khoản hoặc mật khẩu.',
  user_already_exists: 'Tên tài khoản này đã có người dùng. Hãy chọn tên khác.',
  email_exists: 'Tên tài khoản này đã có người dùng. Hãy chọn tên khác.',
  weak_password: 'Mật khẩu quá dễ đoán. Hãy chọn mật khẩu khác.',
  same_password: 'Mật khẩu mới phải khác mật khẩu cũ.',
  over_request_rate_limit: 'Bạn thử quá nhiều lần. Hãy đợi vài phút rồi thử lại.',
  user_banned: 'Tài khoản đang bị khóa. Hãy liên hệ học viện.',
  signup_disabled: 'Học viện đang tạm ngừng nhận tài khoản mới.',
  reauthentication_needed: 'Hãy đăng xuất, đăng nhập lại rồi đổi mật khẩu.',
};

export function authMessage(e: unknown) {
  const { code, name } = (e ?? {}) as { code?: string; name?: string };
  if (code && MESSAGES[code]) return MESSAGES[code];
  if (name === 'AuthRetryableFetchError') return 'Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.';
  return 'Có lỗi xảy ra. Hãy thử lại sau.';
}
