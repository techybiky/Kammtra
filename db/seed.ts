import { eq } from "drizzle-orm";
import { getDb } from "../api/queries/connection";
import { users, tasks, helperProfiles } from "./schema";

async function ensureUser(unionId: string, name: string) {
  const db = getDb();
  const existing = await db.query.users.findFirst({ where: eq(users.unionId, unionId) });
  if (existing) return existing.id;
  const [{ id }] = await db.insert(users).values({ unionId, name }).$returningId();
  return id;
}

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  const teamId = await ensureUser("seed-kaamconnect-team", "Kammtra Team");

  const existingTasks = await db.query.tasks.findMany({ limit: 1 });
  if (existingTasks.length === 0) {
    await db.insert(tasks).values([
      { userId: teamId, title: "Pick up medicines from Apollo Pharmacy", category: "errands", description: "Collect monthly medicines from Apollo Pharmacy, MG Road. Show the order code at the counter and deliver home. Bills reimbursed instantly on delivery.", budget: 150, location: "MG Road, Bengaluru", urgency: "now" },
      { userId: teamId, title: "Help shift a sofa to 3rd floor", category: "home", description: "Need 1-2 strong helpers to carry one 3-seater sofa and a mattress up the stairs (lift too small). 30-45 mins of work.", budget: 500, location: "Andheri West, Mumbai", urgency: "today" },
      { userId: teamId, title: "Fix leaking kitchen tap", category: "repair", description: "Kitchen tap dripping for 2 days. Need a plumber who can bring basic spares. Parts paid separately on actuals.", budget: 350, location: "Salt Lake, Kolkata", urgency: "today" },
      { userId: teamId, title: "Set up WiFi router and smart TV for parents", category: "tech", description: "Install a smart TV and new JioFiber router, connect Hotstar and YouTube, and teach senior citizens the basics. Patience is a must.", budget: 400, location: "Indiranagar, Bengaluru", urgency: "flexible" },
      { userId: teamId, title: "Deliver birthday cake across town by 6 PM", category: "delivery", description: "Cake pickup from Theobroma Bandra at 5 PM, deliver to Powai by 6:30 PM. Two-tier cake — handle with care.", budget: 300, location: "Bandra to Powai, Mumbai", urgency: "today" },
      { userId: teamId, title: "Maths tuition for Class 8 CBSE, twice a week", category: "tutor", description: "Looking for a tutor to teach Class 8 maths, Tuesday and Thursday evenings, 1 hour each. Long-term for the right person.", budget: 4000, location: "Dwarka, New Delhi", urgency: "flexible" },
      { userId: teamId, title: "Accompany elderly father to hospital checkup", category: "care", description: "Accompany a 72-year-old to his routine cardiology checkup at Fortis. Help with wheelchair, reports and billing. 3-4 hours.", budget: 600, location: "Anna Nagar, Chennai", urgency: "today" },
      { userId: teamId, title: "Buy weekly groceries from list", category: "errands", description: "Buy about 25 items from the local More supermarket and deliver. Grocery cost reimbursed on bill; budget is for your effort.", budget: 200, location: "Kothrud, Pune", urgency: "now" },
    ]);
    console.log("Seeded tasks");
  }

  const existingHelpers = await db.query.helperProfiles.findMany({ limit: 1 });
  if (existingHelpers.length === 0) {
    const h1 = await ensureUser("seed-helper-suresh", "Suresh Kumar");
    const h2 = await ensureUser("seed-helper-aarti", "Aarti Singh");
    const h3 = await ensureUser("seed-helper-lakshmi", "Lakshmi Venkat");
    await db.insert(helperProfiles).values([
      { userId: h1, skills: "Errands, Delivery, Home Help", ratePerHour: 180, about: "Ex-delivery partner with 5 years of errand experience across Bengaluru. Own two-wheeler. Every task treated like family work.", city: "Bengaluru" },
      { userId: h2, skills: "Tutoring, Elder Care", ratePerHour: 250, about: "B.Ed graduate tutoring CBSE students for 4 years. Weekend volunteer at an old-age home — elder care comes naturally.", city: "New Delhi" },
      { userId: h3, skills: "Home Help, Elder Care, Events", ratePerHour: 220, about: "Homemaker turned professional helper. Cooking, organizing, patient elder care and event setup.", city: "Chennai" },
    ]);
    console.log("Seeded helper profiles");
  }

  console.log("Done.");
  process.exit(0);
}

seed();
