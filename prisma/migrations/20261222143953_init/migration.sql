-- CreateTable
CREATE TABLE "Category" (
    "id" SERIAL NOT NULL,
    "nameEl" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameDe" TEXT NOT NULL,
    "nameFr" TEXT NOT NULL,
    "slugEl" TEXT NOT NULL,
    "slugEn" TEXT NOT NULL,
    "slugDe" TEXT NOT NULL,
    "slugFr" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Monument" (
    "id" SERIAL NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "nameEl" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameDe" TEXT NOT NULL,
    "nameFr" TEXT NOT NULL,
    "slugEl" TEXT NOT NULL,
    "slugEn" TEXT NOT NULL,
    "slugDe" TEXT NOT NULL,
    "slugFr" TEXT NOT NULL,

    CONSTRAINT "Monument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Image" (
    "id" SERIAL NOT NULL,
    "monumentId" INTEGER NOT NULL,
    "fileName" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "captionEl" TEXT,
    "captionEn" TEXT,
    "captionDe" TEXT,
    "captionFr" TEXT,
    "altEl" TEXT NOT NULL,
    "altEn" TEXT NOT NULL,
    "altDe" TEXT NOT NULL,
    "altFr" TEXT NOT NULL,

    CONSTRAINT "Image_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_slugEl_key" ON "Category"("slugEl");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slugEn_key" ON "Category"("slugEn");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slugDe_key" ON "Category"("slugDe");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slugFr_key" ON "Category"("slugFr");

-- CreateIndex
CREATE UNIQUE INDEX "Monument_slugEl_key" ON "Monument"("slugEl");

-- CreateIndex
CREATE UNIQUE INDEX "Monument_slugEn_key" ON "Monument"("slugEn");

-- CreateIndex
CREATE UNIQUE INDEX "Monument_slugDe_key" ON "Monument"("slugDe");

-- CreateIndex
CREATE UNIQUE INDEX "Monument_slugFr_key" ON "Monument"("slugFr");

-- CreateIndex
CREATE INDEX "Monument_categoryId_idx" ON "Monument"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "Image_fileName_key" ON "Image"("fileName");

-- CreateIndex
CREATE INDEX "Image_monumentId_idx" ON "Image"("monumentId");

-- AddForeignKey
ALTER TABLE "Monument" ADD CONSTRAINT "Monument_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Image" ADD CONSTRAINT "Image_monumentId_fkey" FOREIGN KEY ("monumentId") REFERENCES "Monument"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
