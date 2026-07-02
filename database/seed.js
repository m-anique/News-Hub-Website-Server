// Comprehensive database seed script
// Populates: admin user, author users, categories, published articles, comments
//
// Run:  node database/seed.js
// Reset & reseed:  node database/seed.js --fresh   (wipes existing data first)

require("dotenv").config();
const mongoose = require("mongoose");

const User = require("../src/models/User");
const Category = require("../src/models/Category");
const Article = require("../src/models/Article");
const Comment = require("../src/models/Comment");

const FRESH = process.argv.includes("--fresh");

const categoriesData = [
  { name: "Technology", description: "Latest in tech, gadgets, and software." },
  { name: "Business", description: "Markets, startups, and the economy." },
  { name: "Sports", description: "Scores, highlights, and sports news." },
  { name: "Entertainment", description: "Movies, music, and celebrity news." },
  { name: "Health", description: "Health, wellness, and medical news." },
  { name: "World", description: "International news and current affairs." },
];

const usersData = [
  { name: "Site Admin", email: "admin@newsportal.com", password: "Admin@123", role: "admin", bio: "Site administrator." },
  { name: "Ayesha Khan", email: "ayesha@newsportal.com", password: "Author@123", role: "author", bio: "Tech and business writer." },
  { name: "Bilal Ahmed", email: "bilal@newsportal.com", password: "Author@123", role: "author", bio: "Sports and entertainment reporter." },
  { name: "Sara Malik", email: "sara@newsportal.com", password: "Author@123", role: "author", bio: "World news correspondent." },
  { name: "Zeeshan Raza", email: "zeeshan@newsportal.com", password: "User@123", role: "user", bio: "Reader and commenter." },
];

const articleBodies = [
  {
    title: "AI Tools Are Reshaping How Developers Write Code",
    excerpt: "A look at how AI coding assistants are changing daily developer workflows.",
    content:
      "Artificial intelligence coding assistants have moved from novelty to necessity for many development teams. " +
      "Developers report faster prototyping, quicker debugging, and less time spent on boilerplate code. " +
      "However, experts caution that reviewing AI-generated code carefully remains essential, as these tools can " +
      "introduce subtle bugs or security issues if used without oversight. Companies are now investing in training " +
      "programs to help engineers use these tools responsibly while maintaining code quality standards.",
    category: "Technology",
    tags: ["ai", "programming", "software"],
  },
  {
    title: "Startup Funding Rebounds After Two Slow Years",
    excerpt: "Venture capital investment shows signs of recovery across major markets.",
    content:
      "After a prolonged slowdown, venture capital funding is picking up pace again, with investors showing renewed " +
      "interest in early-stage startups. Analysts attribute the rebound to stabilizing interest rates and a wave of " +
      "new technology, particularly in artificial intelligence and clean energy sectors. Founders say the funding " +
      "environment is still more disciplined than the boom years, with investors demanding clearer paths to profitability.",
    category: "Business",
    tags: ["startups", "funding", "economy"],
  },
  {
    title: "Local Football Club Secures Dramatic Late Win",
    excerpt: "A stoppage-time goal sealed a thrilling victory for the home side.",
    content:
      "In a match that kept fans on the edge of their seats, the home team scored a dramatic stoppage-time goal to " +
      "clinch a 2-1 victory. The result lifts the club into the top half of the table and extends their unbeaten run " +
      "to five matches. The coach praised the team's resilience, noting that the squad never stopped believing even " +
      "after conceding an early equalizer.",
    category: "Sports",
    tags: ["football", "local", "match-report"],
  },
  {
    title: "Streaming Platforms Battle for Award Season Spotlight",
    excerpt: "Major studios are ramping up release schedules ahead of award nominations.",
    content:
      "As award season approaches, major streaming platforms are jostling for attention with a flurry of high-profile " +
      "releases. Industry insiders say the competition has intensified as platforms seek both critical acclaim and " +
      "subscriber growth. Several smaller, independent productions have also gained traction this year, suggesting " +
      "audiences are hungry for more diverse storytelling.",
    category: "Entertainment",
    tags: ["movies", "streaming", "awards"],
  },
  {
    title: "New Study Links Sleep Quality to Long-Term Heart Health",
    excerpt: "Researchers find consistent, quality sleep may lower cardiovascular risk.",
    content:
      "A new long-term study has found a strong association between consistent sleep quality and reduced risk of " +
      "cardiovascular disease. Researchers tracked participants over several years and found that irregular sleep " +
      "patterns were linked to higher rates of hypertension and other heart-related conditions. Doctors recommend " +
      "maintaining a regular sleep schedule as a simple, low-cost way to support long-term health.",
    category: "Health",
    tags: ["health", "sleep", "research"],
  },
  {
    title: "Global Leaders Meet to Discuss Climate Financing",
    excerpt: "Delegates from over 60 countries gathered to negotiate new climate funding commitments.",
    content:
      "Representatives from more than sixty countries convened this week to negotiate new commitments on climate " +
      "financing, with a particular focus on supporting developing nations. Discussions centered on how to close the " +
      "funding gap needed to meet global emissions targets. While some progress was reported, several delegates " +
      "expressed frustration at the slow pace of commitments from wealthier nations.",
    category: "World",
    tags: ["climate", "politics", "international"],
  },
  {
    title: "E-Commerce Brands Lean Into Same-Day Delivery",
    excerpt: "Retailers race to cut delivery times as customer expectations rise.",
    content:
      "Online retailers are investing heavily in logistics infrastructure to offer same-day delivery in more cities. " +
      "The push comes as customer expectations around speed continue to rise, driven in part by dominant players in " +
      "the space. Smaller retailers are forming partnerships with local delivery networks to remain competitive " +
      "without building out costly infrastructure themselves.",
    category: "Business",
    tags: ["ecommerce", "retail", "logistics"],
  },
  {
    title: "Smartphone Makers Shift Focus to On-Device AI",
    excerpt: "New flagship phones emphasize local AI processing over cloud dependency.",
    content:
      "The latest wave of flagship smartphones is placing heavy emphasis on on-device AI processing, reducing " +
      "reliance on cloud servers for tasks like photo editing and voice assistance. Manufacturers say this approach " +
      "improves privacy and response times. The shift has also sparked a new race among chipmakers to build more " +
      "efficient neural processing units for mobile devices.",
    category: "Technology",
    tags: ["smartphones", "ai", "hardware"],
  },
];

const sampleComments = [
  "Great article, very informative!",
  "I didn't know this, thanks for sharing.",
  "Interesting perspective on this topic.",
  "Looking forward to more coverage on this.",
  "This is exactly what I was looking for.",
];

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    if (FRESH) {
      console.log("Wiping existing collections (--fresh flag)...");
      await Promise.all([
        User.deleteMany({}),
        Category.deleteMany({}),
        Article.deleteMany({}),
        Comment.deleteMany({}),
      ]);
    }

    // 1. Users
    const userDocs = {};
    for (const u of usersData) {
      let existing = await User.findOne({ email: u.email });
      if (!existing) {
        existing = await User.create(u);
        console.log(`Created user: ${u.email} (${u.role})`);
      } else {
        console.log(`User already exists: ${u.email}`);
      }
      userDocs[u.email] = existing;
    }

    // 2. Categories
    const categoryDocs = {};
    for (const c of categoriesData) {
      let existing = await Category.findOne({ name: c.name });
      if (!existing) {
        existing = await Category.create(c);
        console.log(`Created category: ${c.name}`);
      } else {
        console.log(`Category already exists: ${c.name}`);
      }
      categoryDocs[c.name] = existing;
    }

    // 3. Articles
    const authorEmails = ["ayesha@newsportal.com", "bilal@newsportal.com", "sara@newsportal.com"];
    const createdArticles = [];

    for (let i = 0; i < articleBodies.length; i++) {
      const a = articleBodies[i];
      const existing = await Article.findOne({ title: a.title });
      if (existing) {
        console.log(`Article already exists: ${a.title}`);
        createdArticles.push(existing);
        continue;
      }

      const author = userDocs[authorEmails[i % authorEmails.length]];
      const category = categoryDocs[a.category];

      const article = await Article.create({
        title: a.title,
        excerpt: a.excerpt,
        content: a.content,
        author: author._id,
        category: category._id,
        tags: a.tags,
        status: "published",
        publishedAt: new Date(Date.now() - i * 86400000), // stagger publish dates
        views: Math.floor(Math.random() * 500),
      });

      console.log(`Created article: ${article.title}`);
      createdArticles.push(article);
    }

    // 4. Comments (a couple per article, from the sample reader account)
    const reader = userDocs["zeeshan@newsportal.com"];
    for (const article of createdArticles) {
      const existingCount = await Comment.countDocuments({ article: article._id });
      if (existingCount > 0) continue;

      const numComments = 1 + Math.floor(Math.random() * 2); // 1-2 comments
      for (let j = 0; j < numComments; j++) {
        const text = sampleComments[Math.floor(Math.random() * sampleComments.length)];
        await Comment.create({
          content: text,
          article: article._id,
          user: reader._id,
        });
      }
      console.log(`Added ${numComments} comment(s) to: ${article.title}`);
    }

    console.log("\n✅ Seeding complete.\n");
    console.log("Login credentials:");
    console.log("  Admin:  admin@newsportal.com / Admin@123");
    console.log("  Author: ayesha@newsportal.com / Author@123");
    console.log("  User:   zeeshan@newsportal.com / User@123");

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

run();
