-- CreateTable
CREATE TABLE "Project" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "key" VARCHAR(5) NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Project_key_key" ON "Project"("key");

-- CreateIndex
CREATE INDEX "Project_archived_idx" ON "Project"("archived");

-- Project key: 2 to 5 uppercase letters (not expressible in the Prisma schema)
ALTER TABLE "Project" ADD CONSTRAINT "Project_key_format_check" CHECK ("key" ~ '^[A-Z]{2,5}$');
