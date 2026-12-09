-- Estilo del módulo de servicios de cada landing: "" (automático) o "cycle"
-- (ciclo de mejora continua). Performance arranca con el ciclo.
ALTER TABLE "Landing" ADD COLUMN "servicesLayout" TEXT NOT NULL DEFAULT '';

UPDATE "Landing" SET "servicesLayout" = 'cycle' WHERE "slug" = 'performance-marketing';
