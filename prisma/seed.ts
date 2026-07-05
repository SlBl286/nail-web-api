import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding started...");

  // 1. Clear existing data
  await prisma.pointTransaction.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.staff.deleteMany({});
  await prisma.service.deleteMany({});

  console.log("Cleaned up existing database records.");

  // 2. Create Users
  const admin = await prisma.user.create({
    data: {
      email: "admin@naillabor.com",
      name: "Nail Labor Admin",
      role: Role.ADMIN,
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "customer@gmail.com",
      name: "Nguyễn Khánh Vy",
      role: Role.CUSTOMER,
      points: 450,
    },
  });

  console.log(`Created admin: ${admin.email} and customer: ${customer.email}`);

  // 3. Create Services
  const sonGel = await prisma.service.create({
    data: {
      name: "Sơn Gel bền đẹp",
      price: 150000,
      duration: 45,
      description: "Sơn Gel nhập khẩu chất lượng cao, giữ màu bền đẹp từ 3-4 tuần.",
    },
  });

  const nailArt = await prisma.service.create({
    data: {
      name: "Nail Art Vẽ Tay",
      price: 250000,
      duration: 60,
      description: "Thiết kế vẽ móng nghệ thuật thủ công tinh tế bởi thợ lành nghề.",
    },
  });

  const dapBot = await prisma.service.create({
    data: {
      name: "Đắp bột Acrylic",
      price: 350000,
      duration: 90,
      description: "Đắp móng bột Acrylic chuyên nghiệp giúp tăng độ dài và độ cứng móng.",
    },
  });

  const chamSoc = await prisma.service.create({
    data: {
      name: "Chăm sóc da tay",
      price: 100000,
      duration: 30,
      description: "Tẩy tế bào chết, massage tay và dưỡng ẩm da mềm mịn.",
    },
  });

  const goMong = await prisma.service.create({
    data: {
      name: "Gỡ móng & dưỡng",
      price: 80000,
      duration: 20,
      description: "Tháo móng úp/bột an toàn kết hợp sơn dưỡng phục hồi móng.",
    },
  });

  console.log("Created 5 services.");

  // 4. Create Staff and link to Services
  const vyvy = await prisma.staff.create({
    data: {
      name: "Vy Vy",
      roleDescription: "Chuyên Vẽ Nghệ Thuật",
      rating: 4.9,
      services: {
        connect: [{ id: sonGel.id }, { id: nailArt.id }],
      },
    },
  });

  const truclinh = await prisma.staff.create({
    data: {
      name: "Trúc Linh",
      roleDescription: "Chuyên Đắp Bột/Gel",
      rating: 5.0,
      services: {
        connect: [{ id: sonGel.id }, { id: dapBot.id }, { id: goMong.id }],
      },
    },
  });

  const minhthu = await prisma.staff.create({
    data: {
      name: "Minh Thư",
      roleDescription: "Chuyên Chăm Sóc Da",
      rating: 4.8,
      services: {
        connect: [{ id: chamSoc.id }, { id: goMong.id }],
      },
    },
  });

  console.log(`Created staff: ${vyvy.name}, ${truclinh.name}, ${minhthu.name}`);
  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
