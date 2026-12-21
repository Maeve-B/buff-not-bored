-- CreateTable
CREATE TABLE "programmes" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "emphasis" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "trainingStatusTarget" TEXT,
    "explanations" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "generationInputs" JSONB,
    "sessions" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "replacedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "programmes_pkey" PRIMARY KEY ("id")
);
