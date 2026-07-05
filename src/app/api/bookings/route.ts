import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/bookings - Lấy toàn bộ danh sách đặt lịch (Admin)
export async function GET() {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        customer: true,
        service: true,
        staff: true,
      },
      orderBy: {
        dateTime: "desc",
      },
    });
    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Không thể lấy danh sách lịch hẹn" },
      { status: 500 }
    );
  }
}

// POST /api/bookings - Khách hàng đặt lịch hẹn mới
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, name, serviceId, staffId, dateTime, note } = body;

    if (!email || !name || !serviceId || !dateTime) {
      return NextResponse.json(
        { error: "Thiếu thông tin đặt lịch bắt buộc (email, tên, dịch vụ, ngày giờ)" },
        { status: 400 }
      );
    }

    // 1. Tìm hoặc Tạo User (Khách hàng) dựa trên email
    const user = await prisma.user.upsert({
      where: { email },
      update: { name }, // Cập nhật tên nếu email đã có sẵn
      create: {
        email,
        name,
        points: 0,
      },
    });

    // 2. Tạo bản ghi Booking
    const booking = await prisma.booking.create({
      data: {
        customerId: user.id,
        serviceId,
        staffId: staffId || null, // Có thể để null nếu chọn "Auto-assign"
        dateTime: new Date(dateTime),
        note,
      },
      include: {
        customer: true,
        service: true,
        staff: true,
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: "Không thể thực hiện đặt lịch hẹn" },
      { status: 500 }
    );
  }
}
