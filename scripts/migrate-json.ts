import { PrismaClient, Category, Priority } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function run() {
  console.log('🚀 Starting JSON data migration to Prisma/MySQL...');

  const jsonPath = path.join(process.cwd(), 'data', 'notices.json');
  if (!fs.existsSync(jsonPath)) {
    console.error(`❌ Source JSON file not found at: ${jsonPath}`);
    process.exit(1);
  }

  const fileContents = fs.readFileSync(jsonPath, 'utf8');
  let rawNotices: any[] = [];
  try {
    rawNotices = JSON.parse(fileContents);
  } catch (err) {
    console.error('❌ Failed to parse JSON file:', err);
    process.exit(1);
  }

  console.log(`📄 Found ${rawNotices.length} notices in notices.json. Processing...`);

  let createdCount = 0;
  let skippedCount = 0;
  let errorCount = 0;

  for (const item of rawNotices) {
    try {
      // Validate categories and priority enums to prevent database failures
      const category: Category = ['Exam', 'Event', 'General'].includes(item.category)
        ? (item.category as Category)
        : Category.General;

      const priority: Priority = ['Urgent', 'Normal'].includes(item.priority)
        ? (item.priority as Priority)
        : Priority.Normal;

      // Safe date parsing
      const publishDate = item.publishDate ? new Date(item.publishDate) : new Date();
      const createdAt = item.createdAt ? new Date(item.createdAt) : new Date();
      const updatedAt = item.updatedAt ? new Date(item.updatedAt) : new Date();

      // Skip duplicate checking or safe insert via upsert
      await prisma.notice.upsert({
        where: { id: item.id },
        update: {
          title: item.title,
          body: item.body,
          category,
          priority,
          publishDate,
          image: item.image,
          createdAt,
          updatedAt,
        },
        create: {
          id: item.id,
          title: item.title,
          body: item.body,
          category,
          priority,
          publishDate,
          image: item.image,
          createdAt,
          updatedAt,
        },
      });

      createdCount++;
    } catch (err) {
      console.error(`❌ Error migrating notice ID "${item.id}":`, err);
      errorCount++;
    }
  }

  console.log('\n==========================================');
  console.log('🎉 NOTICE BOARD MIGRATION COMPLETE SUMMARY:');
  console.log(`- Total JSON records: ${rawNotices.length}`);
  console.log(`- Successfully upserted: ${createdCount}`);
  console.log(`- Errors / Failures: ${errorCount}`);
  console.log('==========================================\n');
}

run()
  .catch((err) => {
    console.error('💥 Fatal error during migration script execution:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
