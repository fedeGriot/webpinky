-- Publica las landings de Performance, Paid Media y Ecommerce, validadas con
-- el equipo. Se enlazan entre sí (los servicios de Performance llevan a Paid
-- Media y los de Ecommerce a Performance y Paid Media), así que salen juntas.
-- Se pueden despublicar desde /admin/landings.
UPDATE "Landing" SET "published" = 1, "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" IN ('performance-marketing', 'paid-media', 'ecommerce');
