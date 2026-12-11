import { week1Posts } from './posts-week1.mjs';
import { week1Days3to7 } from './posts-week1-days3-7.mjs';
import { week2Posts } from './posts-week2.mjs';
import { week3Posts } from './posts-week3.mjs';
import { week4Posts } from './posts-week4.mjs';

export const legacyStaticPosts = [
  {
    day: 0,
    slug: 'blog-shopify-store-cost-india.html',
    source: 'blog-shopify-store-cost-india.html',
    publishDate: '2026-12-09',
    publishAt: '2026-12-09T18:00:00+05:30',
    displayDate: '09 Dec 2026',
    category: 'Shopify Pricing India',
    h1: 'How much does a Shopify store cost in India in 2026?',
    metaDescription:
      'A full breakdown of development, Shopify plan, domain and app costs, and how to spend less.',
    ctaLabel: 'Read the Shopify cost guide',
    isLegacyStatic: true,
  },
  {
    day: 0,
    slug: 'blog-launch-shopify-store-7-days.html',
    source: 'blog-launch-shopify-store-7-days.html',
    publishDate: '2026-12-09',
    publishAt: '2026-12-09T18:00:00+05:30',
    displayDate: '09 Dec 2026',
    category: 'D2C Launch Guide',
    h1: 'How to launch a Shopify store in 7 days on a low budget',
    metaDescription:
      'A day-by-day plan for going live in a week, and what you need to prepare.',
    ctaLabel: 'Read the 7-day launch guide',
    isLegacyStatic: true,
  },
];

// Keep Day 1 and Day 2 untouched from posts-week1.mjs; use rewritten Days 3-28 scheduled at 10:00 AM IST
export const scheduledPosts = [
  ...week1Posts.slice(0, 2),
  ...week1Days3to7,
  ...week2Posts,
  ...week3Posts,
  ...week4Posts,
];

export const allBlogPosts = [...scheduledPosts, ...legacyStaticPosts];
