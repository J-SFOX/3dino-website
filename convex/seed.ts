/**
 * Starter data. Idempotent: existing rows (same slug) are left untouched.
 * Run once per deployment:  npx convex run seed:all
 *
 * Prices = landed cost × 1.30 (first-order sheet, 2026-11). Stock = what is in Casablanca today.
 * ⚠️ Specs: only values we are sure of are filled. Check every spec against the brand's page
 * and complete them in /admin > Produits before launch.
 */
import { internalMutation } from "./_generated/server";
import { STARTER_POSTS } from "./seedBlog";
import { savePost } from "./blog";
import type { MutationCtx } from "./_generated/server";

type Level = "beginner" | "intermediate" | "pro";
type Aud = "beginner" | "maker" | "pro";

type Seed = {
  slug: string;
  brand: string;
  name: string;
  version: string;
  priceMad: number;
  stockQty: number;
  level: Level;
  audiences: Aud[];
  multicolor: boolean;
  buildSize: "small" | "medium" | "large";
  featured: boolean;
  enclosed: boolean;
  buildVolume?: string; // only when certain
  colorSystem?: { fr: string; en: string };
  fr: { short: string; pitch: string; bestFor: string[] };
  en: { short: string; pitch: string; bestFor: string[] };
};

const catalog: Seed[] = [
  {
    slug: "bambu-lab-a1",
    brand: "Bambu Lab",
    name: "A1",
    version: "Standalone",
    priceMad: 4930,
    stockQty: 2,
    level: "beginner",
    audiences: ["beginner", "maker"],
    multicolor: false,
    buildSize: "medium",
    featured: true,
    enclosed: false,
    buildVolume: "256 × 256 × 256 mm",
    fr: {
      short: "La meilleure première imprimante 3D : calibrage automatique, rapide et silencieuse.",
      pitch: "L'A1 se calibre toute seule et imprime proprement dès la première bobine. C'est la machine qu'on recommande aux débutants, aux étudiants et aux familles.",
      bestFor: ["Débuter sans galérer", "Étudiants et projets d'école", "Objets du quotidien et déco"],
    },
    en: {
      short: "The best first 3D printer: automatic calibration, fast and quiet.",
      pitch: "The A1 calibrates itself and prints cleanly from the very first spool. It's the machine we recommend to beginners, students and families.",
      bestFor: ["Starting without hassle", "Students and school projects", "Everyday objects and decor"],
    },
  },
  {
    slug: "bambu-lab-a1-combo",
    brand: "Bambu Lab",
    name: "A1",
    version: "Combo",
    priceMad: 6470,
    stockQty: 0,
    level: "beginner",
    audiences: ["beginner", "maker"],
    multicolor: true,
    buildSize: "medium",
    featured: true,
    enclosed: false,
    buildVolume: "256 × 256 × 256 mm",
    colorSystem: { fr: "AMS lite, jusqu'à 4 couleurs", en: "AMS lite, up to 4 colours" },
    fr: {
      short: "L'A1 avec l'AMS lite : imprimez jusqu'à 4 couleurs sans changer de bobine à la main.",
      pitch: "Tout ce qui fait de l'A1 la machine idéale pour débuter, plus l'impression multicolore automatique. Parfait pour les figurines, porte-clés et cadeaux personnalisés.",
      bestFor: ["Impression en plusieurs couleurs", "Cadeaux et objets personnalisés", "Petits vendeurs qui démarrent"],
    },
    en: {
      short: "The A1 with the AMS lite: print up to 4 colours without swapping spools by hand.",
      pitch: "Everything that makes the A1 the ideal first machine, plus automatic multi-colour printing. Great for figurines, keychains and personalised gifts.",
      bestFor: ["Multi-colour printing", "Gifts and personalised items", "Small sellers getting started"],
    },
  },
  {
    slug: "bambu-lab-p2s-combo",
    brand: "Bambu Lab",
    name: "P2S",
    version: "Combo",
    priceMad: 12425,
    stockQty: 1,
    level: "intermediate",
    audiences: ["maker", "pro"],
    multicolor: true,
    buildSize: "medium",
    featured: true,
    enclosed: true,
    colorSystem: { fr: "AMS 2 Pro, 4 couleurs", en: "AMS 2 Pro, 4 colours" },
    fr: {
      short: "Imprimante fermée et multicolore pour produire en série, y compris les matériaux techniques.",
      pitch: "Le caisson fermé garde la chaleur pour les matériaux techniques (ABS, ASA) et l'AMS gère 4 couleurs. Une machine de production fiable pour ceux qui vendent ce qu'ils impriment.",
      bestFor: ["Production pour la revente", "Matériaux techniques (ABS, ASA)", "Ateliers et fablabs"],
    },
    en: {
      short: "Enclosed multi-colour printer for batch production, technical materials included.",
      pitch: "The enclosure keeps the heat in for technical materials (ABS, ASA) and the AMS handles 4 colours. A reliable production machine for people who sell what they print.",
      bestFor: ["Production for resale", "Technical materials (ABS, ASA)", "Workshops and fablabs"],
    },
  },
  {
    slug: "bambu-lab-a2l",
    brand: "Bambu Lab",
    name: "A2L",
    version: "Standalone",
    priceMad: 6610,
    stockQty: 0,
    level: "intermediate",
    audiences: ["maker", "pro"],
    multicolor: false,
    buildSize: "large",
    featured: false,
    enclosed: false,
    fr: {
      short: "Grand format Bambu Lab pour les pièces volumineuses.",
      pitch: "Pour imprimer de grandes pièces d'un seul tenant : cosplay, prototypes, déco grand format.",
      bestFor: ["Grandes pièces", "Prototypes", "Cosplay et déco"],
    },
    en: {
      short: "Large-format Bambu Lab for big parts.",
      pitch: "Print large parts in one piece: cosplay, prototypes, large decor.",
      bestFor: ["Large parts", "Prototypes", "Cosplay and decor"],
    },
  },
  {
    slug: "bambu-lab-a2l-combo",
    brand: "Bambu Lab",
    name: "A2L",
    version: "Combo",
    priceMad: 8160,
    stockQty: 0,
    level: "intermediate",
    audiences: ["maker", "pro"],
    multicolor: true,
    buildSize: "large",
    featured: false,
    enclosed: false,
    colorSystem: { fr: "Système multicolore Bambu Lab", en: "Bambu Lab multi-colour system" },
    fr: {
      short: "Grand format et multicolore : de grandes pièces en plusieurs couleurs.",
      pitch: "Le grand volume de l'A2L avec l'impression multicolore automatique.",
      bestFor: ["Grandes pièces en couleur", "Objets à vendre", "Prototypes"],
    },
    en: {
      short: "Large format and multi-colour: big parts in several colours.",
      pitch: "The A2L's large volume with automatic multi-colour printing.",
      bestFor: ["Large colour parts", "Items to sell", "Prototypes"],
    },
  },
  {
    slug: "creality-k2-combo",
    brand: "Creality",
    name: "K2",
    version: "Combo",
    priceMad: 9620,
    stockQty: 0,
    level: "intermediate",
    audiences: ["maker", "pro"],
    multicolor: true,
    buildSize: "large",
    featured: false,
    enclosed: true,
    colorSystem: { fr: "Creality CFS, 4 couleurs", en: "Creality CFS, 4 colours" },
    fr: {
      short: "Imprimante fermée Creality avec système multicolore CFS.",
      pitch: "Caisson fermé, multicolore avec le CFS, pensée pour imprimer souvent et longtemps.",
      bestFor: ["Production régulière", "Multicolore", "Matériaux techniques"],
    },
    en: {
      short: "Enclosed Creality printer with the CFS multi-colour system.",
      pitch: "Enclosed, multi-colour with the CFS, built to print often and for long runs.",
      bestFor: ["Regular production", "Multi-colour", "Technical materials"],
    },
  },
  {
    slug: "creality-k2-pro-combo",
    brand: "Creality",
    name: "K2 Pro",
    version: "Combo",
    priceMad: 12850,
    stockQty: 0,
    level: "pro",
    audiences: ["pro"],
    multicolor: true,
    buildSize: "large",
    featured: false,
    enclosed: true,
    colorSystem: { fr: "Creality CFS, 4 couleurs", en: "Creality CFS, 4 colours" },
    fr: {
      short: "La version pro de la K2 : plus grand volume, pour les ateliers et entreprises.",
      pitch: "Pour les professionnels qui ont besoin de grandes pièces et de matériaux techniques, en couleur.",
      bestFor: ["Ateliers et entreprises", "Grandes pièces techniques", "Écoles d'ingénieurs"],
    },
    en: {
      short: "The pro version of the K2: bigger volume, for workshops and businesses.",
      pitch: "For professionals who need big parts and technical materials, in colour.",
      bestFor: ["Workshops and businesses", "Large technical parts", "Engineering schools"],
    },
  },
];

function localized(p: Seed, lang: "fr" | "en") {
  const fr = lang === "fr";
  const c = p[lang];
  const specs: { label: string; value: string }[] = [
    { label: fr ? "Marque" : "Brand", value: p.brand },
    { label: fr ? "Modèle" : "Model", value: `${p.name} ${p.version}` },
  ];
  if (p.buildVolume) specs.push({ label: fr ? "Volume d'impression" : "Build volume", value: p.buildVolume });
  specs.push({ label: fr ? "Caisson" : "Enclosure", value: p.enclosed ? (fr ? "Fermé" : "Enclosed") : fr ? "Ouvert" : "Open frame" });
  specs.push({ label: fr ? "Multicolore" : "Multi-colour", value: p.colorSystem ? p.colorSystem[lang] : fr ? "Non (1 couleur à la fois)" : "No (one colour at a time)" });
  return {
    shortDescription: c.short,
    description: c.pitch,
    highlights: fr
      ? ["Livrée et installée chez vous", "Première impression faite ensemble", "Support WhatsApp en darija et en français", "Paiement à la livraison"]
      : ["Delivered and set up at your place", "First print done together", "WhatsApp support in Darija and French", "Cash on delivery"],
    bestFor: c.bestFor,
    inTheBox: fr
      ? [`Imprimante ${p.brand} ${p.name}`, ...(p.colorSystem ? [p.colorSystem.fr] : []), "Accessoires d'origine du fabricant", "Installation et prise en main 3dino"]
      : [`${p.brand} ${p.name} printer`, ...(p.colorSystem ? [p.colorSystem.en] : []), "Original manufacturer accessories", "3dino setup and onboarding"],
    specs,
    faqs: [],
  };
}

function productDoc(p: Seed, i: number) {
  return {
    slug: p.slug,
    brand: p.brand,
    name: p.name,
    version: p.version,
    category: "printer" as const,
    priceMad: p.priceMad,
    stockQty: p.stockQty,
    preorderEnabled: true,
    visible: true,
    featured: p.featured,
    sortOrder: (i + 1) * 10,
    imageIds: [],
    level: p.level,
    audiences: p.audiences,
    multicolor: p.multicolor,
    buildSize: p.buildSize,
    i18n: { fr: localized(p, "fr"), en: localized(p, "en") },
  };
}

async function seedProducts(ctx: MutationCtx) {
  let inserted = 0;
  for (const [i, p] of catalog.entries()) {
    const exists = await ctx.db.query("products").withIndex("by_slug", (q) => q.eq("slug", p.slug)).unique();
    if (exists) continue;
    await ctx.db.insert("products", productDoc(p, i));
    inserted++;
  }
  return inserted;
}

const categories = [
  { slug: "guides", fr: "Guides d'achat", en: "Buying guides" },
  { slug: "debuter", fr: "Débuter en impression 3D", en: "Getting started" },
  { slug: "tutoriels", fr: "Tutoriels", en: "Tutorials" },
  { slug: "business", fr: "Business et impression 3D", en: "3D printing business" },
  { slug: "actualites", fr: "Actualités", en: "News" },
];

async function seedBlogCategories(ctx: MutationCtx) {
  let inserted = 0;
  for (const [i, c] of categories.entries()) {
    const exists = await ctx.db.query("blogCategories").withIndex("by_slug", (q) => q.eq("slug", c.slug)).unique();
    if (exists) continue;
    await ctx.db.insert("blogCategories", { slug: c.slug, sortOrder: i, i18n: { fr: { name: c.fr }, en: { name: c.en } } });
    inserted++;
  }
  return inserted;
}

export const all = internalMutation({
  args: {},
  handler: async (ctx) => {
    const products = await seedProducts(ctx);
    const blogCategories = await seedBlogCategories(ctx);
    let blogPosts = 0;
    for (const post of STARTER_POSTS) {
      const exists = await ctx.db.query("blogPosts").withIndex("by_locale_slug", (q) => q.eq("locale", post.locale).eq("slug", post.slug)).unique();
      if (exists) continue;
      await savePost(ctx, { ...post, status: "published", publishAt: Date.now(), source: "manual", author: "Équipe 3dino" });
      blogPosts++;
    }
    return { products, blogCategories, blogPosts };
  },
});

/**
 * One-time upgrade of data created by the first (Vite) version: rewrites old-shape products in place
 * (same IDs, keeps price/stock/visibility/photos) and adds the new required fields to old orders.
 * Nothing is deleted. Safe to run again (already-upgraded rows are skipped).
 */
export const migrateLegacy = internalMutation({
  args: {},
  handler: async (ctx) => {
    let products = 0;
    let orders = 0;
    for (const doc of await ctx.db.query("products").collect()) {
      const old = doc as unknown as Record<string, unknown>;
      if (old.i18n) continue;
      const i = catalog.findIndex((c) => c.slug === doc.slug);
      if (i === -1) continue;
      const fresh = productDoc(catalog[i], i);
      await ctx.db.replace(doc._id, {
        ...fresh,
        priceMad: Number(old.priceMad ?? fresh.priceMad),
        stockQty: Number(old.stockQty ?? fresh.stockQty),
        preorderEnabled: Boolean(old.preorderEnabled ?? true),
        visible: Boolean(old.visible ?? true),
        sortOrder: Number(old.sortOrder ?? fresh.sortOrder),
        imageIds: (old.imageIds as typeof doc.imageIds) ?? [],
      });
      products++;
    }
    for (const o of await ctx.db.query("orders").collect()) {
      const old = o as unknown as Record<string, unknown>;
      if (old.locale && old.productSlug) continue;
      const product = await ctx.db.get(o.productId);
      await ctx.db.patch(o._id, { locale: "fr", productSlug: product?.slug ?? "" });
      orders++;
    }
    return { products, orders };
  },
});

/** Blog categories only (used by tests and for a fresh deployment without demo content). */
export const blogCategories = internalMutation({ args: {}, handler: (ctx) => seedBlogCategories(ctx) });
