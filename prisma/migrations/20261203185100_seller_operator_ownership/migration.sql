ALTER TABLE "Operator" ADD COLUMN "ownerId" TEXT;

CREATE UNIQUE INDEX "Operator_ownerId_key" ON "Operator"("ownerId");

ALTER TABLE "Operator"
ADD CONSTRAINT "Operator_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
