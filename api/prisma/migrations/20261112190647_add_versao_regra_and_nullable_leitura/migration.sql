/*
  Warnings:

  - Added the required column `versao_regra_id` to the `sessao_monitoramento` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `evento_feedback` MODIFY `leitura_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `sessao_monitoramento` ADD COLUMN `versao_regra_id` INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE `sessao_monitoramento` ADD CONSTRAINT `sessao_monitoramento_versao_regra_id_fkey` FOREIGN KEY (`versao_regra_id`) REFERENCES `regra_parametrizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
