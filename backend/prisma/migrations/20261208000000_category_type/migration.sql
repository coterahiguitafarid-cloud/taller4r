-- Permite clasificar cada categoría como ingreso o gasto.
ALTER TABLE "Category" ADD COLUMN "type" "TransactionType" NOT NULL DEFAULT 'EXPENSE';
