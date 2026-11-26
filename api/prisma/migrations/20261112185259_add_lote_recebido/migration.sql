-- CreateTable
CREATE TABLE `lote_recebido` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `sessao_id` INTEGER NOT NULL,
    `sequencia` INTEGER NOT NULL,
    `recebido_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `lote_recebido_sessao_id_sequencia_key`(`sessao_id`, `sequencia`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `lote_recebido` ADD CONSTRAINT `lote_recebido_sessao_id_fkey` FOREIGN KEY (`sessao_id`) REFERENCES `sessao_monitoramento`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
