/*
  Warnings:

  - You are about to drop the column `hours` on the `Game` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "Status" AS ENUM ('BACKLOG', 'PLAYING', 'FINISHED');

-- AlterTable
ALTER TABLE "Game" DROP COLUMN "hours",
ADD COLUMN     "coverUrl" TEXT,
ALTER COLUMN "id" DROP DEFAULT;
DROP SEQUENCE "Game_id_seq";

-- CreateTable
CREATE TABLE "LibraryEntry" (
    "id" SERIAL NOT NULL,
    "gameId" INTEGER NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'BACKLOG',
    "rating" INTEGER,

    CONSTRAINT "LibraryEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LibraryEntry_gameId_key" ON "LibraryEntry"("gameId");

-- AddForeignKey
ALTER TABLE "LibraryEntry" ADD CONSTRAINT "LibraryEntry_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
