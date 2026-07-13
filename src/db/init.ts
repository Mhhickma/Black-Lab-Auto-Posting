import { prisma } from "./client.js";

export async function ensureDatabaseSchema(): Promise<void> {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS SearchRuleSnapshot (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rowNumber INTEGER NOT NULL,
      ruleValues TEXT NOT NULL,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS Product (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asin TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      brand TEXT,
      category TEXT,
      imageUrl TEXT,
      amazonUrl TEXT NOT NULL,
      affiliateUrl TEXT NOT NULL,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL
    )
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS Deal (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asin TEXT NOT NULL,
      searchTerm TEXT NOT NULL,
      currentPrice REAL,
      averagePrice REAL,
      discountPercent REAL,
      rating REAL,
      reviewCount INTEGER,
      salesRank INTEGER,
      creatorCampaign TEXT,
      commissionPercent REAL,
      discoveredAt DATETIME NOT NULL,
      expiresAt DATETIME,
      qualificationStatus TEXT NOT NULL,
      blockingReasons TEXT NOT NULL,
      rawKeepaData TEXT,
      CONSTRAINT Deal_asin_fkey FOREIGN KEY (asin) REFERENCES Product (asin) ON DELETE SET NULL ON UPDATE CASCADE
    )
  `);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS Deal_asin_idx ON Deal(asin)`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS Deal_searchTerm_idx ON Deal(searchTerm)`);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS Deeplink (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asin TEXT NOT NULL,
      affiliateUrl TEXT NOT NULL,
      deeplinkUrl TEXT NOT NULL UNIQUE,
      provider TEXT NOT NULL,
      validatedAt DATETIME
    )
  `);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS Deeplink_asin_idx ON Deeplink(asin)`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS Deeplink_deeplinkUrl_idx ON Deeplink(deeplinkUrl)`);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS GeneratedContent (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asin TEXT NOT NULL,
      mainPost TEXT NOT NULL,
      firstComment TEXT NOT NULL,
      provider TEXT NOT NULL,
      model TEXT,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS GeneratedContent_asin_idx ON GeneratedContent(asin)`);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS FacebookPost (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asin TEXT NOT NULL,
      pageId TEXT NOT NULL,
      facebookPostId TEXT,
      facebookCommentId TEXT,
      mainPost TEXT NOT NULL,
      firstComment TEXT NOT NULL,
      postedPrice REAL,
      postedAt DATETIME,
      status TEXT NOT NULL,
      errorMessage TEXT,
      retryCount INTEGER NOT NULL DEFAULT 0,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL
    )
  `);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS FacebookPost_asin_idx ON FacebookPost(asin)`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS FacebookPost_postedAt_idx ON FacebookPost(postedAt)`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS FacebookPost_status_idx ON FacebookPost(status)`);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS AutomationRun (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      startedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      completedAt DATETIME,
      rulesProcessed INTEGER NOT NULL DEFAULT 0,
      dealsFound INTEGER NOT NULL DEFAULT 0,
      dealsQualified INTEGER NOT NULL DEFAULT 0,
      postsPublished INTEGER NOT NULL DEFAULT 0,
      postsBlocked INTEGER NOT NULL DEFAULT 0,
      errors TEXT,
      status TEXT NOT NULL
    )
  `);
}
