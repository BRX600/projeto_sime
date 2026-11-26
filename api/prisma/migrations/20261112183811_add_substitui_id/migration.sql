-- AlterTable
ALTER TABLE `regra_parametrizacao` ADD COLUMN `substitui_id` INTEGER NULL;

-- AddUniqueIndex
CREATE UNIQUE INDEX `regra_parametrizacao_substitui_id_key`
  ON `regra_parametrizacao`(`substitui_id`);

-- AddForeignKey
ALTER TABLE `regra_parametrizacao` ADD CONSTRAINT `regra_parametrizacao_substitui_id_fkey`
  FOREIGN KEY (`substitui_id`) REFERENCES `regra_parametrizacao`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;
