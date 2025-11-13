import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin User",
      password: hashedPassword,
      role: Role.ADMIN,
      emailVerified: new Date(),
    },
  });
  console.log("✅ Admin user created:", admin.email);

  // Create editor user
  const editorPassword = await bcrypt.hash("editor123", 12);
  const editor = await prisma.user.upsert({
    where: { email: "editor@example.com" },
    update: {},
    create: {
      email: "editor@example.com",
      name: "Editor User",
      password: editorPassword,
      role: Role.EDITOR,
      emailVerified: new Date(),
    },
  });
  console.log("✅ Editor user created:", editor.email);

  // Create author user
  const authorPassword = await bcrypt.hash("author123", 12);
  const author = await prisma.user.upsert({
    where: { email: "author@example.com" },
    update: {},
    create: {
      email: "author@example.com",
      name: "Author User",
      password: authorPassword,
      role: Role.AUTHOR,
      emailVerified: new Date(),
    },
  });
  console.log("✅ Author user created:", author.email);

  // Create default categories
  const categories = [
    { name: "Technology", slug: "technology", description: "Tech news and updates" },
    { name: "Business", slug: "business", description: "Business and finance news" },
    { name: "Sports", slug: "sports", description: "Sports coverage" },
    { name: "Entertainment", slug: "entertainment", description: "Entertainment news" },
    { name: "Health", slug: "health", description: "Health and wellness" },
    { name: "Politics", slug: "politics", description: "Political news" },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
  console.log(`✅ ${categories.length} categories created`);

  // Create default tags
  const tags = [
    "Breaking News",
    "Featured",
    "Trending",
    "Analysis",
    "Opinion",
    "Interview",
    "Investigation",
    "Local News",
    "World News",
    "Science",
  ];

  for (const tagName of tags) {
    const slug = tagName.toLowerCase().replace(/\s+/g, "-");
    await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name: tagName, slug },
    });
  }
  console.log(`✅ ${tags.length} tags created`);

  console.log("🎉 Database seeding completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
