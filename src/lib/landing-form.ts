import "server-only";
import { prisma } from "@/lib/prisma";
import { isSectionKey, isServicesLayout, normalizeSectionOrder } from "@/lib/landing-sections";

// Lectura y validación del formulario de /admin/landings, separada de las
// server actions para que solo ellas queden expuestas como endpoints.

// Tope defensivo: nada en este CMS necesita legítimamente un campo de texto
// de más de 20k caracteres; esto solo frena payloads patológicos.
const MAX_TEXT_LENGTH = 20_000;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_CASES = 4;

export function formStr(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim().slice(0, MAX_TEXT_LENGTH);
}

export function parseSlug(formData: FormData) {
  const slug = formStr(formData, "slug");
  if (!SLUG_RE.test(slug)) {
    throw new Error("El slug solo puede tener minúsculas, números y guiones (ej: marketing-digital).");
  }
  return slug;
}

// Las listas llegan como JSON desde ListEditor / ProjectPicker. Se rearman
// acá con solo las claves esperadas y como texto plano, así nada que no sea
// lo que el formulario manda termina guardado en la base.
function parseJsonArray(formData: FormData, key: string): unknown[] {
  try {
    const value = JSON.parse(String(formData.get(key) ?? "[]"));
    return Array.isArray(value) ? value : [];
  } catch {
    throw new Error(`La lista "${key}" no tiene un formato válido.`);
  }
}

function cleanItems<K extends string>(formData: FormData, key: string, fields: readonly K[], required: K) {
  return parseJsonArray(formData, key)
    .map((raw) => {
      const item = (raw ?? {}) as Record<string, unknown>;
      return Object.fromEntries(
        fields.map((f) => [f, String(item[f] ?? "").trim().slice(0, MAX_TEXT_LENGTH)]),
      ) as Record<K, string>;
    })
    .filter((item) => item[required].length > 0);
}

// Links de los servicios: solo rutas internas (/que-hacemos#..., /servicios/...)
// o http(s), para no terminar guardando un href tipo javascript: en un <a>.
function optionalVideoUrl(formData: FormData, key: string) {
  const value = formStr(formData, key);
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol === "http:" || url.protocol === "https:") return value;
  } catch {}
  throw new Error(`"${value}" no es un link válido: pegá la URL completa del video (https://…).`);
}

function cleanHref(href: string) {
  if (!href) return undefined;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  try {
    const url = new URL(href);
    if (url.protocol === "http:" || url.protocol === "https:") return href;
  } catch {}
  throw new Error(`El link "${href}" no es válido: usá una ruta del sitio (ej. /que-hacemos) o una URL http(s).`);
}

// IDs elegidos con el selector (casos, testimonios): sin repetidos y solo
// los que existen en la tabla correspondiente.
async function parseIds(formData: FormData, key: string, existingIds: (ids: string[]) => Promise<string[]>, max?: number) {
  const ids = [...new Set(parseJsonArray(formData, key).map(String))].slice(0, max);
  if (ids.length === 0) return [];
  const valid = new Set(await existingIds(ids));
  return ids.filter((id) => valid.has(id));
}

const existingProjects = async (ids: string[]) =>
  (await prisma.project.findMany({ where: { id: { in: ids } }, select: { id: true } })).map((p) => p.id);
const existingTestimonials = async (ids: string[]) =>
  (await prisma.testimonial.findMany({ where: { id: { in: ids } }, select: { id: true } })).map((t) => t.id);

export async function landingFieldsFromForm(formData: FormData) {
  const serviceSlugs = new Set((await prisma.service.findMany({ select: { slug: true } })).map((s) => s.slug));
  const services = cleanItems(formData, "servicesJson", ["title", "tagline", "body", "service", "href"], "title").map(
    ({ href, service, ...rest }) => ({
      ...rest,
      // Animación: solo un servicio existente; cualquier otro valor se descarta.
      ...(serviceSlugs.has(service) ? { service } : {}),
      ...(cleanHref(href) ? { href: cleanHref(href) } : {}),
    }),
  );
  return {
    slug: parseSlug(formData),
    navLabel: formStr(formData, "navLabel"),
    published: formData.get("published") === "on",
    sectionOrderJson: JSON.stringify(normalizeSectionOrder(parseJsonArray(formData, "sectionOrderJson"))),
    hiddenSectionsJson: JSON.stringify([...new Set(parseJsonArray(formData, "hiddenSectionsJson").filter(isSectionKey))]),
    seoTitle: formStr(formData, "seoTitle"),
    seoDescription: formStr(formData, "seoDescription"),
    heroEyebrow: formStr(formData, "heroEyebrow"),
    heroTitle: formStr(formData, "heroTitle"),
    heroBody: formStr(formData, "heroBody"),
    heroCtaLabel: formStr(formData, "heroCtaLabel"),
    showreelUrl: optionalVideoUrl(formData, "showreelUrl"),
    showreelTitle: formStr(formData, "showreelTitle"),
    showreelBody: formStr(formData, "showreelBody"),
    clientsTitle: formStr(formData, "clientsTitle"),
    clientsBody: formStr(formData, "clientsBody"),
    painTitle: formStr(formData, "painTitle"),
    painIntro: formStr(formData, "painIntro"),
    painPointsJson: JSON.stringify(cleanItems(formData, "painPointsJson", ["title", "body"], "title")),
    servicesTitle: formStr(formData, "servicesTitle"),
    servicesIntro: formStr(formData, "servicesIntro"),
    servicesJson: JSON.stringify(services),
    servicesLayout: isServicesLayout(formStr(formData, "servicesLayout")) ? formStr(formData, "servicesLayout") : "",
    casesTitle: formStr(formData, "casesTitle"),
    casesShowVideo: formData.get("casesShowVideo") === "on",
    casesIntro: formStr(formData, "casesIntro"),
    caseProjectIdsJson: JSON.stringify(await parseIds(formData, "caseProjectIdsJson", existingProjects, MAX_CASES)),
    methodTitle: formStr(formData, "methodTitle"),
    methodIntro: formStr(formData, "methodIntro"),
    methodStepsJson: JSON.stringify(
      cleanItems(formData, "methodStepsJson", ["title", "body", "deliverable"], "title").map(({ deliverable, ...rest }) => ({
        ...rest,
        ...(deliverable ? { deliverable } : {}),
      })),
    ),
    formatsTitle: formStr(formData, "formatsTitle"),
    formatsIntro: formStr(formData, "formatsIntro"),
    formatsJson: JSON.stringify(cleanItems(formData, "formatsJson", ["title", "body"], "title")),
    benefitEyebrow: formStr(formData, "benefitEyebrow"),
    benefitTitle: formStr(formData, "benefitTitle"),
    benefitBody: formStr(formData, "benefitBody"),
    benefitPointsJson: JSON.stringify(cleanItems(formData, "benefitPointsJson", ["title", "body"], "title")),
    benefitCtaLabel: formStr(formData, "benefitCtaLabel"),
    partnerTitle: formStr(formData, "partnerTitle"),
    partnerBody: formStr(formData, "partnerBody"),
    partnerPointsJson: JSON.stringify(cleanItems(formData, "partnerPointsJson", ["title", "body"], "title")),
    testimonialsTitle: formStr(formData, "testimonialsTitle"),
    testimonialIdsJson: JSON.stringify(await parseIds(formData, "testimonialIdsJson", existingTestimonials)),
    faqTitle: formStr(formData, "faqTitle"),
    faqsJson: JSON.stringify(cleanItems(formData, "faqsJson", ["question", "answer"], "question")),
    ctaEyebrow: formStr(formData, "ctaEyebrow"),
    ctaTitle: formStr(formData, "ctaTitle"),
    ctaBody: formStr(formData, "ctaBody"),
  };
}

