ALTER TABLE "Team" RENAME COLUMN "bio" TO "description";

ALTER TABLE "Plan" ALTER COLUMN "deadline" SET NOT NULL;
