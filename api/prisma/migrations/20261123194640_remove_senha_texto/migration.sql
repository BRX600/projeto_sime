-- AlterTable
ALTER TABLE `usuario` DROP COLUMN `senha`,
    MODIFY `senha_hash` VARCHAR(191) NOT NULL;
