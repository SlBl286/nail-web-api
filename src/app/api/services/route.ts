import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/services - Lấy danh sách dịch vụ
export async function GET() {
  try {
    const services = await prisma.service.findMany({
      include: {
        staff: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
    return NextResponse.json(services);
  } catch (error) {
    console.error("Error fetching services:", error);
    return NextResponse.json(
      { error: "Không thể lấy danh sách dịch vụ" },
      { status: 500 }
    );
  }
}

// POST /api/services - Thêm dịch vụ mới (Admin)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, price, duration, description, image } = body;

    if (!name || !price || !duration) {
      return NextResponse.json(
        { error: "Thiếu thông tin bắt buộc (tên, giá, thời lượng)" },
        { status: 400 }
      );
    }

    const newService = await prisma.service.create({
      data: {
        name,
        price: parseInt(price),
        duration: parseInt(duration),
        description,
        image,
      },
    });

    return NextResponse.json(newService, { status: 201 });
  } catch (error) {
    console.error("Error creating service:", error);
    return NextResponse.json(
      { error: "Không thể tạo dịch vụ mới" },
      { status: 500 }
    );
  }
}
