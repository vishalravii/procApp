const bcrypt = require('bcrypt');
const User = require('./models/User');
const ItemRequest = require('./models/ItemRequest');
const { getApprovalRoute } = require('./domain/approval');

const DEMO_USERS = [
  {
    email: 'employee@company.com',
    name: '田中 圭太',
    initials: 'TK',
    department: '営業部',
    password: 'emp123',
    role: 'employee',
  },
  {
    email: 'admin@company.com',
    name: '佐藤 花子',
    initials: 'SH',
    department: '経理部',
    password: 'admin123',
    role: 'admin',
  },
  {
    email: 'yamada@company.com',
    name: '山田 沙織',
    initials: 'YS',
    department: 'デザイン部',
    password: 'emp123',
    role: 'employee',
  },
  {
    email: 'sato@company.com',
    name: '佐藤 健一',
    initials: 'SK',
    department: '総務部',
    password: 'emp123',
    role: 'employee',
  },
];

/** Always sync demo accounts (fixes old DB with @example.com users) */
async function ensureDemoUsers() {
  const users = {};
  for (const demo of DEMO_USERS) {
    const hash = bcrypt.hashSync(demo.password, 10);
    let user = await User.findOne({ where: { email: demo.email } });
    if (user) {
      await user.update({
        name: demo.name,
        initials: demo.initials,
        department: demo.department,
        role: demo.role,
        passwordHash: hash,
        isActive: true,
      });
    } else {
      user = await User.create({
        email: demo.email,
        name: demo.name,
        initials: demo.initials,
        department: demo.department,
        role: demo.role,
        passwordHash: hash,
        isActive: true,
      });
    }
    users[demo.email] = user;
  }
  return {
    employee: users['employee@company.com'],
    admin: users['admin@company.com'],
    user3: users['yamada@company.com'],
    user4: users['sato@company.com'],
  };
}

async function seedDatabase() {
  const { employee, admin, user3, user4 } = await ensureDemoUsers();
  console.log('Demo users ready (employee@company.com / admin@company.com)');

  const requestCount = await ItemRequest.count();
  if (requestCount === 0 && employee) {
    const rows = [
      {
        title: '4Kモニター購入',
        amount: 85000,
        category: 'pc',
        priority: 'medium',
        description: 'デザイン業務のため4Kディスプレイが必要です。',
        status: 'pending',
        userId: employee.id,
        applicantName: employee.name,
        applicantEmail: employee.email,
      },
      {
        title: '外付けSSD 2TB',
        amount: 18500,
        category: 'pc',
        priority: 'low',
        description: 'バックアップ用ストレージ。',
        status: 'approved',
        userId: employee.id,
        applicantName: employee.name,
        applicantEmail: employee.email,
        approvalNotes: '承認済み',
        approvedBy: admin?.name,
        approvedAt: new Date(),
      },
      {
        title: 'エルゴノミクスチェア',
        amount: 125000,
        category: 'furniture',
        priority: 'high',
        description: '長時間作業による腰痛対策。',
        status: 'pending',
        userId: employee.id,
        applicantName: employee.name,
        applicantEmail: employee.email,
      },
      {
        title: 'Figmaライセンス 年間',
        amount: 36000,
        category: 'software',
        priority: 'urgent',
        description: 'チーム向け年間ライセンス更新。',
        status: 'pending',
        userId: user3?.id || employee.id,
        applicantName: user3?.name || '山田 沙織',
        applicantEmail: user3?.email || 'yamada@company.com',
      },
      {
        title: 'ホワイトボード A型',
        amount: 22000,
        category: 'stationery',
        priority: 'low',
        description: '会議室用ホワイトボード。',
        status: 'rejected',
        userId: user4?.id || employee.id,
        applicantName: user4?.name || '佐藤 健一',
        applicantEmail: user4?.email || 'sato@company.com',
        approvalNotes: '予算超過のため却下',
        approvedBy: admin?.name,
        approvedAt: new Date(),
      },
    ];

    for (const row of rows) {
      await ItemRequest.create({
        ...row,
        approvalRoute: getApprovalRoute(row.amount),
        requestDate: new Date(),
      });
    }
    console.log('Seeded item requests');
  }
}

module.exports = { seedDatabase, ensureDemoUsers };
