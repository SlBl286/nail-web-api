import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [servicesCount, staffCount, usersCount] = await Promise.all([
      prisma.service.count(),
      prisma.staff.count(),
      prisma.user.count(),
    ]);

    return NextResponse.json({
      status: "ok",
      message: "Nail Salon API is running",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      database: {
        status: "connected",
        counts: {
          services: servicesCount,
          staff: staffCount,
          users: usersCount,
        },
      },
    });
  } catch (error) {
    console.error("Database connection error in health check:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "API is running but database is unreachable",
        timestamp: new Date().toISOString(),
        version: "1.0.0",
        database: {
          status: "disconnected",
          error: error instanceof Error ? error.message : String(error),
        },
      },
      { status: 500 }
    );
  }
}
