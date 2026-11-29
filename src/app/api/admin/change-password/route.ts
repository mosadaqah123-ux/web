import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  adminCookieOptions,
  createSessionToken,
  getAdminSession,
  hashPassword,
  verifyAdminCredentials,
} from "@/lib/auth";
import { saveAdminAuth } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "انتهت جلستك، يرجى تسجيل الدخول مجدداً." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      currentPassword?: unknown;
      newPassword?: unknown;
      newUsername?: unknown;
    };

    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    const rawUsername = typeof body.newUsername === "string" ? body.newUsername.trim() : "";
    const finalUsername = rawUsername || session.username;

    if (!currentPassword) {
      return NextResponse.json(
        { error: "يرجى إدخال كلمة المرور الحالية للتأكيد." },
        { status: 400 }
      );
    }

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { error: "كلمة المرور الجديدة يجب أن تتكون من 6 أحرف أو أرقام على الأقل." },
        { status: 400 }
      );
    }

    // Verify current password against session username
    const isCurrentValid = await verifyAdminCredentials(session.username, currentPassword);
    if (!isCurrentValid) {
      return NextResponse.json(
        { error: "كلمة المرور الحالية غير صحيحة." },
        { status: 400 }
      );
    }

    // Hash new password
    const { hash, salt } = hashPassword(newPassword);

    // Save to storage (PostgreSQL or local JSON)
    await saveAdminAuth({
      username: finalUsername,
      passwordHash: hash,
      salt: salt,
    });

    // Refresh cookie with updated username/session
    const newToken = createSessionToken(finalUsername);
    const response = NextResponse.json({
      ok: true,
      username: finalUsername,
      message: "تم تحديث كلمة المرور وبيانات الدخول بنجاح.",
    });
    response.cookies.set(ADMIN_COOKIE_NAME, newToken, adminCookieOptions);
    return response;
  } catch (err) {
    console.error("Error changing admin password:", err);
    return NextResponse.json(
      { error: "حدث خطأ أثناء حفظ كلمة المرور الجديدة. يرجى المحاولة لاحقاً." },
      { status: 500 }
    );
  }
}
