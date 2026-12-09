import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getAllProjects, getLandingById, getServices, getTestimonials } from "@/lib/data";
import { getServiceAnimation } from "@/lib/service-animations";
import { deleteLanding, updateLanding } from "@/lib/actions/landings";
import { SaveButton } from "@/components/admin/save-button";
import { DeleteButton } from "@/components/admin/delete-button";
import { ListEditor } from "@/components/admin/list-editor";
import { ProjectPicker } from "@/components/admin/project-picker";
import { SeoDescriptionField, SeoTitleField } from "@/components/admin/seo-description-field";
import { inputClass, labelClass, textareaClass } from "@/components/admin/form-styles";
import { SectionOrder } from "@/components/admin/section-order";
import { SERVICES_LAYOUTS } from "@/lib/landing-sections";

// Renderizado dinámico: la sesión ya obliga a esto (verifySession lee
// cookies en el layout), pero se declara explícito para que el build no
// intente pre-renderizar esta página — el volumen con la base de datos
// (/data) recién se monta en runtime en Railway, no durante el build.
export const dynamic = "force-dynamic";

const ITEM_FIELDS = [
  { key: "title", label: "Título" },
  { key: "body", label: "Texto", multiline: true },
];

export default async function EditarLandingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardado?: string }>;
}) {
  const [{ id }, { guardado }] = await Promise.all([params, searchParams]);
  const [landing, projects, siteServices, testimonials] = await Promise.all([
    getLandingById(id),
    getAllProjects(),
    getServices(),
    getTestimonials(),
  ]);
  if (!landing) notFound();

  const projectOptions = projects.map((p) => ({ id: p.id, label: p.title, hint: `${p.clientName} · ${p.category}` }));
  const animationOptions = [
    { value: "", label: "Sin animación" },
    ...siteServices
      .filter((s) => getServiceAnimation(s.slug))
      .map((s) => ({ value: s.slug, label: `${s.title} (personaje de ¿Qué hacemos?)` })),
  ];
  const testimonialOptions = testimonials.map((t) => ({
    id: t.id,
    label: `${t.authorName} — ${t.company}${t.videoUrl ? " (video)" : ""}`,
    hint: `“${t.quote}”`,
  }));

  return (
    <div className="max-w-3xl">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-white">{landing.navLabel}</h1>
          <Link href={`/servicios/${landing.slug}`} target="_blank" className="text-white/50 hover:text-white">
            /servicios/{landing.slug} ↗ {landing.published ? "" : "(vista previa)"}
          </Link>
        </div>
        <form action={deleteLanding}>
          <input type="hidden" name="id" value={landing.id} />
          <DeleteButton confirmMessage={`¿Eliminar la landing "${landing.navLabel}"? Esta acción no se puede deshacer.`} />
        </form>
      </div>

      {guardado && (
        <p role="status" className="mb-6 rounded-xl bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-300">
          Cambios guardados.
        </p>
      )}

      <p className="mb-8 rounded-xl bg-white/5 px-4 py-3 text-sm text-white/60">
        En los títulos, lo que escribas entre <strong className="text-white">*asteriscos*</strong> se muestra en rosa
        (ej. “Casos de *marketing digital*”). Las secciones sin contenido no se muestran en la página.
      </p>

      <form action={updateLanding} className="flex flex-col gap-10">
        <input type="hidden" name="id" value={landing.id} />

        <Section title="General y SEO">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Nombre del servicio" name="navLabel" defaultValue={landing.navLabel} hint="Para el breadcrumb y los links." />
            <Field label="Slug (URL)" name="slug" defaultValue={landing.slug} hint="/servicios/<slug>" />
          </div>
          <SeoTitleField defaultValue={landing.seoTitle} />
          <SeoDescriptionField
            defaultValue={landing.seoDescription}
            label="Meta description (SEO)"
            hint="Entre 70 y 160 caracteres, con la keyword principal y un llamado a la acción."
            placeholder=""
            required
          />
          <label className="flex items-center gap-2 text-sm font-semibold text-white/70">
            <input type="checkbox" name="published" defaultChecked={landing.published} className="h-4 w-4" />
            Publicada (visible en el sitio y en el sitemap)
          </label>
        </Section>

        <Section
          title="Orden de las secciones"
          description="El hero va siempre primero y el contacto al final. Destildá una sección para ocultarla sin perder su contenido; las que no tienen contenido tampoco se muestran."
        >
          <SectionOrder
            name="sectionOrderJson"
            hiddenName="hiddenSectionsJson"
            defaultOrder={landing.sectionOrder}
            defaultHidden={landing.hiddenSections}
          />
        </Section>

        <Section title="Hero" description="El H1 es el título principal: usá el de la planilla de SEO.">
          <Field label="Etiqueta sobre el título" name="heroEyebrow" defaultValue={landing.heroEyebrow} />
          <Field label="Título (H1)" name="heroTitle" defaultValue={landing.heroTitle} />
          <Field label="Texto" name="heroBody" defaultValue={landing.heroBody} multiline />
          <Field label="Texto del botón" name="heroCtaLabel" defaultValue={landing.heroCtaLabel} hint="Lleva a Contacto." />

        </Section>

        <Section title="Showreel" description="Opcional: el video con un título y un texto al lado. Sin link, la sección no se muestra.">
          <Field
            label="Link del video (YouTube)"
            name="showreelUrl"
            defaultValue={landing.showreelUrl ?? ""}
            hint="Ej: https://www.youtube.com/watch?v=..."
          />
          <Field label="Título" name="showreelTitle" defaultValue={landing.showreelTitle} />
          <Field label="Texto" name="showreelBody" defaultValue={landing.showreelBody} multiline />
        </Section>

        <Section title="Marcas que confían" description="Los logos salen de Secciones → Clientes.">
          <Field label="Título" name="clientsTitle" defaultValue={landing.clientsTitle} />
          <Field label="Texto" name="clientsBody" defaultValue={landing.clientsBody} multiline />
        </Section>

        <Section title="Puntos de dolor">
          <Field label="Título" name="painTitle" defaultValue={landing.painTitle} />
          <Field label="Introducción" name="painIntro" defaultValue={landing.painIntro} multiline />
          <ListEditor name="painPointsJson" fields={ITEM_FIELDS} defaultItems={landing.painPoints} addLabel="+ Agregar desafío" />
        </Section>

        <Section
          title="Servicios y alcance"
          description="Automático: en dos columnas con la animación del servicio elegido, o en tarjetas si no tienen animación. Ciclo: los servicios como nodos de un anillo que se recorre, con el activo contado en el centro (la animación no se usa)."
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="servicesLayout" className={labelClass}>
              Estilo
            </label>
            <select id="servicesLayout" name="servicesLayout" defaultValue={landing.servicesLayout} className={inputClass}>
              {Object.entries(SERVICES_LAYOUTS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <Field label="Título" name="servicesTitle" defaultValue={landing.servicesTitle} />
          <Field label="Introducción" name="servicesIntro" defaultValue={landing.servicesIntro} multiline />
          <ListEditor
            name="servicesJson"
            fields={[
              { key: "tagline", label: "Bajada (arriba del título)", placeholder: "Definimos el rumbo digital" },
              { key: "title", label: "Título", placeholder: "Estrategia *digital.*" },
              { key: "body", label: "Texto", multiline: true },
              { key: "service", label: "Animación", options: animationOptions },
              { key: "href", label: "Link “Ver más” (opcional)", placeholder: "/servicios/paid-media" },
            ]}
            defaultItems={landing.services.map((s) => ({
              title: s.title,
              body: s.body,
              tagline: s.tagline ?? "",
              service: s.service ?? "",
              href: s.href ?? "",
            }))}
            addLabel="+ Agregar servicio"
          />
        </Section>

        <Section title="Casos de éxito" description="Elegí entre 3 y 4 proyectos: se muestran con su desafío, qué hicimos, resultado y servicios. Si quedan menos de 3, se completa con proyectos destacados.">
          <Field label="Título" name="casesTitle" defaultValue={landing.casesTitle} />
          <Field label="Introducción" name="casesIntro" defaultValue={landing.casesIntro} multiline />
          <ProjectPicker name="caseProjectIdsJson" options={projectOptions} defaultIds={landing.caseProjectIds} max={4} />
          <label className="flex items-center gap-2 text-sm font-semibold text-white/70">
            <input type="checkbox" name="casesShowVideo" defaultChecked={landing.casesShowVideo} className="h-4 w-4" />
            Mostrar como portafolio: play sobre la imagen para ver el video de cada caso
          </label>
        </Section>

        <Section
          title="Metodología"
          description="Una etapa por paso (Analizamos, Planificamos, Ejecutamos, Optimizamos), contada para este servicio. Si alguna etapa tiene entregable, se muestran como el sprint de las propuestas: tarjetas unidas por flechas con el entregable al pie. Si la dejás vacía, se usan las etapas generales de Secciones → Proceso."
        >
          <Field label="Título" name="methodTitle" defaultValue={landing.methodTitle} />
          <Field label="Introducción" name="methodIntro" defaultValue={landing.methodIntro} multiline />
          <ListEditor
            name="methodStepsJson"
            fields={[
              { key: "title", label: "Etapa", placeholder: "Analizamos" },
              { key: "body", label: "Texto", multiline: true },
              { key: "deliverable", label: "Entregable (opcional)", placeholder: "Diagnóstico + estrategia" },
            ]}
            defaultItems={landing.methodSteps.map((s) => ({ title: s.title, body: s.body, deliverable: s.deliverable ?? "" }))}
            addLabel="+ Agregar etapa"
          />
        </Section>

        <Section
          title="Formatos y canales"
          description="Opcional: cómo se adapta el servicio a cada medio (ej. TV, redes, pauta). Vacía, no se muestra."
        >
          <Field label="Título" name="formatsTitle" defaultValue={landing.formatsTitle} />
          <Field label="Introducción" name="formatsIntro" defaultValue={landing.formatsIntro} multiline />
          <ListEditor name="formatsJson" fields={ITEM_FIELDS} defaultItems={landing.formats} addLabel="+ Agregar formato" />
        </Section>

        <Section
          title="Growth partner y diferenciales"
          description="Opcional: si dejás el texto y la lista vacíos, la sección no se muestra (la idea es usarla en Ecommerce y Performance)."
        >
          <Field label="Título" name="partnerTitle" defaultValue={landing.partnerTitle} />
          <Field label="Texto" name="partnerBody" defaultValue={landing.partnerBody} multiline />
          <ListEditor name="partnerPointsJson" fields={ITEM_FIELDS} defaultItems={landing.partnerPoints} addLabel="+ Agregar diferencial" />
        </Section>

        <Section
          title="Beneficio destacado"
          description="Opcional: una franja destacada con un beneficio concreto (ej. la línea de crédito para la pauta). Sin título no se muestra. El botón lleva a Contacto; sin texto de botón, no aparece."
        >
          <Field label="Etiqueta (arriba del título)" name="benefitEyebrow" defaultValue={landing.benefitEyebrow} />
          <Field label="Título" name="benefitTitle" defaultValue={landing.benefitTitle} />
          <Field label="Texto" name="benefitBody" defaultValue={landing.benefitBody} multiline />
          <ListEditor name="benefitPointsJson" fields={ITEM_FIELDS} defaultItems={landing.benefitPoints} addLabel="+ Agregar beneficio" />
          <Field label="Texto del botón" name="benefitCtaLabel" defaultValue={landing.benefitCtaLabel} />
        </Section>

        <Section
          title="Testimonios"
          description="Elegí cuáles mostrar. Los testimonios (escritos o en video) se cargan en Secciones → Testimonios."
        >
          <Field label="Título" name="testimonialsTitle" defaultValue={landing.testimonialsTitle} />
          <ProjectPicker
            name="testimonialIdsJson"
            options={testimonialOptions}
            defaultIds={landing.testimonialIds}
            addLabel="+ Agregar testimonio…"
          />
          <Link href="/admin/secciones/testimonios" className="self-start text-sm font-semibold text-white/60 hover:text-white">
            Administrar testimonios →
          </Link>
        </Section>

        <Section title="Preguntas frecuentes" description="Enfocadas en la contratación: alcance, presupuesto, tiempos, coordinación.">
          <Field label="Título" name="faqTitle" defaultValue={landing.faqTitle} />
          <ListEditor
            name="faqsJson"
            fields={[
              { key: "question", label: "Pregunta" },
              { key: "answer", label: "Respuesta", multiline: true },
            ]}
            defaultItems={landing.faqs}
            addLabel="+ Agregar pregunta"
          />
        </Section>

        <Section title="Contacto" description="Explicá qué pasa después de completar el formulario. El botón lleva a Contacto.">
          <Field label="Etiqueta" name="ctaEyebrow" defaultValue={landing.ctaEyebrow} />
          <Field label="Título" name="ctaTitle" defaultValue={landing.ctaTitle} />
          <Field label="Texto" name="ctaBody" defaultValue={landing.ctaBody} multiline />
        </Section>

        <div className="sticky bottom-0 -mx-5 border-t border-white/10 bg-ink/95 px-5 py-4 backdrop-blur sm:-mx-10 sm:px-10">
          <SaveButton label="Guardar landing" />
        </div>
      </form>
    </div>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-card p-6">
      <legend className="px-2 text-lg font-bold text-white">{title}</legend>
      {description && <p className="-mt-2 text-sm text-white/50">{description}</p>}
      {children}
    </fieldset>
  );
}

function Field({
  label,
  name,
  defaultValue,
  hint,
  multiline = false,
}: {
  label: string;
  name: string;
  defaultValue: string;
  hint?: string;
  multiline?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      {multiline ? (
        <textarea id={name} name={name} defaultValue={defaultValue} className={textareaClass} />
      ) : (
        <input id={name} name={name} defaultValue={defaultValue} className={inputClass} />
      )}
      {hint && <p className="text-xs text-white/40">{hint}</p>}
    </div>
  );
}
