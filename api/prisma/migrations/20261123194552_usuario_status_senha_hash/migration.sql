-- AlterTable
ALTER TABLE `usuario` ADD COLUMN `aceite_politica_em` DATETIME(3) NULL,
    ADD COLUMN `senha_hash` VARCHAR(191) NULL,
    ADD COLUMN `status` ENUM('PENDENTE', 'ATIVO') NOT NULL DEFAULT 'PENDENTE';

-- D2: MEDICO e GESTOR não têm setor
UPDATE `usuario` SET `setor_id` = NULL WHERE `role` IN ('MEDICO', 'GESTOR');
