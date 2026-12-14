import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const planSchema = z.object({
  name: z.string(),
  price: z.string(),
  billingCycle: z.enum(['月付', '季付', '半年付', '年付', '一次性流量包', '待核验']),
  traffic: z.string(),
  trafficCycle: z.string(),
  deviceLimit: z.string().default('待核验'),
  notes: z.string().optional(),
});

const airports = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/data/airports' }),
  schema: z.object({
    slug: z.string(),
    brandName: z.string(),
    chineseName: z.string(),
    brandCode: z.string(),
    summary: z.string(),
    officialWebsite: z.string(),
    registrationUrl: z.string(),
    promoCode: z.string().optional(),
    recommendedPlan: z.string().optional(),
    rankingReason: z.string().optional(),
    plans: z.array(planSchema),
    priceRange: z.string(),
    billingTypes: z.array(z.enum(['月付', '年付', '一次性', '待核验'])),
    trafficSummary: z.string(),
    trafficCycle: z.string(),
    lineTypes: z.array(z.string()),
    protocols: z.array(z.string()),
    clients: z.array(z.string()),
    ipType: z.string(),
    features: z.array(z.string()),
    suitableFor: z.array(z.string()),
    pros: z.array(z.string()),
    limitations: z.array(z.string()),
    planRestrictions: z.string().default('待核验'),
    dataSource: z.string(),
    verificationStatus: z.enum(['已核验', '部分核验', '待核验']),
    lastVerifiedDate: z.string(),
    updatedAt: z.string(),
    featured: z.boolean().default(true),
    ctaEnabled: z.boolean().default(false),
    sortOrder: z.number(),
    reviewSlug: z.string().optional(),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    category: z.string(),
    cluster: z.string(),
    primaryKeyword: z.string(),
    secondaryKeywords: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    publishedAt: z.string(),
    updatedAt: z.string(),
    featured: z.boolean().default(false),
    popular: z.boolean().default(false),
    brandSlug: z.string().optional(),
    relatedSlugs: z.array(z.string()).default([]),
    faqs: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
        })
      )
      .default([]),
    howToSteps: z.array(z.string()).default([]),
  }),
});

export const collections = { airports, articles };
