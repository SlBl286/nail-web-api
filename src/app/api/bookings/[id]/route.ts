import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BookingStatus, PointTransactionType } from "@prisma/client";

// PATCH /api/bookings/[id] - Cập nhật trạng thái cuộc hẹn (Admin)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !Object.values(BookingStatus).includes(status)) {
      return NextResponse.json(
        { error: "Trạng thái cập nhật không hợp lệ" },
        { status: 400 }
      );
    }

    // 1. Tìm thông tin cuộc hẹn cũ
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: true,
        service: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Không tìm thấy cuộc hẹn" },
        { status: 404 }
      );
    }

    const oldStatus = booking.status;
    const newStatus = status as BookingStatus;

    // 2. Cập nhật cuộc hẹn bằng Prisma Transaction
    const updatedBooking = await prisma.$transaction(async (tx) => {
      // Cập nhật trạng thái Booking
      const updated = await tx.booking.update({
        where: { id },
        data: { status: newStatus },
        include: {
          customer: true,
          service: true,
          staff: true,
        },
      });

      // Nếu trạng thái đổi sang COMPLETED và trước đó chưa phải COMPLETED, tiến hành cộng điểm
      if (newStatus === BookingStatus.COMPLETED && oldStatus !== BookingStatus.COMPLETED) {
        // Quy tắc: 1 điểm cho mỗi 10,000đ
        const pointsEarned = Math.floor(booking.service.price / 10000);

        if (pointsEarned > 0) {
          // Cộng điểm cho User
          await tx.user.update({
            where: { id: booking.customerId },
            data: {
              points: {
                increment: pointsEarned,
              },
            },
          });

          // Lưu lịch sử tích điểm
          await tx.pointTransaction.create({
            data: {
              userId: booking.customerId,
              points: pointsEarned,
              type: PointTransactionType.EARN,
              description: `Tích điểm hoàn thành dịch vụ: ${booking.service.name}`,
            },
          });
        }
      }

      return updated;
    });

    return NextResponse.json(updatedBooking);
  } catch (error) {
    console.error("Error updating booking status:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật cuộc hẹn" },
      { status: 500 }
    );
  }
}

// DELETE /api/bookings/[id] - Hủy cuộc hẹn (Admin hoặc Khách hàng)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const booking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Không tìm thấy cuộc hẹn để xóa" },
        { status: 404 }
      );
    }

    await prisma.booking.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Xóa cuộc hẹn thành công" });
  } catch (error) {
    console.error("Error deleting booking:", error);
    return NextResponse.json(
      { error: "Không thể xóa cuộc hẹn" },
      { status: 500 }
    );
  }
}
