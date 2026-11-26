-- CreateTable
CREATE TABLE `setor` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuario` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `senha` VARCHAR(191) NOT NULL,
    `role` ENUM('TRABALHADOR', 'MEDICO', 'GESTOR') NOT NULL,
    `setor_id` INTEGER NULL,

    UNIQUE INDEX `usuario_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `regra_parametrizacao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `medico_id` INTEGER NOT NULL,
    `angulo_minimo` DOUBLE NOT NULL,
    `tempo_minimo_segundos` INTEGER NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `criado_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessao_monitoramento` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `trabalhador_id` INTEGER NOT NULL,
    `iniciada_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `finalizada_em` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `leitura` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `sessao_id` INTEGER NOT NULL,
    `angulo` DOUBLE NOT NULL,
    `timestamp` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `evento_feedback` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `sessao_id` INTEGER NOT NULL,
    `leitura_id` INTEGER NOT NULL,
    `regra_id` INTEGER NOT NULL,
    `disparado_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `laudo_aet` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `trabalhador_id` INTEGER NOT NULL,
    `medico_id` INTEGER NOT NULL,
    `conteudo` TEXT NOT NULL,
    `assinado_em` DATETIME(3) NULL,
    `criado_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `usuario` ADD CONSTRAINT `usuario_setor_id_fkey` FOREIGN KEY (`setor_id`) REFERENCES `setor`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `regra_parametrizacao` ADD CONSTRAINT `regra_parametrizacao_medico_id_fkey` FOREIGN KEY (`medico_id`) REFERENCES `usuario`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sessao_monitoramento` ADD CONSTRAINT `sessao_monitoramento_trabalhador_id_fkey` FOREIGN KEY (`trabalhador_id`) REFERENCES `usuario`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `leitura` ADD CONSTRAINT `leitura_sessao_id_fkey` FOREIGN KEY (`sessao_id`) REFERENCES `sessao_monitoramento`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `evento_feedback` ADD CONSTRAINT `evento_feedback_sessao_id_fkey` FOREIGN KEY (`sessao_id`) REFERENCES `sessao_monitoramento`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `evento_feedback` ADD CONSTRAINT `evento_feedback_leitura_id_fkey` FOREIGN KEY (`leitura_id`) REFERENCES `leitura`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `evento_feedback` ADD CONSTRAINT `evento_feedback_regra_id_fkey` FOREIGN KEY (`regra_id`) REFERENCES `regra_parametrizacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `laudo_aet` ADD CONSTRAINT `laudo_aet_trabalhador_id_fkey` FOREIGN KEY (`trabalhador_id`) REFERENCES `usuario`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `laudo_aet` ADD CONSTRAINT `laudo_aet_medico_id_fkey` FOREIGN KEY (`medico_id`) REFERENCES `usuario`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
