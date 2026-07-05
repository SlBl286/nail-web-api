import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/users/points?email=... - Lấy thông tin điểm tích lũy & lịch sử của khách hàng
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { error: "Vui lòng nhập Email cần tra cứu" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: {
        pointTransactions: {
          orderBy: {
            createdAt: "desc",
          },
        },
        bookings: {
          include: {
            service: true,
            staff: true,
          },
          orderBy: {
            dateTime: "desc",
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Không tìm thấy thông tin thành viên với email này. Vui lòng kiểm tra lại!" },
        { status: 404 }
      );
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error fetching user points:", error);
    return NextResponse.json(
      { error: "Không thể lấy thông tin điểm tích lũy" },
      { status: 500 }
    );
  }
}
