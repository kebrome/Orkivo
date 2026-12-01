-- CreateEnum
CREATE TYPE "Status" AS ENUM ('DONE', 'ONGOING');

-- CreateTable
CREATE TABLE "Plan" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "Status" NOT NULL,
    "userId" TEXT,
    "teamId" TEXT,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Task" (
    "id" TEXT NOT NULL ,
    "title" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT false,
    "planId" TEXT NOT NULL,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Plan_userId_teamId_idx" ON "Plan"("userId", "teamId");

-- CreateIndex
CREATE UNIQUE INDEX "Plan_userId_title_key" ON "Plan"("userId", "title");

-- CreateIndex
CREATE UNIQUE INDEX "Plan_teamId_title_key" ON "Plan"("teamId", "title");

-- CreateIndex
CREATE INDEX "Task_planId_idx" ON "Task"("planId");

-- CreateIndex
CREATE UNIQUE INDEX "Task_title_planId_key" ON "Task"("title", "planId");

-- AddForeignKey
ALTER TABLE "Plan" ADD CONSTRAINT "Plan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plan" ADD CONSTRAINT "Plan_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Plan"
ADD CONSTRAINT "plan_exactly_one_owner"
CHECK (
  (
    "userId" IS NOT NULL
    AND "teamId" IS NULL
  )
  OR
  (
    "userId" IS NULL
    AND "teamId" IS NOT NULL
  )
);