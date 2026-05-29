import bcrypt from 'bcrypt';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const sequelize = require('../../config/database');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const User = require('../../models/User');

export type TestUsers = {
  employeeA: { id: string; email: string; token?: string };
  employeeB: { id: string; email: string; token?: string };
  admin: { id: string; email: string; token?: string };
};

export async function resetDatabase(): Promise<void> {
  await sequelize.sync({ force: true });
}

export async function seedTestUsers(): Promise<TestUsers> {
  const hash = bcrypt.hashSync('password123', 10);

  const employeeA = await User.create({
    email: 'employee-a@test.com',
    name: 'Employee A',
    initials: 'EA',
    department: '営業部',
    role: 'employee',
    passwordHash: hash,
    isActive: true,
  });

  const employeeB = await User.create({
    email: 'employee-b@test.com',
    name: 'Employee B',
    initials: 'EB',
    department: '開発部',
    role: 'employee',
    passwordHash: hash,
    isActive: true,
  });

  const admin = await User.create({
    email: 'admin@test.com',
    name: 'Admin User',
    initials: 'AD',
    department: '経理部',
    role: 'admin',
    passwordHash: hash,
    isActive: true,
  });

  return {
    employeeA: { id: employeeA.id, email: employeeA.email },
    employeeB: { id: employeeB.id, email: employeeB.email },
    admin: { id: admin.id, email: admin.email },
  };
}
