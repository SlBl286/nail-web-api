import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/staff - Lấy danh sách nhân viên
export async function GET() {
  try {
    const staff = await prisma.staff.findMany({
      include: {
        services: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
    return NextResponse.json(staff);
  } catch (error) {
    console.error("Error fetching staff:", error);
    return NextResponse.json(
      { error: "Không thể lấy danh sách nhân viên" },
      { status: 500 }
    );
  }
}

// POST /api/staff - Thêm nhân viên mới (Admin)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, avatar, roleDescription, rating, serviceIds } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Thiếu thông tin bắt buộc (tên)" },
        { status: 400 }
      );
    }

    // Connect to services if serviceIds are provided
    const connectServices = Array.isArray(serviceIds)
      ? serviceIds.map((id: string) => ({ id }))
      : [];

    const newStaff = await prisma.staff.create({
      data: {
        name,
        avatar,
        roleDescription,
        rating: rating ? parseFloat(rating) : 5.0,
        services: {
          connect: connectServices,
        },
      },
      include: {
        services: true,
      },
    });

    return NextResponse.json(newStaff, { status: 201 });
  } catch (error) {
    console.error("Error creating staff:", error);
    return NextResponse.json(
      { error: "Không thể thêm nhân viên mới" },
      { status: 500 }
    );
  }
}
