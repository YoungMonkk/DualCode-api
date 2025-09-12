-- CreateTable
CREATE TABLE "NamasteTerm" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "term" TEXT NOT NULL,
    "description" TEXT,
    "system" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Mapping" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "namasteTermId" INTEGER NOT NULL,
    "icdCode" TEXT NOT NULL,
    CONSTRAINT "Mapping_namasteTermId_fkey" FOREIGN KEY ("namasteTermId") REFERENCES "NamasteTerm" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "NamasteTerm_term_key" ON "NamasteTerm"("term");
