import "dotenv/config";
import { getAdminAuth } from "../src/services/firebaseAdmin";
import { getErrorMessage } from "../src/utils/errorMessage";

async function main() {
  const targetEmail = (process.argv[2] || "kienle4456@gmail.com").trim().toLowerCase();
  if (!targetEmail || !targetEmail.includes("@")) {
    throw new Error("Email không hợp lệ.");
  }

  const auth = getAdminAuth();
  const user = await auth.getUserByEmail(targetEmail);
  const existingClaims = user.customClaims || {};

  await auth.setCustomUserClaims(user.uid, {
    ...existingClaims,
    admin: true,
  });

  console.log(`Đã cấp custom claim { admin: true } cho ${user.email} (uid: ${user.uid}).`);
  console.log("Người dùng cần đăng xuất và đăng nhập lại (hoặc làm mới ID token) để nhận claim mới.");
}

main().catch((err: unknown) => {
  console.error("Không thể gán quyền admin:", getErrorMessage(err));
  process.exit(1);
});
