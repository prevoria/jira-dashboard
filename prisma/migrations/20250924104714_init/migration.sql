-- CreateTable
CREATE TABLE "Issue" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "projectKey" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "assignee" TEXT,
    "reporter" TEXT,
    "priority" TEXT,
    "issuetype" TEXT NOT NULL,
    "created" DATETIME NOT NULL,
    "updated" DATETIME NOT NULL,
    "resolved" DATETIME,
    "storyPoints" REAL,
    "sprintNames" TEXT NOT NULL,
    "labels" TEXT NOT NULL,
    "leadTimeDays" REAL,
    "cycleTimeDays" REAL,
    "slaBreach" BOOLEAN NOT NULL DEFAULT false,
    "raw" JSONB NOT NULL,
    "syncedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SyncRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" DATETIME,
    "ok" BOOLEAN,
    "note" TEXT
);

-- CreateIndex
CREATE UNIQUE INDEX "Issue_key_key" ON "Issue"("key");
