-- CreateTable
CREATE TABLE `medico_paciente` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `medico_id` INTEGER NOT NULL,
    `trabalhador_id` INTEGER NOT NULL,
    `vinculado_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `encerrado_em` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `medico_paciente` ADD CONSTRAINT `medico_paciente_medico_id_fkey` FOREIGN KEY (`medico_id`) REFERENCES `usuario`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `medico_paciente` ADD CONSTRAINT `medico_paciente_trabalhador_id_fkey` FOREIGN KEY (`trabalhador_id`) REFERENCES `usuario`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
