import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create skills
  const skills = [
    'Bathroom Fitting',
    'Building',
    'Carpentry / Joinery',
    'Electrics',
    'Flooring',
    'Landscaping',
    'Heating / Gas Work',
    'Painting & Decorating',
    'Plastering',
    'Plumbing',
    'Roofing',
    'Tiling',
    'Kitchen Fitting',
    'Other',
  ];

  for (const skillName of skills) {
    await prisma.skill.upsert({
      where: { skillName },
      update: {},
      create: { skillName },
    });
  }
  console.log('✅ Skills created');

  // Create categories
  const categories = [
    'Residential',
    'Commercial',
    'Industrial',
    'Renovation',
    'New Build',
    'Extension',
    'Repair',
    'Maintenance',
  ];

  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log('✅ Categories created');

  // Create demo admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@naileddown.co.uk' },
    update: {},
    create: {
      email: 'admin@naileddown.co.uk',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      roles: ['ROLE_ADMIN', 'ROLE_TRADE'],
      isVerified: true,
      referralCode: 'ADMIN001',
    },
  });
  console.log('✅ Admin user created');

  // Create demo trade user
  const tradePassword = await bcrypt.hash('trade123', 12);
  const tradeUser = await prisma.user.upsert({
    where: { email: 'trade@naileddown.co.uk' },
    update: {},
    create: {
      email: 'trade@naileddown.co.uk',
      password: tradePassword,
      firstName: 'John',
      lastName: 'Builder',
      phoneNo: '07700900123',
      roles: ['ROLE_TRADE'],
      isVerified: true,
      referralCode: 'TRADE001',
    },
  });

  await prisma.trade.upsert({
    where: { userId: tradeUser.id },
    update: {},
    create: {
      userId: tradeUser.id,
      companyName: 'JB Construction Ltd',
      tradeName: 'Building',
      advertisingDescription: 'Professional building services with over 10 years experience.',
    },
  });

  // Create trade address
  const trade = await prisma.trade.findUnique({ where: { userId: tradeUser.id } });
  if (trade) {
    await prisma.address.create({
      data: {
        tradeId: trade.id,
        addressLine1: '123 Builder Street',
        addressTown: 'London',
        addressState: 'Greater London',
        addressCountry: 'United Kingdom',
        addressPostcode: 'SW1A 1AA',
        isPrimary: true,
      },
    });
  }
  console.log('✅ Trade user created');

  // Create demo customer user
  const customerPassword = await bcrypt.hash('customer123', 12);
  const customerUser = await prisma.user.upsert({
    where: { email: 'customer@naileddown.co.uk' },
    update: {},
    create: {
      email: 'customer@naileddown.co.uk',
      password: customerPassword,
      firstName: 'Sarah',
      lastName: 'Homeowner',
      phoneNo: '07700900456',
      roles: ['ROLE_CLIENT'],
      isVerified: true,
      referralCode: 'CUST001',
    },
  });

  await prisma.owner.upsert({
    where: { userId: customerUser.id },
    update: {},
    create: {
      userId: customerUser.id,
      contactName: 'Sarah',
      contactSurname: 'Homeowner',
      contactEmail: 'customer@naileddown.co.uk',
    },
  });

  // Create owner address
  const owner = await prisma.owner.findUnique({ where: { userId: customerUser.id } });
  if (owner) {
    await prisma.address.create({
      data: {
        ownerId: owner.id,
        addressLine1: '456 Home Lane',
        addressTown: 'Manchester',
        addressState: 'Greater Manchester',
        addressCountry: 'United Kingdom',
        addressPostcode: 'M1 1AA',
        isPrimary: true,
      },
    });
  }
  console.log('✅ Customer user created');

  // Create a connection between trade and customer
  await prisma.userConnection.create({
    data: {
      originatorId: tradeUser.id,
      recipientId: customerUser.id,
      status: 'connected',
    },
  });
  console.log('✅ Connection created');

  console.log('');
  console.log('🎉 Database seeded successfully!');
  console.log('');
  console.log('Demo accounts:');
  console.log('  Admin: admin@naileddown.co.uk / admin123');
  console.log('  Trade: trade@naileddown.co.uk / trade123');
  console.log('  Customer: customer@naileddown.co.uk / customer123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

