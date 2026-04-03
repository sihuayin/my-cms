import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

// Role name constants
const RoleName = {
  ADMIN: 'ADMIN',
  EDITOR: 'EDITOR',
  VIEWER: 'VIEWER',
} as const;

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // ─── Permissions ───────────────────────────────────────────────────────────

  const permissions = [
    // Blog
    { resource: 'blog', action: 'create', description: 'Create blog posts' },
    { resource: 'blog', action: 'read', description: 'Read blog posts' },
    { resource: 'blog', action: 'update', description: 'Update blog posts' },
    { resource: 'blog', action: 'delete', description: 'Delete blog posts' },
    { resource: 'blog', action: 'publish', description: 'Publish blog posts' },
    { resource: 'blog', action: 'archive', description: 'Archive blog posts' },
    // Category
    { resource: 'category', action: 'create', description: 'Create categories' },
    { resource: 'category', action: 'read', description: 'Read categories' },
    { resource: 'category', action: 'update', description: 'Update categories' },
    { resource: 'category', action: 'delete', description: 'Delete categories' },
    // Tag
    { resource: 'tag', action: 'create', description: 'Create tags' },
    { resource: 'tag', action: 'read', description: 'Read tags' },
    { resource: 'tag', action: 'update', description: 'Update tags' },
    { resource: 'tag', action: 'delete', description: 'Delete tags' },
    // User
    { resource: 'user', action: 'create', description: 'Create users' },
    { resource: 'user', action: 'read', description: 'Read users' },
    { resource: 'user', action: 'update', description: 'Update users' },
    { resource: 'user', action: 'delete', description: 'Delete users' },
    // Role
    { resource: 'role', action: 'create', description: 'Create roles' },
    { resource: 'role', action: 'read', description: 'Read roles' },
    { resource: 'role', action: 'update', description: 'Update roles' },
    { resource: 'role', action: 'delete', description: 'Delete roles' },
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { resource_action: { resource: perm.resource, action: perm.action } },
      update: {},
      create: perm,
    });
  }
  console.log(`✅ Created ${permissions.length} permissions`);

  const allPermissions = await prisma.permission.findMany();
  const permMap = Object.fromEntries(
    allPermissions.map((p) => [`${p.resource}:${p.action}`, p.id])
  );

  // ─── Roles ─────────────────────────────────────────────────────────────────

  const adminRole = await prisma.role.upsert({
    where: { name: RoleName.ADMIN },
    update: {},
    create: {
      name: RoleName.ADMIN,
      description: 'Full system access',
    },
  });

  const editorRole = await prisma.role.upsert({
    where: { name: RoleName.EDITOR },
    update: {},
    create: {
      name: RoleName.EDITOR,
      description: 'Can manage blog content',
    },
  });

  const viewerRole = await prisma.role.upsert({
    where: { name: RoleName.VIEWER },
    update: {},
    create: {
      name: RoleName.VIEWER,
      description: 'Read-only access',
    },
  });

  console.log('✅ Created roles: ADMIN, EDITOR, VIEWER');

  // ─── Assign Permissions to Roles ────────────────────────────────────────────

  // ADMIN: all permissions
  await prisma.rolePermission.deleteMany({ where: { roleId: adminRole.id } });
  for (const perm of allPermissions) {
    await prisma.rolePermission.create({
      data: { roleId: adminRole.id, permissionId: perm.id },
    });
  }

  // EDITOR: blog + category read + tag read/create/update
  const editorPermissions = [
    'blog:create', 'blog:read', 'blog:update', 'blog:publish', 'blog:archive',
    'category:read',
    'tag:create', 'tag:read', 'tag:update',
  ];
  await prisma.rolePermission.deleteMany({ where: { roleId: editorRole.id } });
  for (const key of editorPermissions) {
    const permissionId = permMap[key];
    if (permissionId) {
      await prisma.rolePermission.create({
        data: { roleId: editorRole.id, permissionId },
      });
    }
  }

  // VIEWER: read-only
  const viewerPermissions = ['blog:read', 'category:read', 'tag:read'];
  await prisma.rolePermission.deleteMany({ where: { roleId: viewerRole.id } });
  for (const key of viewerPermissions) {
    const permissionId = permMap[key];
    if (permissionId) {
      await prisma.rolePermission.create({
        data: { roleId: viewerRole.id, permissionId },
      });
    }
  }

  console.log('✅ Assigned permissions to roles');

  // ─── Default Admin User ─────────────────────────────────────────────────────

  const adminPasswordHash = await bcrypt.hash('Admin@123!', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      firstName: 'Admin',
      lastName: 'User',
      roleId: adminRole.id,
    },
  });

  console.log(`✅ Created default admin: ${adminUser.email} / Admin@123!`);

  // ─── Sample Blog Data ───────────────────────────────────────────────────────

  const techCategory = await prisma.category.upsert({
    where: { slug: 'technology' },
    update: {},
    create: {
      name: 'Technology',
      slug: 'technology',
      description: 'Technology related posts',
      creatorId: adminUser.id,
    },
  });

  const lifeCategory = await prisma.category.upsert({
    where: { slug: 'life' },
    update: {},
    create: {
      name: 'Life',
      slug: 'life',
      description: 'Life and lifestyle posts',
      creatorId: adminUser.id,
    },
  });

  const tag1 = await prisma.tag.upsert({
    where: { slug: 'javascript' },
    update: {},
    create: { name: 'JavaScript', slug: 'javascript', creatorId: adminUser.id },
  });

  const tag2 = await prisma.tag.upsert({
    where: { slug: 'typescript' },
    update: {},
    create: { name: 'TypeScript', slug: 'typescript', creatorId: adminUser.id },
  });

  const samplePost = await prisma.post.upsert({
    where: { slug: 'welcome-to-the-admin-dashboard' },
    update: {},
    create: {
      title: 'Welcome to the Admin Dashboard',
      slug: 'welcome-to-the-admin-dashboard',
      excerpt: 'Get started with managing your blog content using our new admin dashboard.',
      content: '<p>This is the first blog post created via the admin dashboard. You can use the rich text editor to create amazing content.</p>',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      authorId: adminUser.id,
      categoryId: techCategory.id,
    },
  });

  await prisma.postTag.upsert({
    where: { postId_tagId: { postId: samplePost.id, tagId: tag1.id } },
    update: {},
    create: { postId: samplePost.id, tagId: tag1.id },
  });

  console.log('✅ Created sample blog data');

  console.log('\n🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
