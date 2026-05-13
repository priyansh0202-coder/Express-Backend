import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...\n");

  await prisma.interest.deleteMany();
  await prisma.investment.deleteMany();
  await prisma.investorPreference.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.user.deleteMany();
  console.log("🧹 Cleaned existing data.\n");

  const hashedPassword = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@dealflow.com",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  const corporate1 = await prisma.user.create({
    data: {
      name: "TechCorp Inc.",
      email: "corporate1@dealflow.com",
      password: hashedPassword,
      role: "CORPORATE",
    },
  });

  const corporate2 = await prisma.user.create({
    data: {
      name: "GreenEnergy Ltd.",
      email: "corporate2@dealflow.com",
      password: hashedPassword,
      role: "CORPORATE",
    },
  });

  const investor1 = await prisma.user.create({
    data: {
      name: "Rajesh Sharma",
      email: "investor1@dealflow.com",
      password: hashedPassword,
      role: "INVESTOR",
    },
  });

  const investor2 = await prisma.user.create({
    data: {
      name: "Priya Patel",
      email: "investor2@dealflow.com",
      password: hashedPassword,
      role: "INVESTOR",
    },
  });

  const investor3 = await prisma.user.create({
    data: {
      name: "Amit Kumar",
      email: "investor3@dealflow.com",
      password: hashedPassword,
      role: "INVESTOR",
    },
  });

  console.log("👥 Created 6 users (1 admin, 2 corporate, 3 investors).\n");

  const deals = await Promise.all([
    prisma.deal.create({
      data: {
        companyName: "AI Solutions Pro",
        industry: "Technology",
        investmentRequired: 5000000,
        expectedROI: 25.5,
        riskLevel: "MEDIUM",
        riskScore: 2,
        description: "AI-powered enterprise solutions for Fortune 500 companies. Our platform uses cutting-edge machine learning to automate business processes and reduce operational costs by up to 40%.",
        minInvestment: 50000,
        maxInvestment: 1000000,
        targetAmount: 5000000,
        currentRaisedAmount: 0,
        closingDate: new Date("2026-12-31"),
        tags: ["AI", "SaaS", "Enterprise", "Machine Learning"],
        createdById: corporate1.id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: "Solar Grid Initiative",
        industry: "Clean Energy",
        investmentRequired: 10000000,
        expectedROI: 18.0,
        riskLevel: "LOW",
        riskScore: 1,
        description: "Large-scale solar farm project spanning 500 acres in Rajasthan. Government-backed initiative with guaranteed power purchase agreements for 25 years.",
        minInvestment: 100000,
        maxInvestment: 2000000,
        targetAmount: 10000000,
        currentRaisedAmount: 2500000,
        closingDate: new Date("2026-09-30"),
        tags: ["Solar", "Renewable", "Government", "Infrastructure"],
        status: "PARTIALLY_FILLED",
        createdById: corporate2.id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: "FinTech Revolution",
        industry: "Fintech",
        investmentRequired: 3000000,
        expectedROI: 35.0,
        riskLevel: "HIGH",
        riskScore: 3,
        description: "Next-generation digital banking platform targeting the underbanked population in Southeast Asia. Already serving 2M users with a 45% month-over-month growth rate.",
        minInvestment: 25000,
        maxInvestment: 500000,
        targetAmount: 3000000,
        currentRaisedAmount: 0,
        closingDate: new Date("2026-08-15"),
        tags: ["Banking", "Digital", "Payments", "Mobile"],
        createdById: corporate1.id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: "HealthTech Diagnostics",
        industry: "Healthcare",
        investmentRequired: 7000000,
        expectedROI: 22.0,
        riskLevel: "MEDIUM",
        riskScore: 2,
        description: "Portable diagnostic devices using microfluidics technology for point-of-care testing. FDA-approved for 15 biomarkers. Partnership with 200+ hospitals.",
        minInvestment: 75000,
        maxInvestment: 1500000,
        targetAmount: 7000000,
        currentRaisedAmount: 1000000,
        closingDate: new Date("2026-11-30"),
        tags: ["Medical", "Diagnostics", "IoT", "Biotech"],
        status: "PARTIALLY_FILLED",
        createdById: corporate2.id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: "EduVerse",
        industry: "Education",
        investmentRequired: 2000000,
        expectedROI: 20.0,
        riskLevel: "LOW",
        riskScore: 1,
        description: "VR-based immersive learning platform for K-12 education. Partnered with 500 schools across India. Proven 30% improvement in student engagement scores.",
        minInvestment: 10000,
        maxInvestment: 300000,
        targetAmount: 2000000,
        currentRaisedAmount: 0,
        closingDate: new Date("2026-10-15"),
        tags: ["EdTech", "VR", "K-12", "Learning"],
        createdById: corporate1.id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: "AgriDrone Systems",
        industry: "Agriculture",
        investmentRequired: 4000000,
        expectedROI: 28.0,
        riskLevel: "MEDIUM",
        riskScore: 2,
        description: "Autonomous drone fleet for precision agriculture. Covers crop monitoring, pesticide spraying, and yield prediction using computer vision. Currently deployed in 10,000+ farms.",
        minInvestment: 30000,
        maxInvestment: 800000,
        targetAmount: 4000000,
        currentRaisedAmount: 500000,
        closingDate: new Date("2026-07-31"),
        tags: ["AgriTech", "Drones", "AI", "Precision Farming"],
        status: "PARTIALLY_FILLED",
        createdById: corporate2.id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: "CryptoVault Security",
        industry: "Fintech",
        investmentRequired: 8000000,
        expectedROI: 40.0,
        riskLevel: "HIGH",
        riskScore: 3,
        description: "Institutional-grade cryptocurrency custody solution with military-grade HSM security. SOC 2 Type II certified. Managing $2B in digital assets.",
        minInvestment: 100000,
        maxInvestment: 2000000,
        targetAmount: 8000000,
        currentRaisedAmount: 0,
        closingDate: new Date("2026-12-15"),
        tags: ["Crypto", "Security", "Blockchain", "Custody"],
        createdById: corporate1.id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: "GreenBuild Materials",
        industry: "Construction",
        investmentRequired: 6000000,
        expectedROI: 15.0,
        riskLevel: "LOW",
        riskScore: 1,
        description: "Sustainable construction materials made from recycled plastics and industrial waste. 60% lower carbon footprint. Already supplying to 3 major construction firms.",
        minInvestment: 50000,
        maxInvestment: 1000000,
        targetAmount: 6000000,
        currentRaisedAmount: 3000000,
        closingDate: new Date("2026-06-30"),
        tags: ["GreenTech", "Construction", "Sustainability", "Recycling"],
        status: "PARTIALLY_FILLED",
        createdById: corporate2.id,
      },
    }),
  ]);

  console.log(`📊 Created ${deals.length} deals.\n`);

  await prisma.investorPreference.createMany({
    data: [
      {
        investorId: investor1.id,
        riskAppetite: "MEDIUM",
        preferredIndustries: ["Technology", "Fintech", "Healthcare"],
        minBudget: 50000,
        maxBudget: 500000,
      },
      {
        investorId: investor2.id,
        riskAppetite: "LOW",
        preferredIndustries: ["Clean Energy", "Education", "Construction"],
        minBudget: 100000,
        maxBudget: 1000000,
      },
      {
        investorId: investor3.id,
        riskAppetite: "HIGH",
        preferredIndustries: ["Fintech", "Technology", "Agriculture"],
        minBudget: 25000,
        maxBudget: 800000,
      },
    ],
  });

  console.log("⚙️  Created 3 investor preference profiles.\n");

  await prisma.interest.createMany({
    data: [
      { investorId: investor1.id, dealId: deals[0].id, amount: 200000 },
      { investorId: investor1.id, dealId: deals[2].id, amount: 100000 },
      { investorId: investor2.id, dealId: deals[1].id, amount: 500000 },
      { investorId: investor2.id, dealId: deals[4].id, amount: 150000 },
      { investorId: investor3.id, dealId: deals[2].id, amount: 300000 },
      { investorId: investor3.id, dealId: deals[5].id, amount: 200000 },
    ],
  });

  await prisma.deal.update({ where: { id: deals[0].id }, data: { interestCount: 1 } });
  await prisma.deal.update({ where: { id: deals[1].id }, data: { interestCount: 1 } });
  await prisma.deal.update({ where: { id: deals[2].id }, data: { interestCount: 2 } });
  await prisma.deal.update({ where: { id: deals[4].id }, data: { interestCount: 1 } });
  await prisma.deal.update({ where: { id: deals[5].id }, data: { interestCount: 1 } });

  console.log("💡 Created 6 interest records.\n");

  await prisma.investment.createMany({
    data: [
      { investorId: investor2.id, dealId: deals[1].id, amount: 500000, status: "CONFIRMED" },
      { investorId: investor1.id, dealId: deals[3].id, amount: 200000, status: "CONFIRMED" },
      { investorId: investor3.id, dealId: deals[5].id, amount: 150000, status: "CONFIRMED" },
    ],
  });

  console.log("💰 Created 3 investment records.\n");

  console.log("═══════════════════════════════════════════");
  console.log("        🌱 SEED COMPLETE!");
  console.log("═══════════════════════════════════════════");
  console.log("\n📧 Login Credentials (all passwords: password123):\n");
  console.log("  Admin:      admin@dealflow.com");
  console.log("  Corporate:  corporate1@dealflow.com");
  console.log("              corporate2@dealflow.com");
  console.log("  Investor:   investor1@dealflow.com");
  console.log("              investor2@dealflow.com");
  console.log("              investor3@dealflow.com");
  console.log("\n═══════════════════════════════════════════\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
